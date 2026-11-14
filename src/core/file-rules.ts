/** File-sharing rules shared by the core and the browser form. No database imports here. */
export const FILE_LIMITS = { maxBytes: 10 * 1024 * 1024 } as const;

/** What members may share: images, PDFs, text, CSV and Office documents. */
export const ALLOWED_FILE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "application/pdf",
  "text/plain",
  "text/csv",
  "text/markdown",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
]);

/** The `accept` attribute for the upload field, built from the same list. */
export const ACCEPT_FILE_TYPES = [...ALLOWED_FILE_TYPES].join(",");

/**
 * Every way an upload can be refused, as a short code the upload route can put in a redirect URL,
 * and the sentence the page shows for it. The page only ever shows these fixed sentences.
 */
export const FILE_ERRORS = {
  name: "The file needs a name.",
  empty: "The file is empty.",
  size: `Files can be at most ${FILE_LIMITS.maxBytes / 1024 / 1024} MB.`,
  type: "Only images, PDFs, text, CSV and Office documents can be shared.",
  choose: "Choose a file first.",
  member: "You are not a member of this Room.",
} as const;
export type FileErrorCode = keyof typeof FILE_ERRORS;
