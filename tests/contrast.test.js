import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { luminance, contrastRatio, isAAPassing, isAAAPassing, parseHex } from '../src/contrast.js';

// ── parseHex ──────────────────────────────────────────────────────────────────

describe('parseHex', () => {
  it('parses #rrggbb', () => {
    assert.deepEqual(parseHex('#ff8000'), { r: 255, g: 128, b: 0 });
  });
  it('parses #rgb shorthand', () => {
    assert.deepEqual(parseHex('#f80'), { r: 255, g: 136, b: 0 });
  });
  it('parses without #', () => {
    assert.deepEqual(parseHex('000000'), { r: 0, g: 0, b: 0 });
  });
  it('case-insensitive', () => {
    assert.deepEqual(parseHex('#FF0000'), { r: 255, g: 0, b: 0 });
    assert.deepEqual(parseHex('#ff0000'), { r: 255, g: 0, b: 0 });
  });
  it('throws on invalid hex', () => {
    assert.throws(() => parseHex('#gg0000'), /Invalid hex/);
    assert.throws(() => parseHex('#12345'), /Invalid hex/);
  });
});

// ── luminance ─────────────────────────────────────────────────────────────────

describe('luminance', () => {
  it('black has luminance 0', () => {
    assert.equal(luminance({ r: 0, g: 0, b: 0 }), 0);
  });
  it('white has luminance 1', () => {
    assert.ok(Math.abs(luminance({ r: 255, g: 255, b: 255 }) - 1) < 0.001);
  });
  it('accepts array form', () => {
    assert.equal(luminance([0, 0, 0]), 0);
  });
  it('returns value in [0, 1] for any valid color', () => {
    const colors = [
      { r: 255, g: 0, b: 0 },
      { r: 0, g: 255, b: 0 },
      { r: 0, g: 0, b: 255 },
      { r: 128, g: 128, b: 128 },
    ];
    for (const c of colors) {
      const l = luminance(c);
      assert.ok(l >= 0 && l <= 1, `luminance out of range for ${JSON.stringify(c)}: ${l}`);
    }
  });
  it('pure green is brighter than pure red', () => {
    const lGreen = luminance({ r: 0, g: 255, b: 0 });
    const lRed   = luminance({ r: 255, g: 0, b: 0 });
    assert.ok(lGreen > lRed, 'green should be brighter than red');
  });
});

// ── contrastRatio ─────────────────────────────────────────────────────────────

describe('contrastRatio', () => {
  it('black vs white = 21', () => {
    const ratio = contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 });
    assert.ok(Math.abs(ratio - 21) < 0.01, `Expected ~21, got ${ratio}`);
  });
  it('same color = 1', () => {
    const ratio = contrastRatio({ r: 128, g: 64, b: 32 }, { r: 128, g: 64, b: 32 });
    assert.ok(Math.abs(ratio - 1) < 0.001);
  });
  it('is symmetric (order does not matter)', () => {
    const a = { r: 255, g: 0, b: 0 };
    const b = { r: 0, g: 0, b: 255 };
    assert.ok(Math.abs(contrastRatio(a, b) - contrastRatio(b, a)) < 0.001);
  });
  it('returns value >= 1', () => {
    const colors = [
      [{ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 }],
      [{ r: 128, g: 128, b: 128 }, { r: 200, g: 200, b: 200 }],
      [{ r: 255, g: 0, b: 0 }, { r: 0, g: 255, b: 0 }],
    ];
    for (const [c1, c2] of colors) {
      const r = contrastRatio(c1, c2);
      assert.ok(r >= 1, `ratio ${r} < 1`);
    }
  });
  it('accepts array form', () => {
    const ratio = contrastRatio([0, 0, 0], [255, 255, 255]);
    assert.ok(Math.abs(ratio - 21) < 0.01);
  });
});

// ── isAAPassing ───────────────────────────────────────────────────────────────

describe('isAAPassing', () => {
  it('4.5:1 passes for normal text', () => {
    assert.equal(isAAPassing(4.5, 'normal'), true);
  });
  it('4.49:1 fails for normal text', () => {
    assert.equal(isAAPassing(4.49, 'normal'), false);
  });
  it('3:1 passes for large text', () => {
    assert.equal(isAAPassing(3.0, 'large'), true);
  });
  it('2.99:1 fails for large text', () => {
    assert.equal(isAAPassing(2.99, 'large'), false);
  });
  it('defaults to normal text', () => {
    assert.equal(isAAPassing(4.5), true);
    assert.equal(isAAPassing(3.0), false);
  });
  it('black/white (21:1) passes AA for both text sizes', () => {
    assert.equal(isAAPassing(21, 'normal'), true);
    assert.equal(isAAPassing(21, 'large'), true);
  });
});

// ── isAAAPassing ──────────────────────────────────────────────────────────────

describe('isAAAPassing', () => {
  it('7:1 passes for normal text', () => {
    assert.equal(isAAAPassing(7.0, 'normal'), true);
  });
  it('6.99:1 fails for normal text', () => {
    assert.equal(isAAAPassing(6.99, 'normal'), false);
  });
  it('4.5:1 passes for large text (AAA)', () => {
    assert.equal(isAAAPassing(4.5, 'large'), true);
  });
  it('4.49:1 fails for large text (AAA)', () => {
    assert.equal(isAAAPassing(4.49, 'large'), false);
  });
  it('defaults to normal text', () => {
    assert.equal(isAAAPassing(7.0), true);
    assert.equal(isAAAPassing(4.5), false);
  });
  it('21:1 passes AAA for both text sizes', () => {
    assert.equal(isAAAPassing(21, 'normal'), true);
    assert.equal(isAAAPassing(21, 'large'), true);
  });
});

// ── Integration: parseHex → luminance → contrastRatio ────────────────────────

describe('integration', () => {
  it('black and white from hex gives 21:1', () => {
    const black = parseHex('#000000');
    const white = parseHex('#ffffff');
    const ratio = contrastRatio(black, white);
    assert.ok(Math.abs(ratio - 21) < 0.01);
  });

  it('WCAG example: #595959 on white ≥ 4.5:1', () => {
    // Per WCAG 2.1 doc: #595959 on white = 5.74:1
    const dark = parseHex('#595959');
    const white = parseHex('#ffffff');
    const ratio = contrastRatio(dark, white);
    assert.ok(ratio >= 4.5, `Expected >= 4.5, got ${ratio.toFixed(2)}`);
    assert.equal(isAAPassing(ratio), true);
  });
});
