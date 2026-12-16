# ZPL Label Editor

Fully offline macOS desktop app for designing and printing ZPL labels on Zebra
thermal printers, aimed at lab use (Eppendorf tube side labels, cap spot labels)
where pixel-perfect alignment matters.

## Stack

Electron + Vite + React, react-konva for the WYSIWYG canvas, Monaco for the ZPL
editor, `zpl-renderer-js` for offline preview rendering, raw TCP (port 9100) for
printing. No network calls at runtime, no telemetry.

## Development

```sh
npm install
npm run dev        # launches Vite + Electron
npm run typecheck  # tsc --noEmit
```

## Status

- [x] Project scaffold (Electron + Vite + React)
- [x] Label profile system with built-in profiles (Eppendorf 1.5mL/0.5mL side,
      cap spot, 4"×6", 2"×1") and ±1-dot offset calibration
- [x] WYSIWYG canvas: zone overlays (safe / margin / outside), circle clipping,
      mm rulers, 0.5 mm grid snapping, draggable text/barcode/line/box elements
- [x] ZPL generator (canvas → ZPL) with round-trip parser for editor sync
- [x] Live preview via zpl-renderer-js (WASM) in a Web Worker — actual size + 2×
- [x] Monaco ZPL editor: custom ZPL language, completions, two-way sync,
      collapsible command reference
- [x] Printer: IP/port settings, test connection, raw TCP print on port 9100,
      save .zpl, export preview PNG (print path verified against a fake printer)
- [x] Template library via electron-store (thumbnails from the live renderer)
- [x] 3D tube visualization — label PNG wrapped onto parametric tube models
      (Eppendorf 1.5mL/2mL, Falcon 15/50mL, 300mL bottle) via react-three-fiber;
      cap-spot labels render as a decal on the cap top

## Known limitations

- Editor → canvas sync parses the subset of ZPL the generator emits; exotic
  hand-written ZPL pauses canvas sync (a badge appears) but still previews.
- Bold text is emitted as a 1-dot double-strike (`^A0` has no bold variant).
- `^GB` lines/boxes ignore the rotation property (ZPL limitation).
- Tube models are parametric approximations of published dimensions.

## Key concepts

- **Label profile** — captures the physical reality of one roll: label and
  printable dimensions (mm), dpmm, shape, and top/left offsets in dots. All dot
  coordinates derive from the active profile; nothing is hardcoded.
- **Coordinates** — the UI works exclusively in mm relative to the printable
  area origin. Conversion to dots (`Math.round(mm * dpmm)`) happens only when
  emitting ZPL, where profile offsets are added to every `^FO`.
- **Calibration** — after a physical test print, nudge a profile's
  `topOffsetDots` / `leftOffsetDots` ±1 dot from the properties panel (shown
  when no element is selected).
