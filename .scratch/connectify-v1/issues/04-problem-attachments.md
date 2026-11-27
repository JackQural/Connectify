# 04: Problem attachments

**What to build:** A Problem author can attach screenshots, documents and links when posting or editing, and viewers can open them on the Problem page.

**Blocked by:** 03

**Status:** done

- [x] Upload images and documents to storage; links saved with the Problem
- [x] Size and file-type limits enforced with a clear message
- [x] Attachments shown on the Problem page (images previewed, documents downloadable, links clickable)
- [x] Author can remove attachments
- [x] Domain tests cover: add/remove attachments, only author can change them

Spec: `.scratch/connectify-v1/spec.md`

## Comments

- Done. `problem_attachments` (kind file|link, name, url, content type, size, storage key). Up to 10 per Problem. Files follow the same rules as Room files (10 MB; images, PDF, text, CSV, Office) via the shared `checkFile`; links must be https and may carry a label.
- Attachments are managed on the **edit page** ("Attachments" section: list with Remove, add a link, upload a file). After posting, the author sees "Add or remove attachments" on the Problem page. The Problem page shows screenshots inline, documents as downloads and links as outbound links.
- Only the author adds or removes (matched on `problems.author_id`); others get `not_found`. Problems are public, so downloads are public too, streamed through our route from the storage port (local disk or private Supabase bucket).
- Upload refusals come back to the edit page as short codes mapped to fixed sentences, as on Room files.
- Tests: `src/core/attachments.test.ts` (links, files, author-only, removal returns the storage key, the limit) and `e2e/attachments.spec.ts` (refused link and file type, upload image + document, reader sees/downloads/follows, cannot edit; author removes).
