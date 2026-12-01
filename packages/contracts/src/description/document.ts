import { z } from 'zod';

/**
 * Tiptap document rules. The API validates every description against this schema, so only node and mark types the
 * editor is allowed to produce can be stored. Links are restricted to safe protocols. The frontend renders what the
 * API returns with Tiptap, so no user-supplied HTML is ever stored or rendered.
 */
export const DESCRIPTION_LIMITS = {
  maxNodes: 3000,
  maxDepth: 12,
  maxBytes: 200_000,
  maxTextLength: 50_000,
  maxLinkLength: 2048,
} as const;

export const BLOCK_NODE_TYPES = [
  'paragraph',
  'heading',
  'bulletList',
  'orderedList',
  'listItem',
  'blockquote',
  'codeBlock',
  'horizontalRule',
  'hardBreak',
] as const;

export const MARK_TYPES = ['bold', 'italic', 'strike', 'code', 'underline', 'link'] as const;

export type TiptapMarkType = (typeof MARK_TYPES)[number];

export interface TiptapMark {
  type: TiptapMarkType;
  attrs?: { href?: string; target?: string; rel?: string; class?: string | null };
}

export interface TiptapNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
  marks?: TiptapMark[];
  text?: string;
}

export interface TiptapDoc {
  type: 'doc';
  content?: TiptapNode[];
}

/** Protocols allowed in links. Relative paths and anchors are allowed too; javascript: and data: never are. */
export const SAFE_HREF = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i;

/** Used by the editor and the API alike, so an unsafe link is refused before it is ever stored. */
export function isSafeHref(href: string): boolean {
  return href.length <= DESCRIPTION_LIMITS.maxLinkLength && SAFE_HREF.test(href);
}

const linkAttrs = z.strictObject({
  href: z
    .string()
    .max(DESCRIPTION_LIMITS.maxLinkLength)
    .regex(SAFE_HREF, 'Links must use http, https, mailto, or a relative path'),
  target: z.enum(['_blank', '_self']).optional(),
  rel: z.string().max(200).optional(),
  class: z.string().max(200).nullable().optional(),
});

const markSchema = z.strictObject({
  type: z.enum(MARK_TYPES),
  attrs: z.union([linkAttrs, z.strictObject({})]).optional(),
});

/** Attributes accepted per block type. Anything else is rejected instead of silently stored. */
const ALLOWED_ATTRS: Record<string, readonly string[]> = {
  heading: ['level'],
  orderedList: ['start'],
  codeBlock: ['language'],
};

const nodeSchema: z.ZodType<TiptapNode> = z.lazy(() =>
  z
    .strictObject({
      type: z.enum([...BLOCK_NODE_TYPES, 'text']),
      attrs: z.record(z.string(), z.unknown()).optional(),
      content: z.array(nodeSchema).max(DESCRIPTION_LIMITS.maxNodes).optional(),
      marks: z.array(markSchema).max(MARK_TYPES.length).optional(),
      text: z.string().max(DESCRIPTION_LIMITS.maxTextLength).optional(),
    })
    .superRefine((node, ctx) => {
      if (node.type === 'text') {
        if (typeof node.text !== 'string' || node.text.length === 0) {
          ctx.addIssue({ code: 'custom', message: 'Text nodes need non-empty text' });
        }
        if (node.content)
          ctx.addIssue({ code: 'custom', message: 'Text nodes cannot have children' });
        return;
      }
      if (node.text !== undefined) {
        ctx.addIssue({
          code: 'custom',
          message: `Only text nodes can carry text (found on ${node.type})`,
        });
      }
      if (node.marks) ctx.addIssue({ code: 'custom', message: 'Only text nodes can carry marks' });
      const allowed = ALLOWED_ATTRS[node.type] ?? [];
      for (const key of Object.keys(node.attrs ?? {})) {
        if (!allowed.includes(key)) {
          ctx.addIssue({
            code: 'custom',
            message: `Attribute "${key}" is not allowed on ${node.type}`,
          });
        }
      }
      if (node.type === 'heading') {
        const level = node.attrs?.level;
        if (level !== undefined && (typeof level !== 'number' || level < 1 || level > 3)) {
          ctx.addIssue({ code: 'custom', message: 'Heading level must be 1, 2 or 3' });
        }
      }
    }),
);

export const tiptapDocSchema = z
  .strictObject({
    type: z.literal('doc'),
    content: z.array(nodeSchema).max(DESCRIPTION_LIMITS.maxNodes).optional(),
  })
  .superRefine((doc, ctx) => {
    const { nodes, depth } = measure(doc as TiptapDoc);
    if (nodes > DESCRIPTION_LIMITS.maxNodes) {
      ctx.addIssue({
        code: 'custom',
        message: `Description has more than ${String(DESCRIPTION_LIMITS.maxNodes)} nodes`,
      });
    }
    if (depth > DESCRIPTION_LIMITS.maxDepth) {
      ctx.addIssue({
        code: 'custom',
        message: `Description is nested more than ${String(DESCRIPTION_LIMITS.maxDepth)} levels deep`,
      });
    }
    if (JSON.stringify(doc).length > DESCRIPTION_LIMITS.maxBytes) {
      ctx.addIssue({ code: 'custom', message: 'Description is too large' });
    }
  });

function measure(doc: TiptapDoc): { nodes: number; depth: number } {
  let nodes = 0;
  let depth = 0;
  const walk = (list: TiptapNode[] | undefined, level: number): void => {
    for (const node of list ?? []) {
      nodes += 1;
      depth = Math.max(depth, level);
      walk(node.content, level + 1);
    }
  };
  walk(doc.content, 1);
  return { nodes, depth };
}

/** Block types that end a line when extracting plain text. */
const LINE_BREAKING = new Set<string>([
  'paragraph',
  'heading',
  'listItem',
  'blockquote',
  'codeBlock',
]);

/** Plain text for search, excerpts and metadata. Never returns markup. */
export function plainTextFromDoc(doc: TiptapDoc): string {
  const parts: string[] = [];
  const walk = (nodes: TiptapNode[] | undefined): void => {
    for (const node of nodes ?? []) {
      if (node.type === 'text' && node.text) parts.push(node.text);
      if (node.type === 'hardBreak') parts.push('\n');
      walk(node.content);
      if (LINE_BREAKING.has(node.type)) parts.push('\n');
    }
  };
  walk(doc.content);
  return parts
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export const EMPTY_DOC: TiptapDoc = { type: 'doc', content: [{ type: 'paragraph' }] };
