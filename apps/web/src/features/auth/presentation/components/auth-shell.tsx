import type { ReactNode } from 'react';
import { Card, CardBody, CardHeader } from '@/shared/components/ui/card';
import { Logo } from '@/shared/components/layout/logo';

export interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footnote?: ReactNode;
}

/** Shared layout for login and registration: bold heading and a heavy-bordered form panel. */
export function AuthShell({ title, subtitle, children, footnote }: AuthShellProps) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-5 py-12 md:flex-row md:items-start md:gap-16 md:px-8 md:py-20">
      <section className="flex flex-col gap-6 md:flex-1">
        <Logo />
        <h1 className="text-balance">{title}</h1>
        <p className="max-w-md text-xl text-text-muted">{subtitle}</p>
        {footnote}
      </section>
      <Card className="w-full md:max-w-md">
        <CardHeader>
          <h2 className="text-2xl">Account access</h2>
        </CardHeader>
        <CardBody>{children}</CardBody>
      </Card>
    </div>
  );
}
