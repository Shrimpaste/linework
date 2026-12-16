# Linework

The starter includes 18 controls in `src/kit`, one example of each in `src/examples` and 15 more drawings in `src/variants`. Use Node 22.12+ and run `npm install`, then `npm run dev`. Run `npm run build` to create a static site.

For an existing React and TypeScript app, copy `src/kit` into your source directory. Import from `./kit` to include the scoped CSS. Enable `allowImportingTsExtensions` when type-checking without emitting files.

Wrap components in `<LineworkProvider fps={8}>`. Pass `running={false}` to stop line boil. Otherwise the provider observes the system reduced motion preference. Strength defaults to 1. The kit uses SVG and HTML controls, no audio or external assets.

## Drawings

Pass a `variant` to choose a drawing. The first value in each row is the default. The kit also exports these lists as `variants`.

| Component | Drawings |
| --- | --- |
| Loader | `rays`, `circle`, `dots`, `wave`, `orbit`, `pixels` |
| SendButton | `paper`, `post`, `terminal` |
| SkySwitch | `sky`, `lamp`, `binary` |
| SpringSlider | `spring`, `ruler`, `levels` |
| Heart | `heart`, `bookmark`, `star` |
| Progress | `hatch`, `dial`, `blocks` |

```tsx
import { Loader } from './kit'

export default function Loading() {
  return <Loader variant="circle" size={32} label="Loading files" />
}
```

## Props

- `SendButton` accepts label, done and onSend. Connect your own handler.
- `SkySwitch`, `TickBox` and `Heart` accept checked, onChange and label.
- `SpringSlider`, `Stepper` and `Rating` accept numeric value, onChange and label. Ranges are 0–100, min–max and 1–5.
- `TextField`, `Segments` and `SwatchSelect` accept string value, onChange and label. Segments uses an array of strings for options. SwatchSelect uses an object mapping names to CSS colors.
- `Loader` accepts size in pixels (default 96) and a label. Omit paused to follow the provider or the system motion preference. Set paused to true to hold the current frame, or false to start playback explicitly. Change frameOffset by 1 or −1 to step through the drawings. `Rosette` remains an alias for older imports.
- `Progress` accepts a value from 0 to 100 and a label.
- `PixelText` accepts text, pixel size and cursor. The built-in bitmap alphabet covers Latin capitals, digits and common punctuation.
- `FileTree` accepts an array of file paths, a selected value and onOpen. Use Arrow keys, Home, End and Enter to navigate.
- `ToolChain` takes steps with name, result, optional detail and state. Use it for the results of your own operations.
- `FloatingWindow` needs a positioned parent with a size. Drag the title or focus it and move with arrow keys.
- `SplitView` clips two equal-sized layers called before and after. Set the parent's height, provide a value between 0 and 100 and handle onChange.
- `FrameStrip` accepts count, a zero-based value, onChange and an optional renderFrame callback.
- `Picker` is the menu primitive behind SwatchSelect and the studio menus. Supply a label, value, onChange and options with a value, label and optional icon. Set align to start, center or end. Arrow keys, type-ahead, Enter and Escape are supported.

To customize, set --lw-ink, --lw-paper, --lw-accent, --lw-light, --lw-sun, --lw-coal, --lw-font, --lw-mono and --lw-serif on an ancestor. Keep appropriate contrast.

Ink, Paper and Sketch are available for custom illustrations. Paths support absolute M, L, H, V, Q, C and Z commands. Use mode="line" to animate a stroke with pathLength and stroke-dashoffset. Default ink produces variable-width outlines.

The SplitView and FrameStrip examples use the drawings in `src/kit/Drawings.tsx`. Their layouts and the PixelText and Progress demo styles are in `src/kit/examples.css`.
