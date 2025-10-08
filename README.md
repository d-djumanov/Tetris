%23 Tetris (Vanilla JS)

A lightweight, dependency-free Tetris implemented with HTML Canvas and plain JavaScript.

%23%23 Run

- Open `index.html` in any modern browser.
- No build step, no dependencies.

%23%23 Controls

- Left/Right: Move
- Down: Soft drop
- Up: Rotate
- Space: Hard drop
- P: Pause
- R: Restart

%23%23 Structure

- `index.html` – Page layout and canvases
- `styles.css` – Minimal styling
- `js/main.js` – Game logic, rendering, input

%23%23 Notes

- Scoring increases with lines cleared and level.
- Level increases every 10 lines; drop speed accelerates.

%23%23 Deploy

As a static site, you can host this anywhere (GitHub Pages, Netlify, etc.). For GitHub Pages:

1. Create a repo and push (see below).
2. Enable Pages in the repo settings (Deploy from `main` root).

%23%23 GitHub Push (local repo -%3E GitHub)

If you haven’t yet, initialize and commit locally:

```sh
git init
git add -A
git commit -m "feat: initial tetris web game"
```

Create a new repository on GitHub, then add it as a remote and push:

```sh
# HTTPS
git remote add origin https://github.com/<your-user>/<repo>.git
# or SSH
# git remote add origin git@github.com:<your-user>/<repo>.git

git branch -M main
git push -u origin main
```

%23%23 License

For your personal or educational use. Add a license if you plan to distribute.
