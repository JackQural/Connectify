import { Suspense } from "react";
import { ACCEPT_FILE_TYPES, FILE_ERRORS, FILE_LIMITS, type FileErrorCode } from "@/core/file-rules";
import { listFiles } from "@/core/files";
import { FileIcon, UploadIcon } from "@/components/icons";
import { formatDate } from "@/features/problems/labels";
import { formatSize } from "@/app/(shell)/(contained)/lib/format";
import { primaryButton } from "../../../../button-styles";
import { loadRoom, RoomHeader } from "../room-shell";
import { DeleteFileButton } from "./file-list";

type Props = PageProps<"/clans/[slug]/rooms/[roomId]/files">;

async function Files({ params, searchParams }: Props) {
  const [{ slug, roomId }, { error }] = await Promise.all([params, searchParams]);
  const { db, user, room, base, here } = await loadRoom(slug, roomId, "files");
  const files = (await listFiles(db, user.id, roomId)) ?? [];
  // Only a known code becomes a message, so a crafted link cannot put its own words on this page.
  const message = typeof error === "string" && error in FILE_ERRORS ? FILE_ERRORS[error as FileErrorCode] : null;
  // The uploader or the Clan Owner may delete; the core enforces it, this only decides who sees the button.
  const canDelete = (uploaderId: string | undefined) => uploaderId === user.id || room.clan.ownerId === user.id;

  return (
    <section className="space-y-5">
      <RoomHeader room={room} base={base} current="files" />

      <form
        action={`${here}/upload`}
        method="post"
        encType="multipart/form-data"
        className="editorial-card flex flex-wrap items-end justify-between gap-4 rounded-lg border-dashed p-4 sm:p-5"
      >
        <div className="space-y-1.5">
          <label htmlFor="file" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink">
            <UploadIcon className="h-3.5 w-3.5 text-primary" />
            <span>Share a file</span>
          </label>
          <input
            id="file"
            name="file"
            type="file"
            required
            accept={ACCEPT_FILE_TYPES}
            className="block text-xs text-ink-muted file:mr-3 file:rounded file:border file:border-hairline file:bg-surface-low file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-ink"
          />
          <p className="font-mono text-[11px] text-ink-subtle">
            Images, PDFs, text, CSV or Office documents, up to {FILE_LIMITS.maxBytes / 1024 / 1024} MB.
          </p>
        </div>
        <button className={primaryButton}>Upload</button>
        {message && (
          <p role="alert" className="w-full text-xs font-medium text-danger-signal">
            {message}
          </p>
        )}
      </form>

      {files.length === 0 ? (
        <div className="editorial-card editorial-grid-bg rounded-lg px-6 py-10 text-center">
          <p className="font-headline text-sm font-semibold text-ink">No files yet.</p>
          <p className="mt-1 text-xs text-ink-muted">Upload shared benchmarks, notes, or documents for this Room.</p>
        </div>
      ) : (
        <ul aria-label="Files" className="editorial-card divide-y divide-hairline-subtle rounded-lg">
          {files.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center gap-3 px-4 py-3.5 transition-colors hover:bg-surface-low/60">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-hairline bg-surface-low text-ink-muted">
                <FileIcon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <a href={`${here}/${f.id}`} className="text-sm font-semibold text-ink underline-offset-4 hover:text-primary hover:underline">
                  {f.name}
                </a>
                <p className="mt-0.5 font-mono text-[11px] text-ink-subtle">
                  {formatSize(f.size)} · {f.uploader?.name ?? "Someone"} · {formatDate(f.createdAt)}
                </p>
              </div>
              {canDelete(f.uploader?.id) && <DeleteFileButton file={f} returnTo={here} />}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function FilesPage(props: Props) {
  return (
    <Suspense fallback={<div className="shimmer-skeleton h-64 rounded-lg border border-hairline" />}>
      <Files {...props} />
    </Suspense>
  );
}
