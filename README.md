# Social Experience 3.0 · View Frequency (live demo)

A working version of my Social Experience 3.0 UI/UX concept: **see who keeps coming back to your story**, with privacy built in.

- **Opt-in first.** Nothing is counted until the poster turns View frequency on. A one-screen intro explains it.
- **Viewers are told.** When it's on, everyone who opens the update sees a notice. This can't be switched off.
- **Counts stay private.** Only the poster sees them, and they go away with the update after 24 hours.
- **One structure, three app styles.** Chat style (green), photo style (gradient) and feed style (blue).

Every visitor gets a private sandbox with sample people, so you can post, view as someone else and change settings without affecting anyone.

This is a self-initiated concept by Thiyagarajan P. It isn't affiliated with any social media company. People and photos are fictional samples.

## Run locally

```bash
npm install
npm start        # http://localhost:4200 (in-memory data)
npm test
```

## Deploy

`render.yaml` is a Render Blueprint: one free Node web service. It keeps its data in its own PostgreSQL schema (`DB_SCHEMA=social3`) in an existing database. Old demo sandboxes are deleted after 14 days.

## How it works

- `server/logic.js` holds the rules: when a view counts (only when the poster opted in, never your own, not twice within 3 seconds), when the viewer notice shows, and what insights the poster can see.
- `server/index.js` is a small JSON API with no framework. `public/` holds the landing page and the app (plain HTML, CSS and JS).
