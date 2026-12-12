Rebuild of src/game/itemViewerBundle.ts: `npm i three esbuild`, then
`npx esbuild entry.js --bundle --minify --format=iife --outfile=viewer.js` and wrap viewer.js as a TS string export (JSON.stringify).
models.js holds the procedural item models (keys = ASCII item names).
