import type { AttachmentView } from "@/core/attachments";
import { formatSize } from "@/app/lib/format";

/** Read-only view on the Problem page: images shown, documents downloadable, links clickable. */
export function AttachmentList({ problemId, attachments }: { problemId: string; attachments: AttachmentView[] }) {
  const href = (a: AttachmentView) => (a.kind === "link" ? a.url! : `/problems/${problemId}/attachments/${a.id}`);
  const images = attachments.filter((a) => a.kind === "file" && a.contentType?.startsWith("image/"));
  const rest = attachments.filter((a) => !images.includes(a));

  return (
    <div className="space-y-3">
      {images.length > 0 && (
        <ul aria-label="Screenshots" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((a) => (
            <li key={a.id}>
              <a href={href(a)} target="_blank" rel="noopener" className="block overflow-hidden rounded-xl border border-black/10 dark:border-white/15">
                {/* eslint-disable-next-line @next/next/no-img-element -- served by our own route, sizes unknown */}
                <img src={href(a)} alt={a.name} className="aspect-video w-full object-cover" loading="lazy" />
              </a>
              <p className="mt-1 truncate text-xs opacity-70">{a.name}</p>
            </li>
          ))}
        </ul>
      )}
      {rest.length > 0 && (
        <ul aria-label="Documents and links" className="space-y-1.5">
          {rest.map((a) => (
            <li key={a.id} className="flex flex-wrap items-baseline gap-2">
              <a
                href={href(a)}
                target={a.kind === "link" ? "_blank" : undefined}
                rel={a.kind === "link" ? "noopener nofollow" : undefined}
                className="font-medium underline underline-offset-4"
              >
                {a.name}
              </a>
              <span className="text-xs opacity-60">{a.kind === "link" ? new URL(a.url!).hostname : formatSize(a.size ?? 0)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
