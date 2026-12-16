# Linework

The starter includes all 12 controls. Use Node 22.12+ and run `npm install`, then `npm run dev`. Run `npm run build` to create a static site.

For an existing React and TypeScript app, copy `src/kit` into your source directory. Import from `./kit` to include the scoped CSS. Enable `allowImportingTsExtensions` when type-checking without emitting files.

Wrap components in `<LineworkProvider fps={8}>`. Pass `running={false}` to stop line boil. Otherwise the provider observes the system reduced motion preference. Strength defaults to 1. The kit uses SVG and HTML controls, no audio or external assets.

- `SendButton` accepts label, done and onSend. Connect your own handler.
- `SkySwitch`, `TickBox` and `Heart` accept checked, onChange and label.
- `SpringSlider`, `Stepper` and `Rating` accept numeric value, onChange and label. Ranges are 0–100, min–max and 1–5.
- `TextField`, `Segments` and `SwatchSelect` accept string value, onChange and label. Segments uses an array of strings for options. SwatchSelect uses an object mapping names to CSS colors.
- `Rosette` accepts paused and label. `Progress` accepts a value from 0 to 100 and a label.

To customize, set --lw-ink, --lw-paper, --lw-clay, --lw-font and --lw-serif on an ancestor. Keep appropriate contrast.

Ink, Paper and Sketch are available for custom illustrations. Paths support absolute M, L, H, V, Q, C and Z commands. Use mode="line" to animate a stroke with pathLength and stroke-dashoffset. Default ink produces variable-width outlines.
