import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MATRICES,
  CVD_TYPES,
  sRGBToLinear,
  linearToSRGB,
  applyMatrix,
  simulate,
} from '../src/cvd.js';

// ── MATRICES ──────────────────────────────────────────────────────────────────

describe('MATRICES', () => {
  it('contains all 7 CVD types', () => {
    const expected = ['protanopia', 'protanomaly', 'deuteranopia', 'deuteranomaly', 'tritanopia', 'tritanomaly', 'achromatopsia'];
    for (const k of expected) {
      assert.ok(k in MATRICES, `Missing: ${k}`);
    }
  });

  it('each matrix is 3x3', () => {
    for (const [name, m] of Object.entries(MATRICES)) {
      assert.equal(m.length, 3, `${name}: not 3 rows`);
      for (const row of m) assert.equal(row.length, 3, `${name}: row length != 3`);
    }
  });

  it('each matrix row sums to approximately 1 (valid color transform)', () => {
    for (const [name, m] of Object.entries(MATRICES)) {
      for (let i = 0; i < 3; i++) {
        const sum = m[i][0] + m[i][1] + m[i][2];
        assert.ok(Math.abs(sum - 1) < 0.01, `${name} row[${i}] sum ${sum} not ~1`);
      }
    }
  });
});

// ── CVD_TYPES ─────────────────────────────────────────────────────────────────

describe('CVD_TYPES', () => {
  it('has 8 entries (including normal)', () => {
    assert.equal(CVD_TYPES.length, 8);
  });

  it('first entry is normal', () => {
    assert.equal(CVD_TYPES[0].id, 'normal');
  });

  it('each entry has id, nameEn, nameJa, descEn, descJa', () => {
    for (const entry of CVD_TYPES) {
      assert.ok(entry.id, 'missing id');
      assert.ok(entry.nameEn, 'missing nameEn');
      assert.ok(entry.nameJa, 'missing nameJa');
      assert.ok(entry.descEn, 'missing descEn');
      assert.ok(entry.descJa, 'missing descJa');
    }
  });
});

// ── sRGBToLinear / linearToSRGB ───────────────────────────────────────────────

describe('sRGBToLinear', () => {
  it('0 → 0', () => assert.equal(sRGBToLinear(0), 0));
  it('255 → 1 (approximately)', () => assert.ok(Math.abs(sRGBToLinear(255) - 1) < 0.001));
  it('returns value in [0, 1]', () => {
    for (const v of [0, 1, 10, 128, 200, 255]) {
      const r = sRGBToLinear(v);
      assert.ok(r >= 0 && r <= 1, `sRGBToLinear(${v}) = ${r} out of range`);
    }
  });
});

describe('linearToSRGB', () => {
  it('0 → 0', () => assert.equal(linearToSRGB(0), 0));
  it('1 → 255', () => assert.equal(linearToSRGB(1), 255));
  it('returns integer in [0, 255]', () => {
    for (const v of [0, 0.001, 0.04, 0.1, 0.5, 0.9, 1]) {
      const r = linearToSRGB(v);
      assert.ok(Number.isInteger(r), `linearToSRGB(${v}) not integer`);
      assert.ok(r >= 0 && r <= 255, `out of range`);
    }
  });
});

describe('sRGBToLinear / linearToSRGB round-trip', () => {
  it('round-trips correctly for key values', () => {
    for (const v of [0, 12, 51, 128, 200, 255]) {
      const linear = sRGBToLinear(v);
      const back = linearToSRGB(linear);
      assert.ok(Math.abs(back - v) <= 1, `round-trip failed for ${v}: got ${back}`);
    }
  });
});

// ── applyMatrix ───────────────────────────────────────────────────────────────

describe('applyMatrix', () => {
  it('identity matrix returns same values', () => {
    const identity = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const input = [0.3, 0.5, 0.8];
    const out = applyMatrix(input, identity);
    for (let i = 0; i < 3; i++) assert.ok(Math.abs(out[i] - input[i]) < 1e-9);
  });

  it('zero matrix returns [0, 0, 0]', () => {
    const zero = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    const out = applyMatrix([0.5, 0.5, 0.5], zero);
    assert.deepEqual(out, [0, 0, 0]);
  });

  it('correctly applies a known matrix', () => {
    // achromatopsia row 0 = [0.299, 0.587, 0.114] → luma
    const matrix = MATRICES.achromatopsia;
    const [r, g, b] = [0.5, 0.5, 0.5]; // equal values
    const out = applyMatrix([r, g, b], matrix);
    const expected = 0.299 * r + 0.587 * g + 0.114 * b;
    assert.ok(Math.abs(out[0] - expected) < 1e-9);
    assert.ok(Math.abs(out[1] - expected) < 1e-9);
    assert.ok(Math.abs(out[2] - expected) < 1e-9);
  });
});

// ── simulate ──────────────────────────────────────────────────────────────────

describe('simulate – normal', () => {
  it('returns same RGB for normal', () => {
    const rgb = [100, 150, 200];
    assert.deepEqual(simulate(rgb, 'normal'), [100, 150, 200]);
  });
});

describe('simulate – each CVD type produces valid RGB', () => {
  const testColors = [
    [0, 0, 0],       // black
    [255, 255, 255],  // white
    [255, 0, 0],      // pure red
    [0, 255, 0],      // pure green
    [0, 0, 255],      // pure blue
    [128, 64, 192],   // mixed
  ];

  for (const type of ['protanopia', 'protanomaly', 'deuteranopia', 'deuteranomaly', 'tritanopia', 'tritanomaly', 'achromatopsia']) {
    it(`${type}: valid output for various inputs`, () => {
      for (const color of testColors) {
        const out = simulate(color, type);
        assert.equal(out.length, 3, 'must return 3 channels');
        for (const ch of out) {
          assert.ok(Number.isInteger(ch), `channel ${ch} not integer`);
          assert.ok(ch >= 0 && ch <= 255, `channel ${ch} out of range`);
        }
      }
    });
  }
});

describe('simulate – black stays black', () => {
  for (const type of Object.keys(MATRICES)) {
    it(`${type}: black → black`, () => {
      const out = simulate([0, 0, 0], type);
      assert.deepEqual(out, [0, 0, 0]);
    });
  }
});

describe('simulate – white stays white', () => {
  for (const type of Object.keys(MATRICES)) {
    it(`${type}: white → white`, () => {
      const out = simulate([255, 255, 255], type);
      for (const ch of out) {
        // allow ±1 due to floating point rounding
        assert.ok(Math.abs(ch - 255) <= 1, `white channel ${ch} != 255 for ${type}`);
      }
    });
  }
});

describe('simulate – achromatopsia produces grayscale', () => {
  it('output R == G == B for a non-gray input', () => {
    const out = simulate([200, 100, 50], 'achromatopsia');
    assert.equal(out[0], out[1]);
    assert.equal(out[1], out[2]);
  });
});

describe('simulate – unknown type throws', () => {
  it('throws for unknown type', () => {
    assert.throws(() => simulate([100, 100, 100], 'xyz'), /Unknown CVD type/);
  });
});
