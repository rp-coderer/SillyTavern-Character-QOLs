# SillyTavern-Character-QOLs

Quality-of-life fixes for how SillyTavern handles characters and chats.

**Phase 1 — character preview.** Clicking a character card in the character list opens a
details popup instead of immediately loading (or resuming) that character's chat. You
decide to chat from the popup, and can make quick text edits to the card without opening
its chat.

## Why

Opening a character card always starts a chat, which makes browsing a large library
awkward and can silently change which character is loaded on the next page refresh.
This extension turns the card click into a preview, rendered with SillyTavern's own
popup, markdown converter and theme, so it looks and feels native.

## Features

- Native popup dialog (the same `Popup` component SillyTavern uses for its own dialogs).
- Native look: theme colors, fonts, avatar shapes, tag markup and `inline-drawer` sections.
- Two-column layout on desktop: a sidebar with the avatar and the action buttons, and the
  character text next to it. On narrow screens it collapses into a single scrolling column.
- Sidebar actions mirrored from the character editor toolbar:
  - **💬 Chats** — lists every chat stored for the character, newest first, with the open
    chat highlighted; clicking a chat closes the preview and opens that chat (no renaming
    or deleting there, the chat itself is the place for that). Each row shows the user
    persona the chat was locked to (`chat_metadata.persona`); when the chat did not record
    one, a question mark is shown instead of guessing with the current persona.
  - **✏️ Edit** — opens the minimal editor (below); while editing it is highlighted and
    clicking it again leaves the editor (asking first when there are unsaved changes).
  - **⭐ Favorite** — toggles the favorite state through SillyTavern's character merge
    endpoint, and refreshes the hot-swap row.
  - **⧉ Duplicate** — SillyTavern's own duplicate flow, including its confirmation dialog.
  - **🌐 World Info** — opens the linked lorebook in the World Info panel (shown only when
    the character has a linked lorebook).
  - **🖼️ Ext. Media** — the same three-state external media preference as the character
    editor (global / always forbidden / always allowed), applied to this character.
- The action column is a single stack of full-width buttons on desktop and a single
  scrollable row of icons on narrow screens.
- Shows description, first message and alternate greetings (with a pager), scenario,
  personality, example dialogue, main prompt, post-history instructions, character's note
  and creator's notes — empty fields are omitted.
- Markdown rendered with SillyTavern's own converter and sanitizer. No CDN, no bundled
  markdown library.
- Tags, version and author in the header, using the same tag colors as the character list.
- Clicking a card no longer changes the active character, so the chat you had open stays
  the one that auto-loads on refresh.
- Clicking the card of the character whose chat is already open is left to SillyTavern:
  it opens the native character editor panel instead of the preview.
- Images in descriptions, greetings and creator notes are shown according to that
  character's own **Ext. Media** setting (the button in the character editor), not the
  setting of whatever chat happens to be open. Blocked external media is replaced with a
  short note instead of disappearing silently. A setting can force all external media to
  be shown in previews regardless of the character setting.
- **Minimal in-popup editor.** The sidebar's **Edit** button turns the view into a text
  editor for the card, so a character can be tweaked without leaving the current chat or
  loading that character's chat first. It edits creator's notes, description, first
  message and alternate greetings, scenario, personality, example dialogue, main prompt,
  post-history instructions and character's note. Only the changed fields are written, via
  SillyTavern's character merge endpoint, so the chats are never touched. Empty fields are
  shown in edit mode so they can be filled in. **Save** writes the changes; **Cancel**
  discards them; closing the popup with unsaved changes asks before discarding. Every
  field has a maximize button, like the native editor's **Expand the editor**, which opens
  a full-screen textarea; typing there updates the draft live.
- Bulk-edit mode, group member lists, hot-swap avatars and the card context menu keep
  their original behavior.
- **Tabbed character editor.** Description and First message in the native character
  editor (the two big text boxes) become two tabs, so the active textarea fills the panel
  instead of being a fixed-height box that has to be resized. The last used tab is
  remembered per account. Spoiler-free mode is respected: when it hides both text blocks,
  the tab strip hides too. Can be turned off in the settings.
- **Overhauled welcome chat list.** The welcome screen's "Recent Chats" is replaced with a
  searchable list in two modes, switchable right there:
  - **Recent** — date sections (Today, Yesterday, This week, This month, Long time ago),
    newest first. Each section shows a few chats and grows with **Show next N chats**.
  - **Characters** — one collapsible group per character/group, ordered by their newest
    chat; groups can start collapsed (setting).
  Pinned chats sit on top in both modes, with a pin marker on the row. Every row shows the
  character and persona avatars (persona a question mark when the chat did not lock one),
  chat name and date, a character – persona line, a two-line preview, and the pin / rename /
  delete buttons with the message count and file size underneath them. Search filters the
  loaded chats client-side with a short debounce. Ordering is
  by **last message date**, not by file mtime — the native list ranks chats by file
  modification time, which puts chats you merely opened or restored from a backup first.
  Returning from a chat that was not modified reuses the cached list instantly; if a
  message was sent, edited, swiped or deleted, the list is reloaded normally.
  Can be turned off in the settings to get the native list back.

