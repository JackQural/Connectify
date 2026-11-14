/** Shared rules for free text people type into the app. */

/** Browsers send line breaks as CRLF; store and measure them as one character, like the text box does. */
export const normaliseText = (raw: unknown): string => (typeof raw === "string" ? raw.replace(/\r\n?/g, "\n").trim() : "");

export type CleanText = { ok: true; text: string } | { ok: false; error: string };

/** A required piece of text with a maximum length, e.g. a comment or a chat message. */
export function cleanText(raw: unknown, { max, label }: { max: number; label: string }): CleanText {
  const text = normaliseText(raw);
  if (!text) return { ok: false, error: "Write something first." };
  if (text.length > max) return { ok: false, error: `${label} can be at most ${max} characters.` };
  return { ok: true, text };
}
