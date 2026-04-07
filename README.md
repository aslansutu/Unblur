# Unblur Chrome Extension

Removes blur overlays from web pages by stripping `blurred-graph` CSS classes and deleting `button.unlock-button` elements. Works on dynamically loaded content and can be toggled on/off from the toolbar popup.

---

## Prerequisites

- [Google Chrome](https://www.google.com/chrome/)
- [Node.js](https://nodejs.org/) (only needed once, to generate the icon files)

---

## Setup

### 1. Generate icons

Run once from inside the `Unblur` folder:

```bash
node generate-icons.js
```

This creates `icons/icon16.png`, `icons/icon48.png`, and `icons/icon128.png` using only Node.js built-ins — no `npm install` required.

### 2. Load the extension in Chrome

1. Open Chrome and go to `chrome://extensions`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select this `Unblur` folder

The Unblur icon will appear in your Chrome toolbar.

---

## Usage

Click the Unblur icon in the toolbar to open the popup. Use the toggle to enable or disable the extension.

| State | Behavior |
|-------|----------|
| **On** | Immediately removes `blurred-graph` classes and `button.unlock-button` elements; watches for new ones via `MutationObserver` |
| **Off** | Stops watching; already-unblurred content stays visible until the page is reloaded |

---

## How it works

- **Manifest V3** content script is injected at `document_idle` on all pages
- `content.js` reads the enabled state from `chrome.storage.local` on page load
- A `MutationObserver` re-runs the cleanup whenever new nodes are added (handles SPAs and lazy-loaded content)
- The popup toggle writes the new state to storage; `chrome.storage.onChanged` delivers it to the content script in real time — no page reload needed when toggling

---

## Development

No build step. Edit any source file, then click the **reload** button (↺) on `chrome://extensions` to apply changes to the loaded extension.
