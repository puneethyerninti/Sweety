import { AlertCircle, BookOpen, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';

export function LoadingPanel({ label = 'Loading your journal…' }: { label?: string }) {
  return (
    <Card role="status" aria-live="polite">
      <CardContent className="flex min-h-[160px] flex-col items-center justify-center gap-3 py-8 text-center">
        <div className="border-muted border-t-primary size-6 animate-spin rounded-full border-2" />
        <p className="text-muted-foreground text-sm">{label}</p>
      </CardContent>
    </Card>
  );
}

export function ErrorBanner({
  title = 'Unable to load data',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="border-destructive/40 bg-destructive/10 flex flex-col items-start justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="text-destructive mt-0.5 size-5 shrink-0" />
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-muted-foreground mt-0.5 text-sm">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="size-3.5" />
          Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="bg-card/50 flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center">
      <div className="bg-muted text-muted-foreground mb-3 flex size-10 items-center justify-center rounded-lg">
        {icon ?? <BookOpen className="size-5" />}
      </div>
      <h3 className="text-base font-semibold tracking-tight">{title}</h3>
      <p className="text-muted-foreground mt-1.5 max-w-sm text-sm leading-relaxed">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
