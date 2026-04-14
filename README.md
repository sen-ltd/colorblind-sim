# Colorblind Simulator

A color vision deficiency (CVD) simulator with 8 simulation types, canvas-based image transformation, and a WCAG 2.1 contrast checker — built with vanilla JS and zero dependencies.

**Live demo**: https://sen.ltd/portfolio/colorblind-sim/

## Features

- **8 CVD types**: Normal, Protanopia, Protanomaly, Deuteranopia, Deuteranomaly, Tritanopia, Tritanomaly, Achromatopsia
- **Image simulation**: drag-drop or file picker — each CVD type is rendered side by side
- **WCAG contrast checker**: AA / AAA badge for normal and large text
- **Safe color pair suggestions**: CVD-friendly palettes to click and apply
- **Japanese / English UI**
- **Dark / light theme**
- No build step, no dependencies

## Usage

Open `index.html` directly in a browser, or:

```bash
npm run serve
# → http://localhost:8080
```

## How it works

Colors are transformed in **linear RGB space** using standard 3×3 CVD simulation matrices (Machado et al. 2009 adaptation). The pipeline is:

1. sRGB byte → linearize (IEC 61966-2-1)
2. Apply 3×3 matrix
3. Linearize back → sRGB byte

The WCAG contrast ratio follows the [WCAG 2.1 relative luminance formula](https://www.w3.org/TR/WCAG21/#dfn-relative-luminance).

## Development

```bash
npm test   # run tests (Node.js built-in test runner)
```

## File structure

```
colorblind-sim/
├── index.html         # single-page app entry
├── style.css          # all styles (CSS custom properties, dark mode)
├── src/
│   ├── main.js        # DOM, canvas, events
│   ├── cvd.js         # CVD matrices and transformations
│   ├── contrast.js    # WCAG contrast calculation
│   └── i18n.js        # ja/en translations
├── tests/
│   ├── cvd.test.js
│   └── contrast.test.js
└── package.json
```

## License

MIT © 2026 SEN LLC (SEN 合同会社)

<!-- sen-publish:links -->
## Links

- 🌐 Demo: https://sen.ltd/portfolio/colorblind-sim/
- 📝 dev.to: https://dev.to/sendotltd/simulating-8-types-of-color-blindness-in-the-browser-with-3x3-matrices-p7g
<!-- /sen-publish:links -->
