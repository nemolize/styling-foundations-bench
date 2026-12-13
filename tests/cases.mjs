// `assert(page)` returns [] when the case passes, otherwise the reasons it failed.

export const rgbOf = (page, selector) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const c = document.createElement("canvas").getContext("2d");
    c.fillStyle = "#000";
    c.fillStyle = getComputedStyle(el).backgroundColor; // normalises oklch/oklab/color-mix output to sRGB
    c.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data;
    return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(2)})`;
  }, selector);

const expectRgb = async (page, selector, want, label) => {
  const got = await rgbOf(page, selector);
  return got === want ? [] : [`${label}: ${selector} background is ${got}, expected ${want}`];
};

export const CASES = {
  token: {
    fixture: "token.tsx",
    typecheck: false,
    assert: (page) => expectRgb(page, '[data-testid="btn"]', "rgb(214, 51, 108)", "primary token"),
  },
  override: {
    fixture: "override.tsx",
    typecheck: false,
    async assert(page) {
      const reference = await rgbOf(page, '[data-testid="reference"]');
      const plain = await rgbOf(page, '[data-testid="plain"]');
      return [
        ...(await expectRgb(page, '[data-testid="override"]', "rgb(220, 38, 38)", "overridden instance")),
        ...(plain === reference ? [] : [`untouched instance changed: ${plain} instead of ${reference}`]),
      ];
    },
  },
  dark: {
    fixture: "dark.tsx",
    typecheck: false,
    async assert(page) {
      await page.evaluate(() => window.__applyScheme("dark"));
      await page.waitForTimeout(600); // longer than any colour transition
      return expectRgb(page, '[data-testid="btn"]', "rgb(96, 165, 250)", "dark primary");
    },
  },
  variant: {
    fixture: "variant.tsx",
    typecheck: true,
    assert: (page) => expectRgb(page, '[data-testid="btn"]', "rgb(245, 158, 11)", "warning intent"),
  },
  nested: {
    fixture: "nested.tsx",
    typecheck: false,
    async assert(page) {
      await page.click('[data-testid="nested-open"]');
      await page.waitForSelector('[data-testid="dialog-backdrop"]');
      await page.waitForTimeout(300);
      return expectRgb(page, '[data-testid="dialog-backdrop"]', "rgb(0, 128, 0)", "dialog backdrop");
    },
  },
  badge: {
    fixture: "badge.tsx",
    typecheck: true,
    async assert(page) {
      return [
        ...(await expectRgb(page, '[data-testid="neutral"]', "rgb(226, 232, 240)", "neutral badge")),
        ...(await expectRgb(page, '[data-testid="success"]', "rgb(220, 252, 231)", "success badge")),
        ...(await expectRgb(page, '[data-testid="danger"]', "rgb(254, 226, 226)", "danger badge")),
      ];
    },
  },
};

export const FLEXIBILITY_CASES = ["token", "override", "dark", "variant", "nested"];
export const AI_TASKS = {
  variant: "In the Button component, add a new `intent` value named `warning`: background #f59e0b, text colour #0f172a, hover background #d97706. `intent=\"warning\"` must be accepted by the type checker and any other unknown intent must still be rejected.",
  badge: "Add a new `Badge` component to the package and export it from `src/index.ts`. It renders a `span` that forwards other props (including `data-testid`), is a pill (fully rounded), uses 14px text and 2px 10px padding, and has a `tone` prop that is `neutral` (default), `success` or `danger`: background #e2e8f0, #dcfce7 and #fee2e2, text colour #0f172a for all three. `tone` must be type-checked (an unknown tone is a type error). Style it the way the existing components are styled.",
  token: "Change the primary colour of the design system: the fill used by the primary Button must become #d6336c (hover #b02a59). Change the design token, not the component.",
};
