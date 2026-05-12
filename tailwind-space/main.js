/**
 * Default Tailwind-style spacing unit on :root (matches the guide text).
 * @type {number}
 */
const DEFAULT_SPACING_REM = 0.25;

/**
 * Slider lower bound for --spacing in rem units (2px when root font size is 16px).
 * @type {number}
 */
const SPACING_SLIDER_MIN_REM = 0.125;

/**
 * Slider upper bound for --spacing in rem units (8px when root font size is 16px).
 * @type {number}
 */
const SPACING_SLIDER_MAX_REM = 0.5;

/**
 * Slider step for --spacing adjustments in rem units.
 * @type {number}
 */
const SPACING_SLIDER_STEP_REM = 0.025;

/**
 * Tailwind scale multiplier used in the live readout (e.g. mt-4 → × 4).
 * @type {number}
 */
const MARGIN_SCALE_MULTIPLIER_FOR_READOUT = 4;

/**
 * Returns the root element font size in pixels so rem math matches the browser.
 *
 * Why it exists: lets us show "mt-4 equals how many px?" consistently with user zoom settings.
 *
 * @example
 * const rootFontPx = getRootFontSizePx();
 * @returns {number}
 */
function getRootFontSizePx() {
  const rootFontSizeCss = getComputedStyle(document.documentElement).fontSize;
  const rootFontPx = Number.parseFloat(rootFontSizeCss);
  return Number.isFinite(rootFontPx) ? rootFontPx : 16;
}

/**
 * Converts a rem spacing unit to pixels using the current root font size.
 *
 * @example
 * remToPx(0.25);
 * @param {number} remValue - Spacing in rem units.
 * @returns {number}
 */
function remToPx(remValue) {
  return remValue * getRootFontSizePx();
}

/**
 * Updates the live readout labels after --spacing changes.
 *
 * @example
 * updateSpacingReadout(readoutMarginPx, readoutSpacingPx, spacingRem);
 * @param {HTMLElement} marginPxElement - Shows computed px for mt-4-style spacing.
 * @param {HTMLElement} spacingPxElement - Shows px equivalent of one spacing unit.
 * @param {number} spacingRem - Current --spacing value in rem.
 * @returns {void}
 */
function updateSpacingReadout(marginPxElement, spacingPxElement, spacingRem) {
  const spacingPx = remToPx(spacingRem);
  const marginPx = spacingPx * MARGIN_SCALE_MULTIPLIER_FOR_READOUT;

  spacingPxElement.textContent = `${Math.round(spacingPx)}px`;
  marginPxElement.textContent = `${Math.round(marginPx)}px`;
}

/**
 * Applies --spacing on :root and refreshes the companion labels.
 *
 * @example
 * applySpacingRem(0.25, marginEl, spacingEl);
 * @param {number} spacingRem - Desired --spacing in rem.
 * @param {HTMLElement} marginPxElement - Label for scaled margin px.
 * @param {HTMLElement} spacingPxElement - Label for unit px.
 * @returns {void}
 */
function applySpacingRem(spacingRem, marginPxElement, spacingPxElement) {
  document.documentElement.style.setProperty('--spacing', `${spacingRem}rem`);
  updateSpacingReadout(marginPxElement, spacingPxElement, spacingRem);
}

/**
 * Builds the interactive spacing preview block and wires the slider.
 *
 * Why it exists: makes section 0 tangible without rewriting the whole static guide.
 *
 * @example
 * mountSpacingPreviewWidget(firstSectionCard);
 * @param {HTMLElement} sectionCardElement - First guide card to attach the widget under.
 * @returns {void}
 */
function mountSpacingPreviewWidget(sectionCardElement) {
  const wrapper = document.createElement('div');
  wrapper.className =
    'mt-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm';

  wrapper.innerHTML = `
    <p class="mb-2 text-sm font-semibold text-slate-800">
      🎛️ ライブ試算: <code class="rounded bg-slate-100 px-1 py-0.5 text-xs">--spacing</code>
      を動かして <code class="rounded bg-slate-100 px-1 py-0.5 text-xs">mt-4</code> 相当のピクセルを確認
    </p>
    <div class="slider-container">
      <label class="text-xs font-semibold text-slate-600" for="spacing-slider">
        --spacing
      </label>
      <input
        id="spacing-slider"
        type="range"
        min="${SPACING_SLIDER_MIN_REM}"
        max="${SPACING_SLIDER_MAX_REM}"
        step="${SPACING_SLIDER_STEP_REM}"
        value="${DEFAULT_SPACING_REM}"
        aria-valuemin="${SPACING_SLIDER_MIN_REM}"
        aria-valuemax="${SPACING_SLIDER_MAX_REM}"
        aria-valuenow="${DEFAULT_SPACING_REM}"
      />
      <span class="text-xs font-mono text-slate-700" id="spacing-rem-label"></span>
    </div>
    <div class="mt-2 grid gap-2 text-xs text-slate-700 sm:grid-cols-2">
      <div class="rounded-md bg-slate-50 p-3">
        1単位 ≒ <strong id="spacing-px-label"></strong>
      </div>
      <div class="rounded-md bg-slate-50 p-3">
        <code class="font-mono text-blue-700">mt-4</code> 相当 ≒
        <strong id="margin-mt4-px-label"></strong>
      </div>
    </div>
    <p class="mt-2 text-[11px] leading-relaxed text-slate-500">
      CDN のユーティリティ自体は固定出力ですが、このページの説明で使っている
      <code class="rounded bg-slate-100 px-1 py-0.5">calc(var(--spacing) × n)</code>
      のイメージとピクセル換算を同期できます。
    </p>
  `;

  sectionCardElement.appendChild(wrapper);

  const sliderElement = wrapper.querySelector('#spacing-slider');
  const spacingRemLabelElement = wrapper.querySelector('#spacing-rem-label');
  const spacingPxLabelElement = wrapper.querySelector('#spacing-px-label');
  const marginMt4PxLabelElement = wrapper.querySelector('#margin-mt4-px-label');

  if (
    !(sliderElement instanceof HTMLInputElement) ||
    !spacingRemLabelElement ||
    !spacingPxLabelElement ||
    !marginMt4PxLabelElement
  ) {
    return;
  }

  const syncLabels = () => {
    const spacingRem = Number.parseFloat(sliderElement.value);
    const safeSpacingRem = Number.isFinite(spacingRem) ? spacingRem : DEFAULT_SPACING_REM;

    spacingRemLabelElement.textContent = `${safeSpacingRem.toFixed(3)}rem`;
    sliderElement.setAttribute('aria-valuenow', String(safeSpacingRem));

    applySpacingRem(safeSpacingRem, marginMt4PxLabelElement, spacingPxLabelElement);
  };

  sliderElement.addEventListener('input', syncLabels);
  syncLabels();
}

/**
 * Bootstraps page enhancements once the DOM is ready.
 *
 * When it runs: after HTML parsing finishes (<code>defer</code> script).
 *
 * @example
 * // Loaded automatically via script tag.
 * @returns {void}
 */
function initializeTailwindSpaceGuide() {
  const firstSectionCardElement = document.querySelector('.section-card');
  if (!firstSectionCardElement) {
    return;
  }

  mountSpacingPreviewWidget(firstSectionCardElement);
}

document.addEventListener('DOMContentLoaded', initializeTailwindSpaceGuide);
