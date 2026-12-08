---
name: upload
description: Basecoat UI Upload Field component reference, DOM anatomy, FSM states, and anti-patterns.
---

# Upload Field (`upload`)

## Overview & Intent
File/image picker field with a dashed drop zone, hidden file input, metadata row (name, size, open, remove), and a hidden value input for FormData/validation. Use for single-file uploads in forms.

## Anatomy & DOM Structure
```html
<div data-upload data-name="imageUpload">
  <div class="field">
    <label for="imageUpload-file">Image</label>
    <input type="text" class="sr-only" id="imageUpload-value" name="imageUpload" value="" tabindex="-1" aria-hidden="true" required data-required="Please upload image">
    <div class="flex flex-col gap-2">
      <div class="flex min-h-20 items-center justify-between gap-3 rounded-lg border border-dashed px-4 py-3">
        <span class="flex min-w-0 flex-col text-sm">
          <span class="truncate font-medium" data-upload-name>Image</span>
          <span class="truncate text-muted-foreground" data-upload-placeholder>Upload Image</span>
          <span class="text-xs text-muted-foreground">PNG or JPG, max 5 MB</span>
        </span>
        <button type="button" class="btn shrink-0" data-variant="outline" data-size="sm" data-upload-pick>Upload File</button>
      </div>
      <div class="flex items-center gap-2 text-sm" data-upload-row hidden>
        <svg class="size-4 shrink-0 text-muted-foreground" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>
        <span class="min-w-0 flex-1 truncate" data-upload-file></span>
        <span class="text-xs text-muted-foreground" data-upload-size></span>
        <a class="btn" data-variant="ghost" data-size="icon-sm" data-upload-open target="_blank" rel="noopener" title="Open" aria-label="Open" href="#">Open</a>
        <button type="button" class="btn" data-variant="ghost" data-size="icon-sm" data-upload-remove title="Remove" aria-label="Remove">×</button>
      </div>
    </div>
  </div>
  <input type="file" id="imageUpload-file" class="sr-only" data-upload-input accept="image/png,image/jpeg">
</div>
```

## Variants & Modifiers
- **Required**: add `required` + `data-required="..."` to the hidden value input; clear on remove.
- **Existing file**: populate `data-upload-*` hooks and show the metadata row initially.
- **Accept types**: set `accept` on the file input; validate size in JS (default 5 MB) and toast on failure.
- **Multiple**: not in scope; replicate the block per file.

## FSM `data-*` / `aria-*` State Matrix
| State | Contract | Trigger |
|---|---|---|
| empty | metadata row `hidden`; placeholder shows | Initial / after remove |
| selected | metadata row visible; hidden value set to object URL / server URL | File picked & validated |
| invalid | block `data-invalid`; toast on size/type failure | Validation fails |
| disabled | pick button `disabled` | Parent disabled |

## `data-icon` Placement
Icons in the metadata row are decorative; use `aria-hidden="true"`. Action buttons use `data-variant="ghost" data-size="icon-sm"`.

## Correct HTML Example
See Anatomy.

## Incorrect Anti-Pattern HTML Example
```html
<!-- Anti-Pattern: fixed h-[79px] height (use min-h + padding) -->
<div class="flex h-[79px] items-center ..."></div>
```
```html
<!-- Anti-Pattern: storing the file in the visible text input or skipping the hidden value input -->
<input type="text" name="imageUpload" value="...">
```

## Composition Notes
- Keep the file input outside `.field` so form reset logic does not clear the upload message.
- Revoke object URLs on remove/unmount to avoid leaks (mock-only; production should upload to a server and store the returned URL).
- Size limit and accepted types are UI hints only; enforce on the server.