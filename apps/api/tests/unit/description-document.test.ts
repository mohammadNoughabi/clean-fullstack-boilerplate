import { describe, expect, it } from 'vitest';
import { EMPTY_DOC, plainTextFromDoc, tiptapDocSchema, type TiptapDoc } from '@app/contracts';

const sample: TiptapDoc = {
  type: 'doc',
  content: [
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'About' }] },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Hello ' },
        { type: 'text', text: 'world', marks: [{ type: 'bold' }] },
        { type: 'hardBreak' },
        {
          type: 'text',
          text: 'docs',
          marks: [{ type: 'link', attrs: { href: 'https://example.com' } }],
        },
      ],
    },
    {
      type: 'bulletList',
      content: [
        {
          type: 'listItem',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'item' }] }],
        },
      ],
    },
  ],
};

describe('tiptapDocSchema', () => {
  it('accepts the empty document and a realistic editor document', () => {
    expect(tiptapDocSchema.safeParse(EMPTY_DOC).success).toBe(true);
    expect(tiptapDocSchema.safeParse(sample).success).toBe(true);
  });

  it.each([
    ['unknown node type', { type: 'doc', content: [{ type: 'script', content: [] }] }],
    [
      'unknown mark',
      {
        type: 'doc',
        content: [
          { type: 'paragraph', content: [{ type: 'text', text: 'x', marks: [{ type: 'span' }] }] },
        ],
      },
    ],
    [
      'javascript link',
      {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: 'x',
                marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }],
              },
            ],
          },
        ],
      },
    ],
    [
      'data link',
      {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: 'x',
                marks: [{ type: 'link', attrs: { href: 'data:text/html,hi' } }],
              },
            ],
          },
        ],
      },
    ],
    [
      'heading level 7',
      {
        type: 'doc',
        content: [{ type: 'heading', attrs: { level: 7 }, content: [{ type: 'text', text: 'x' }] }],
      },
    ],
    [
      'text node with children',
      { type: 'doc', content: [{ type: 'text', text: 'x', content: [] }] },
    ],
    [
      'unexpected attribute',
      { type: 'doc', content: [{ type: 'paragraph', attrs: { style: 'color:red' } }] },
    ],
    [
      'marks on a block',
      { type: 'doc', content: [{ type: 'paragraph', marks: [{ type: 'bold' }] }] },
    ],
    ['not a doc root', { type: 'paragraph' }],
  ])('rejects %s', (_label, doc) => {
    expect(tiptapDocSchema.safeParse(doc).success).toBe(false);
  });

  it('rejects documents nested deeper than the limit', () => {
    let node: Record<string, unknown> = { type: 'text', text: 'deep' };
    for (let i = 0; i < 14; i += 1) node = { type: 'blockquote', content: [node] };
    expect(tiptapDocSchema.safeParse({ type: 'doc', content: [node] }).success).toBe(false);
  });

  it('rejects documents with too many nodes', () => {
    const content = Array.from({ length: 3001 }, () => ({ type: 'paragraph' }));
    expect(tiptapDocSchema.safeParse({ type: 'doc', content }).success).toBe(false);
  });
});

describe('plainTextFromDoc', () => {
  it('extracts readable text with line breaks and no markup', () => {
    expect(plainTextFromDoc(sample)).toBe('About\nHello world\ndocs\nitem');
  });

  it('returns an empty string for the empty document', () => {
    expect(plainTextFromDoc(EMPTY_DOC)).toBe('');
  });
});