## Project layout

`index.js` only wires the extension together; the implementation lives under `src/` as
ES modules (the manifest still points at `index.js`).

| File | Responsibility |
| --- | --- |
| `index.js` | Entry point: initializes the settings, renders the settings panel, binds the card-click listener and sets up the editor tabs on `APP_READY`. |
| `src/st.js` | Single bridge to SillyTavern's own modules, so the relative path depth lives in one place. |
| `src/settings.js` | Module identity, defaults, the live `settings` object and the settings panel. |
| `src/state.js` | Shared `previewState` (active preview, open popup, opening guard). |
| `src/tabs.js` | Tabbed Description / First message view for the native character editor. |
| `src/character.js` | Character field normalization helpers. |
| `src/media.js` | Markdown rendering, sanitizing and the external-media policy. |
| `src/sections.js` | Shared drawer and nav-button UI kit. |
| `src/popup.js` | Click claim, popup shell, footer buttons and the Chat action. |
| `src/popup/view.js` | Read-only preview content: header, sidebar, tags and sections. |
| `src/popup/editor.js` | Minimal in-popup editor and the expanded editor. |
| `src/popup/chats.js` | Chat list view of the preview and opening a chat from it. |
| `src/popup/actions.js` | Sidebar actions: favorite, external media, World Info and duplicate. |
| `src/chat-utils.js` | Shared chat timestamps, date formatting, date buckets and previews. |
| `src/persona.js` | Resolves the persona a chat was locked to and renders its avatar. |
| `src/welcome/index.js` | Mounts the welcome list, watches for panel re-renders, wires actions. |
| `src/welcome/model.js` | Loads all chats, normalizes them, and pins/renames/deletes/opens them. |
| `src/welcome/view.js` | Renders the welcome list: modes, search, sections, rows, actions. |
| `style.css` | All styles, still loaded from `manifest.json`. |

The preview object created in `src/popup.js` also carries `preview.refresh()`,
`preview.setEditing()` and `preview.setChatsOpen()`, so the editor, the chat list and the
sidebar actions can update the view without importing it (which would create a module
cycle).

## Installation

1. Copy the `SillyTavern-Character-QOLs` folder into
   `SillyTavern/public/scripts/extensions/third-party/`.
2. Reload the SillyTavern page.
3. The settings appear in *Extensions* → *Character QOLs*:
   - "Preview characters in a popup"
   - "Always show external media in previews" (ignores each character's Ext. Media setting
     in previews only; chats are unaffected)
   - "Tabbed Description / First message editor" (on by default)
   - "Overhauled welcome chat list" (on by default)
   - "Collapse character groups by default" (welcome list, Characters mode)

## Usage

- Click a character card → preview popup. If that character's chat is already open, the
  native character editor opens instead.
- **Chat** → continues that character's most recent chat (or creates one), exactly like a
  normal card click used to.
- **Chats** (sidebar) → replaces the character text with the list of that character's
  chats, newest first; the open chat is highlighted. Clicking a chat opens it and closes
  the preview. Clicking **Chats** again returns to the character details.
- **Edit** (sidebar) → edits the card text inside the popup (see above). **Save** writes,
  **Cancel** discards. The maximize icon next to a field (or next to the greeting pager)
  opens a full-screen editor for long text. While editing, **Edit** is highlighted and
  clicking it again leaves the editor (with a discard confirmation when needed).
- **Close** / `Esc` → back to the character list, unchanged. If the editor has unsaved
  changes, a confirmation asks whether to discard them.
- Sidebar buttons act on the previewed character: Favorite, Duplicate, World Info and
  Ext. Media. They are disabled while editing.
- Saving from the popup leaves the open chat exactly as it is: the character's chat opener
  is not regenerated and no `CHARACTER_EDITED` event is emitted.

## Notes / limitations

- The minimal editor only covers text fields. Name, tags, avatar, version, creator and
  alternate greeting *management* (adding/removing greetings) stay in the native editor.
- Character text is shown as authored; macros such as `{{char}}` are not substituted in
  the preview.
- Custom CSS embedded in creator notes is scoped to the preview content so it cannot leak
  into the rest of the interface.
- Lazy-loaded character lists are handled: shallow characters are fetched before the
  preview is shown.
- The welcome list is built by replacing the DOM inside the native panel, not through an
  official API. An update that renames those elements could break it; the setting turns it
  off again. It reads every chat file once (cached for a minute, capped at 3000 chats) to
  rank chats by their last message instead of by file mtime.

## Roadmap

- Full native-editor-in-popup is intentionally not planned: the native form is bound to the
  current chat's character (`this_chid`), so its toolbar would act on the wrong card, its
  autosave would reset the open chat's opener, and its body-level popovers (tags, export,
  World Info) cannot render above a dialog. The minimal editor covers the common quick
  edits instead. Possible follow-ups: editing tags and alternate greeting management.

## Compatibility

- SillyTavern 1.19.0 (developed against this version). Older versions that already use the
  current `Popup` dialog API and the `#rm_print_characters_block` list should work too.
- If the older `ST-CharacterPreview` extension is installed, disable it: both intercept
  character card clicks.
