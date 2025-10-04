import { ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type ApiEndpoint = {
  method: string;
  path: string;
  title: string;
  summary?: string;
  description?: ReactNode;
  request?: {
    description?: ReactNode;
    bodyExample?: string;
  };
  responses?: {
    status: string;
    description?: ReactNode;
    bodyExample?: string;
  }[];
  notes?: ReactNode[];
};

const METHOD_STYLES: Record<string, string> = {
  get: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
  post: "bg-sky-500/10 text-sky-600 border border-sky-500/20",
  put: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
  patch: "bg-purple-500/10 text-purple-600 border border-purple-500/20",
  delete: "bg-rose-500/10 text-rose-600 border border-rose-500/20",
};

function HttpMethodBadge({ method }: { method: string }) {
  const style = METHOD_STYLES[method.toLowerCase()] ??
    "bg-muted text-foreground border border-border";

  return (
    <span
      className={cn(
        "inline-flex min-w-[3.5rem] items-center justify-center rounded-md px-2.5 py-1 text-sm font-medium uppercase",
        style
      )}
    >
      {method}
    </span>
  );
}

export function ApiEndpointCard({ endpoint }: { endpoint: ApiEndpoint }) {
  const {
    method,
    path,
    title,
    summary,
    description,
    request,
    responses,
    notes,
  } = endpoint;

  return (
    <Card className="border-border/60">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <HttpMethodBadge method={method} />
          <span className="font-mono text-sm text-muted-foreground">{path}</span>
        </div>
        <CardTitle className="text-xl font-semibold">{title}</CardTitle>
        {summary ? (
          <CardDescription className="text-base text-muted-foreground">
            {summary}
          </CardDescription>
        ) : null}
        {description ? (
          <div className="text-sm text-foreground [&_p]:mb-3 [&_p:last-child]:mb-0">
            {description}
          </div>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-6 pb-6">
        {request ? (
          <section className="space-y-2">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Request
            </h3>
            {request.description ? (
              <p className="text-sm text-muted-foreground">{request.description}</p>
            ) : null}
            {request.bodyExample ? (
              <PreBlock>{request.bodyExample}</PreBlock>
            ) : null}
          </section>
        ) : null}
        {responses && responses.length > 0 ? (
          <section className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Responses
            </h3>
            <div className="grid gap-3">
              {responses.map((response) => (
                <div key={`${response.status}`} className="rounded-lg border border-border/60 bg-background p-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs uppercase text-muted-foreground">
                        {response.status}
                      </span>
                      {response.description ? (
                        <span className="text-sm text-foreground">{response.description}</span>
                      ) : null}
                    </div>
                    {response.bodyExample ? (
                      <PreBlock>{response.bodyExample}</PreBlock>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}
        {notes && notes.length > 0 ? (
          <section className="space-y-2">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Notes
            </h3>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {notes.map((note, index) => (
                <li key={index}>{note}</li>
              ))}
            </ul>
          </section>
        ) : null}
      </CardContent>
    </Card>
  );
}

function PreBlock({ children }: { children: string }) {
  return (
    <pre className="bg-muted/60 text-muted-foreground/90 max-h-80 overflow-auto rounded-md border border-border/50 p-4 text-xs font-mono">
      {children}
    </pre>
  );
}
