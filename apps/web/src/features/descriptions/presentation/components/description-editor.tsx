'use client';

import { useState } from 'react';
import type { DescriptionDto, TiptapDoc } from '@app/contracts';
import { EMPTY_DOC, type DescriptionTarget } from '../../domain/description';
import { useDeleteDescription, useDescription, useSaveDescription } from '../hooks';
import { RichTextEditor } from './rich-text-editor';
import { Alert } from '@/shared/components/ui/alert';
import { Button } from '@/shared/components/ui/button';
import { errorMessage } from '@/core/http/error-message';

export interface DescriptionEditorProps {
  target: DescriptionTarget;
  label: string;
  initial: DescriptionDto | null;
}

/** Editing surface for a description. Saves the Tiptap document through the shared descriptions API. */
export function DescriptionEditor({ target, label, initial }: DescriptionEditorProps) {
  const { data } = useDescription(target, initial);
  const save = useSaveDescription(target);
  const remove = useDeleteDescription(target);
  const [doc, setDoc] = useState<TiptapDoc>(initial?.doc ?? EMPTY_DOC);
  const [message, setMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const current = data?.doc ?? EMPTY_DOC;

  return (
    <div className="flex flex-col gap-5">
      {/* Remount when the stored version changes, so the editor shows what was saved. */}
      <RichTextEditor
        key={data?.updatedAt ?? 'new'}
        label={label}
        initialDoc={current}
        onChange={(next) => setDoc(next)}
      />

      {message && (
        <Alert variant={message.kind === 'success' ? 'success' : 'danger'}>{message.text}</Alert>
      )}

      <div className="flex flex-wrap gap-3">
        <Button
          loading={save.isPending}
          onClick={() =>
            save.mutate(doc, {
              onSuccess: () => setMessage({ kind: 'success', text: 'Description saved.' }),
              onError: (error) => setMessage({ kind: 'error', text: errorMessage(error) }),
            })
          }
        >
          Save description
        </Button>
        {data && (
          <Button
            variant="danger"
            loading={remove.isPending}
            onClick={() => {
              if (!window.confirm('Delete this description?')) return;
              remove.mutate(undefined, {
                onSuccess: () => setMessage({ kind: 'success', text: 'Description deleted.' }),
                onError: (error) => setMessage({ kind: 'error', text: errorMessage(error) }),
              });
            }}
          >
            Delete
          </Button>
        )}
      </div>
    </div>
  );
}
