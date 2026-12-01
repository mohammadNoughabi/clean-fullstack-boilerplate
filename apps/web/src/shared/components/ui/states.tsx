import type { ReactNode } from 'react';
import { Inbox, Loader2, TriangleAlert } from 'lucide-react';
import { Button } from './button';
import { Card, CardBody } from './card';

export function LoadingState({ label = 'Loading' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center gap-3 p-10 text-lg font-bold"
    >
      <Loader2 className="size-6 animate-spin" aria-hidden="true" />
      <span>{label}…</span>
    </div>
  );
}

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <Card>
      <CardBody className="flex flex-col items-start gap-4 p-10">
        <Inbox className="size-10" aria-hidden="true" />
        <h3 className="text-2xl">{title}</h3>
        {description && <p className="max-w-prose text-text-muted">{description}</p>}
        {action}
      </CardBody>
    </Card>
  );
}

export interface ErrorStateProps {
  title: string;
  description?: string;
  onRetry?: () => void;
}

export function ErrorState({ title, description, onRetry }: ErrorStateProps) {
  return (
    <Card className="bg-danger/10">
      <CardBody role="alert" className="flex flex-col items-start gap-4 p-10">
        <TriangleAlert className="size-10 text-danger" aria-hidden="true" />
        <h3 className="text-2xl">{title}</h3>
        {description && <p className="max-w-prose text-text-muted">{description}</p>}
        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            Try again
          </Button>
        )}
      </CardBody>
    </Card>
  );
}
