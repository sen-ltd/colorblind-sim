/**
 * Color Vision Deficiency (CVD) simulation matrices and transformations.
 * Matrices operate in linear RGB space.
 */

/**
 * @typedef {[number, number, number]} RGB - [r, g, b] values 0-255
 */

/** 3x3 simulation matrices for each CVD type (row-major, linear RGB) */
export const MATRICES = {
  protanopia: [
    [0.567, 0.433, 0.000],
    [0.558, 0.442, 0.000],
    [0.000, 0.242, 0.758],
  ],
  protanomaly: [
    [0.817, 0.183, 0.000],
    [0.333, 0.667, 0.000],
    [0.000, 0.125, 0.875],
  ],
  deuteranopia: [
    [0.625, 0.375, 0.000],
    [0.700, 0.300, 0.000],
    [0.000, 0.300, 0.700],
  ],
  deuteranomaly: [
    [0.800, 0.200, 0.000],
    [0.258, 0.742, 0.000],
    [0.000, 0.142, 0.858],
  ],
  tritanopia: [
    [0.950, 0.050, 0.000],
    [0.000, 0.433, 0.567],
    [0.000, 0.475, 0.525],
  ],
  tritanomaly: [
    [0.967, 0.033, 0.000],
    [0.000, 0.733, 0.267],
    [0.000, 0.183, 0.817],
  ],
  achromatopsia: [
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
  ],
};

/** CVD types with display metadata */
export const CVD_TYPES = [
  { id: 'normal',        nameEn: 'Normal',        nameJa: '正常色覚',     descEn: 'No color vision deficiency',                descJa: '色覚異常なし' },
  { id: 'protanopia',    nameEn: 'Protanopia',    nameJa: '1型2色覚',     descEn: 'Red-blind (no L-cones)',                    descJa: '赤色盲（L錐体欠如）' },
  { id: 'protanomaly',   nameEn: 'Protanomaly',   nameJa: '1型3色覚',     descEn: 'Red-weak (anomalous L-cones)',              descJa: '赤色弱（L錐体異常）' },
  { id: 'deuteranopia',  nameEn: 'Deuteranopia',  nameJa: '2型2色覚',     descEn: 'Green-blind (no M-cones)',                  descJa: '緑色盲（M錐体欠如）' },
  { id: 'deuteranomaly', nameEn: 'Deuteranomaly', nameJa: '2型3色覚',     descEn: 'Green-weak (anomalous M-cones)',            descJa: '緑色弱（M錐体異常）' },
  { id: 'tritanopia',    nameEn: 'Tritanopia',    nameJa: '3型2色覚',     descEn: 'Blue-blind (no S-cones)',                   descJa: '青色盲（S錐体欠如）' },
  { id: 'tritanomaly',   nameEn: 'Tritanomaly',   nameJa: '3型3色覚',     descEn: 'Blue-weak (anomalous S-cones)',             descJa: '青色弱（S錐体異常）' },
  { id: 'achromatopsia', nameEn: 'Achromatopsia', nameJa: '全色盲',       descEn: 'Total color blindness (grayscale only)',    descJa: '全色盲（グレースケール）' },
];

/**
 * Convert sRGB byte (0-255) to linear light value (0-1).
 * @param {number} v - sRGB byte 0-255
 * @returns {number}
 */
export function sRGBToLinear(v) {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/**
 * Convert linear light value (0-1) to sRGB byte (0-255).
 * @param {number} v - linear 0-1
 * @returns {number}
 */
export function linearToSRGB(v) {
  const c = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  return Math.round(Math.max(0, Math.min(1, c)) * 255);
}

/**
 * Apply a 3x3 matrix to an [r, g, b] triplet in linear space.
 * @param {RGB} rgb - linear [r, g, b] each 0-1 or integers — the caller decides scale
 * @param {number[][]} matrix - 3x3 row-major matrix
 * @returns {[number, number, number]}
 */
export function applyMatrix(rgb, matrix) {
  const [r, g, b] = rgb;
  return [
    matrix[0][0] * r + matrix[0][1] * g + matrix[0][2] * b,
    matrix[1][0] * r + matrix[1][1] * g + matrix[1][2] * b,
    matrix[2][0] * r + matrix[2][1] * g + matrix[2][2] * b,
  ];
}

/**
 * Simulate how a color looks under a CVD type.
 * @param {RGB} rgb - [r, g, b] bytes 0-255
 * @param {string} type - CVD type id (e.g. 'protanopia', 'normal')
 * @returns {RGB} - transformed [r, g, b] bytes 0-255
 */
export function simulate(rgb, type) {
  if (type === 'normal') return [...rgb];
  const matrix = MATRICES[type];
  if (!matrix) throw new Error(`Unknown CVD type: ${type}`);

  const linear = rgb.map(sRGBToLinear);
  const transformed = applyMatrix(linear, matrix);
  return transformed.map(linearToSRGB);
}

/**
 * Apply CVD simulation to a full ImageData object (in-place copy).
 * @param {ImageData} imageData
 * @param {string} type - CVD type id
 * @returns {ImageData} - new ImageData with transformed pixels
 */
export function simulateImageData(imageData, type) {
  const src = imageData.data;
  const out = new ImageData(imageData.width, imageData.height);
  const dst = out.data;

  if (type === 'normal') {
    dst.set(src);
    return out;
  }

  const matrix = MATRICES[type];
  if (!matrix) throw new Error(`Unknown CVD type: ${type}`);

  for (let i = 0; i < src.length; i += 4) {
    const r = src[i], g = src[i + 1], b = src[i + 2];
    const lr = sRGBToLinear(r), lg = sRGBToLinear(g), lb = sRGBToLinear(b);
    const [tr, tg, tb] = applyMatrix([lr, lg, lb], matrix);
    dst[i]     = linearToSRGB(tr);
    dst[i + 1] = linearToSRGB(tg);
    dst[i + 2] = linearToSRGB(tb);
    dst[i + 3] = src[i + 3]; // preserve alpha
  }

  return out;
}
