/** Translations for the UI */
export const TRANSLATIONS = {
  en: {
    title: 'Colorblind Simulator',
    subtitle: 'Color vision deficiency simulation & WCAG contrast checker',
    langToggle: '日本語',
    themeToggle: 'Dark mode',
    imageSection: 'Image Simulation',
    dropZone: 'Drop an image here or click to upload',
    dropZoneActive: 'Release to load image',
    colorSection: 'Color Contrast Checker',
    color1Label: 'Foreground',
    color2Label: 'Background',
    contrastRatio: 'Contrast Ratio',
    normalText: 'Normal text',
    largeText: 'Large text',
    pass: 'Pass',
    fail: 'Fail',
    downloadBtn: 'Download',
    noImage: 'No image loaded',
    suggestionsTitle: 'Safe Color Pairs',
    suggestionsDesc: 'Colors distinguishable in most CVD types',
    wcagInfo: 'WCAG 2.1 – AA requires 4.5:1 (normal) / 3:1 (large); AAA requires 7:1 / 4.5:1',
    preview: 'Preview text',
  },
  ja: {
    title: '色覚シミュレータ',
    subtitle: '色覚多様性シミュレーション & WCAG コントラストチェッカー',
    langToggle: 'English',
    themeToggle: 'ダークモード',
    imageSection: '画像シミュレーション',
    dropZone: '画像をドロップ、またはクリックして選択',
    dropZoneActive: 'ここに画像をドロップ',
    colorSection: 'カラーコントラストチェッカー',
    color1Label: '前景色',
    color2Label: '背景色',
    contrastRatio: 'コントラスト比',
    normalText: '通常テキスト',
    largeText: '大きなテキスト',
    pass: '合格',
    fail: '不合格',
    downloadBtn: 'ダウンロード',
    noImage: '画像未選択',
    suggestionsTitle: '安全な配色ペア',
    suggestionsDesc: 'ほとんどの色覚タイプで区別できる色',
    wcagInfo: 'WCAG 2.1 – AA: 4.5:1（通常）/ 3:1（大）, AAA: 7:1 / 4.5:1',
    preview: 'テキストプレビュー',
  },
};

/**
 * Get translated string.
 * @param {string} lang - 'en' | 'ja'
 * @param {string} key
 * @returns {string}
 */
export function t(lang, key) {
  return TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key] ?? key;
}
