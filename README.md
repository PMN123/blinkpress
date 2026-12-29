# Blinkpress

[Try the print studio](https://pmn123.github.io/demo-lab/blinkpress/). Watch the ink roller lay down a new layer, or enable reduced motion for an immediate print. The number on each print identifies its ink and four design choices.

Make a coastal postcard in four presses. Choose a sky, shore, boat or whale, and something in the air. Three inks bring the total to 243 designs. The studio draws the artwork in Canvas and lets you download the finished PNG.

## Try it

Run `npm start` with Node.js 20 or later. Open the loopback address printed in the terminal. There are no packages to install.

Choose a design with the arrow keys, then use **Simulate blink** or press Space on that button. For single-switch play, turn on **Auto-cycle**, focus the stamp button and press Space when the design you want appears. Undo steps back a layer. Reset or reload clears the print.

This practice edition uses buttons and keys exclusively. It has no camera access, blink detection, uploads or remote processing. The server only reads the six files in `public/`.

## Check the studio

Run `npm test` to exercise the state machine, all 243 descriptions and the local server. With Playwright and Chromium installed, `node test/browser.mjs` checks desktop and phone layouts, keyboard presses, export and undo.

OpenAI Codex assisted with the concept, drawings, code, tests and documentation. See [Credits](CREDITS.md).
