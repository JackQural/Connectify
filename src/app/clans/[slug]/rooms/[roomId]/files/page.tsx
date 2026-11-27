import { Suspense } from "react";
import { ACCEPT_FILE_TYPES, FILE_ERRORS, FILE_LIMITS, type FileErrorCode } from "@/core/file-rules";
import { listFiles } from "@/core/files";
import { formatDate } from "@/app/problems/labels";
import { primaryButton } from "../../../../button-styles";
import { loadRoom, RoomHeader } from "../room-shell";
import { DeleteFileButton } from "./file-list";
import { formatSize } from "@/app/lib/format";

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
    <section className="space-y-4">
      <RoomHeader room={room} base={base} current="files" />

      <form action={`${here}/upload`} method="post" encType="multipart/form-data" className="flex flex-wrap items-end gap-3 rounded-xl border border-black/10 p-3 dark:border-white/15">
        <div className="space-y-1">
          <label htmlFor="file" className="block text-sm font-medium">
            Share a file
          </label>
          <input id="file" name="file" type="file" required accept={ACCEPT_FILE_TYPES} className="block text-sm" />
          <p className="text-xs opacity-60">Images, PDFs, text, CSV or Office documents, up to {FILE_LIMITS.maxBytes / 1024 / 1024} MB.</p>
        </div>
        <button className={primaryButton}>Upload</button>
        {message && (
          <p role="alert" className="w-full text-sm text-red-600 dark:text-red-400">
            {message}
          </p>
        )}
      </form>

      {files.length === 0 ? (
        <p className="text-sm opacity-70">No files yet.</p>
      ) : (
        <ul aria-label="Files" className="divide-y divide-black/10 rounded-xl border border-black/10 dark:divide-white/15 dark:border-white/15">
          {files.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <a href={`${here}/${f.id}`} className="font-medium underline-offset-4 hover:underline">
                  {f.name}
                </a>
                <p className="text-xs opacity-70">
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
    <Suspense fallback={<p className="opacity-60">Loading files…</p>}>
      <Files {...props} />
    </Suspense>
  );
}
