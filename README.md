# Reading List

A warm, editorial-style reading list built as a single-file React component. Track books you want to read, check them off as you finish, log page counts, and watch your monthly and yearly progress build up — all in a parchment-and-ink aesthetic with smooth animations and serif typography.


## Features

- **Add books** with title, author, and page count.
- **Check off** books as you finish them — they get crossed out and a colored "spine" appears on the left edge of the row.
- **Filter** between _All_, _To Read_, and _Finished_.
- **Monthly and yearly page totals** that animate smoothly when they change.
- **Editable yearly page goal** with a gradient progress bar (defaults to 5,000 pages — click the number to change it).
- **Inline page editing** — click any page count, or click "add pages" on hover, to update it.
- **Persistent storage** — your list survives page reloads.
- **Keyboard friendly** — `Enter` to submit, `Escape` to cancel inline edits.

## Stack

- **React** (functional components + hooks)
- **Tailwind CSS** utility classes for layout
- **lucide-react** for icons
- **Google Fonts**: Cormorant Garamond (display) + Lora (body), loaded via `@import` inside the component

There is no build configuration baked into the file itself — it's just a component you drop into a React project.

## Getting started

The component was originally authored as a [Claude artifact](https://www.anthropic.com/news/artifacts) and uses `window.storage` for persistence. You have two paths to run it:

### Option A — Standalone React project (recommended for GitHub)

1. **Create a Vite + React project:**

   ```bash
   npm create vite@latest reading-list -- --template react
   cd reading-list
   npm install
   npm install lucide-react
   ```

2. **Add Tailwind CSS** following the [official Vite guide](https://tailwindcss.com/docs/installation/using-vite).

3. **Replace `src/App.jsx`** with the contents of `reading-list.jsx`.

4. **Swap `window.storage` for `localStorage`** (see next section).

5. **Run it:**

   ```bash
   npm run dev
   ```

### Option B — As a Claude artifact

Paste the file into a Claude artifact. `window.storage` is provided by the artifact runtime, so no changes needed.

## Adapting `window.storage` → `localStorage`

The component has three places that touch storage. Replace them as follows.

**Loading on mount** — replace the `useEffect` that calls `window.storage.get`:

```js
useEffect(() => {
  try {
    const raw = localStorage.getItem("reading-list-books");
    if (raw) {
      const parsed = JSON.parse(raw).map((b) => ({
        pages: 0,
        finishedAt: b.read ? b.addedAt || null : null,
        ...b,
      }));
      setBooks(parsed);
    }
    const goal = localStorage.getItem("reading-list-goal");
    if (goal) setYearGoal(parseInt(goal, 10) || 5000);
  } catch (e) {
    console.error("Load failed:", e);
  }
  setLoaded(true);
}, []);
```

**Saving books** — replace the books-save effect:

```js
useEffect(() => {
  if (!loaded) return;
  localStorage.setItem("reading-list-books", JSON.stringify(books));
}, [books, loaded]);
```

**Saving the goal** — replace the goal-save effect:

```js
useEffect(() => {
  if (!loaded) return;
  localStorage.setItem("reading-list-goal", String(yearGoal));
}, [yearGoal, loaded]);
```

That's the full migration — three `useEffect` blocks.

## Customization

The component is intentionally style-light on dependencies, so most customization is just editing values inline:

- **Color palette** — search the file for hex values (`#5c3a1e`, `#3d2817`, `#f5ede0`, etc.) and adjust. The dominant ink color is `#5c3a1e`; the parchment base lives in the `radial-gradient` at the top of the JSX.
- **Default yearly goal** — change `useState(5000)` near the top of the component.
- **Fonts** — swap the Google Fonts URL inside the `<style>` block, then update the `display-font` and `body-font` classes to point at your new families.
- **Animation feel** — easing curve is `cubic-bezier(0.16, 1, 0.3, 1)` and durations cluster around 350ms (UI) and 700–800ms (numbers, progress bar). Adjust those in the `<style>` block.

## File layout

```
reading-list/
├─ src/
│  └─ App.jsx          ← reading-list.jsx renamed
├─ index.html
├─ package.json
└─ README.md
```

## License

MIT — do whatever you like with it.
