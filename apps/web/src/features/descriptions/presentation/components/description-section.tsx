'use client';

import { useState } from 'react';
import type { DescriptionDto } from '@app/contracts';
import { useCurrentUser } from '@/features/auth/presentation/hooks';
import { canEditDescription, type DescriptionTarget } from '../../domain/description';
import { DescriptionEditor } from './description-editor';
import { Button } from '@/shared/components/ui/button';

/**
 * Shows the editor only to people allowed to change the description (its author, or an administrator).
 * Everyone else keeps the server-rendered view, so this component adds no JavaScript for visitors.
 */
export function DescriptionSection({
  target,
  label,
  initial,
}: {
  target: DescriptionTarget;
  label: string;
  initial: DescriptionDto | null;
}) {
  const { data: user } = useCurrentUser();
  const [editing, setEditing] = useState(false);
  const current = initial;

  if (!canEditDescription(user ?? null, current)) return null;

  if (!editing) {
    return (
      <Button variant="outline" onClick={() => setEditing(true)}>
        {current ? 'Edit description' : 'Add description'}
      </Button>
    );
  }

  return <DescriptionEditor target={target} label={label} initial={current} />;
}
