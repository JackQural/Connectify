import type { AttachmentView } from "@/core/attachments";
import { ExternalIcon, FileIcon, LinkIcon } from "@/components/icons";
import { formatSize } from "@/app/(shell)/(contained)/lib/format";

/** Read-only view on the Problem page: images shown, documents downloadable, links clickable. */
export function AttachmentList({ problemId, attachments }: { problemId: string; attachments: AttachmentView[] }) {
  const href = (a: AttachmentView) => (a.kind === "link" ? a.url! : `/problems/${problemId}/attachments/${a.id}`);
  const images = attachments.filter((a) => a.kind === "file" && a.contentType?.startsWith("image/"));
  const rest = attachments.filter((a) => !images.includes(a));

  return (
    <div className="space-y-4">
      {images.length > 0 && (
        <ul aria-label="Screenshots" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((a) => (
            <li key={a.id} className="group">
              <a
                href={href(a)}
                target="_blank"
                rel="noopener"
                className="block overflow-hidden rounded-md border border-hairline bg-surface-low transition-colors group-hover:border-primary"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- served by our own route, sizes unknown */}
                <img src={href(a)} alt={a.name} className="aspect-video w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]" loading="lazy" />
              </a>
              <p className="mt-1.5 truncate font-mono text-[11px] text-ink-subtle">{a.name}</p>
            </li>
          ))}
        </ul>
      )}
      {rest.length > 0 && (
        <ul aria-label="Documents and links" className="grid gap-2 sm:grid-cols-2">
          {rest.map((a) => (
            <li
              key={a.id}
              className="flex items-center justify-between gap-2.5 rounded-md border border-hairline bg-surface-low px-3 py-2 transition-colors hover:border-hairline-strong"
            >
              <div className="flex min-w-0 items-center gap-2">
                {a.kind === "link" ? (
                  <LinkIcon className="h-3.5 w-3.5 shrink-0 text-primary" />
                ) : (
                  <FileIcon className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                )}
                <a
                  href={href(a)}
                  target={a.kind === "link" ? "_blank" : undefined}
                  rel={a.kind === "link" ? "noopener nofollow" : undefined}
                  className="truncate text-xs font-medium text-ink underline-offset-4 hover:text-primary hover:underline"
                >
                  {a.name}
                </a>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-ink-subtle">
                {a.kind === "link" ? new URL(a.url!).hostname : formatSize(a.size ?? 0)}
                {a.kind === "link" && <ExternalIcon className="h-3 w-3" />}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
