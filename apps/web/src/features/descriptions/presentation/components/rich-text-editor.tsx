'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  SquareCode,
  Strikethrough,
  Underline,
  Undo2,
  Unlink,
} from 'lucide-react';
import { isSafeHref, type TiptapDoc } from '../../domain/description';
import { descriptionExtensions } from '../../domain/extensions';
import { cn } from '@/core/utils/cn';

export interface RichTextEditorProps {
  label: string;
  initialDoc: TiptapDoc;
  onChange: (doc: TiptapDoc) => void;
}

function ToolbarButton({
  label,
  onPress,
  active = false,
  disabled = false,
  children,
}: {
  label: string;
  onPress: () => void;
  active?: boolean;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onPress}
      className={cn(
        'flex size-10 items-center justify-center border-2 border-black bg-white hover:bg-surface-secondary',
        'disabled:cursor-not-allowed disabled:opacity-40',
        active && 'bg-primary',
      )}
    >
      {children}
    </button>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  // Re-render on every transaction so active states stay accurate; unsubscribe when the editor changes or unmounts.
  const [, force] = useState(0);
  useEffect(() => {
    const onTransaction = () => force((n) => n + 1);
    editor.on('transaction', onTransaction);
    return () => {
      editor.off('transaction', onTransaction);
    };
  }, [editor]);

  const setLink = () => {
    const current = (editor.getAttributes('link').href as string | undefined) ?? '';
    const next = window.prompt('Link address (https, mailto, or a path starting with /)', current);
    if (next === null) return;
    if (next.trim() === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    if (!isSafeHref(next.trim())) {
      window.alert('That link is not allowed. Use https, mailto, or a path starting with /.');
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: next.trim() }).run();
  };

  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex flex-wrap gap-2 border-b-[3px] border-black bg-surface-secondary p-3"
    >
      <ToolbarButton
        label="Bold"
        active={editor.isActive('bold')}
        onPress={() => editor.chain().focus().toggleBold().run()}
      >
        <Bold className="size-5" aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Italic"
        active={editor.isActive('italic')}
        onPress={() => editor.chain().focus().toggleItalic().run()}
      >
        <Italic className="size-5" aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Underline"
        active={editor.isActive('underline')}
        onPress={() => editor.chain().focus().toggleUnderline().run()}
      >
        <Underline className="size-5" aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Strikethrough"
        active={editor.isActive('strike')}
        onPress={() => editor.chain().focus().toggleStrike().run()}
      >
        <Strikethrough className="size-5" aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Inline code"
        active={editor.isActive('code')}
        onPress={() => editor.chain().focus().toggleCode().run()}
      >
        <Code className="size-5" aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Heading 2"
        active={editor.isActive('heading', { level: 2 })}
        onPress={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        <Heading2 className="size-5" aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Heading 3"
        active={editor.isActive('heading', { level: 3 })}
        onPress={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      >
        <Heading3 className="size-5" aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Bulleted list"
        active={editor.isActive('bulletList')}
        onPress={() => editor.chain().focus().toggleBulletList().run()}
      >
        <List className="size-5" aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Numbered list"
        active={editor.isActive('orderedList')}
        onPress={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <ListOrdered className="size-5" aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Quote"
        active={editor.isActive('blockquote')}
        onPress={() => editor.chain().focus().toggleBlockquote().run()}
      >
        <Quote className="size-5" aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Code block"
        active={editor.isActive('codeBlock')}
        onPress={() => editor.chain().focus().toggleCodeBlock().run()}
      >
        <SquareCode className="size-5" aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton label="Add or edit link" active={editor.isActive('link')} onPress={setLink}>
        <Link2 className="size-5" aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Remove link"
        disabled={!editor.isActive('link')}
        onPress={() => editor.chain().focus().unsetLink().run()}
      >
        <Unlink className="size-5" aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Undo"
        disabled={!editor.can().undo()}
        onPress={() => editor.chain().focus().undo().run()}
      >
        <Undo2 className="size-5" aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Redo"
        disabled={!editor.can().redo()}
        onPress={() => editor.chain().focus().redo().run()}
      >
        <Redo2 className="size-5" aria-hidden="true" />
      </ToolbarButton>
    </div>
  );
}

/**
 * Tiptap editor with a brutalist toolbar. It produces a Tiptap JSON document, which the API validates
 * against the shared contract before storing it.
 */
export function RichTextEditor({ label, initialDoc, onChange }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: descriptionExtensions,
    content: initialDoc,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': label,
        class: 'rte-content min-h-56 p-5 focus:outline-none',
      },
    },
    onUpdate: ({ editor: current }) => onChange(current.getJSON() as TiptapDoc),
  });

  if (!editor) {
    return <div aria-busy="true" className="min-h-72 border-brutal bg-white" />;
  }

  return (
    <div className="border-brutal bg-white shadow-brutal-sm">
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
