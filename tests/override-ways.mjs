// How a caller overrides one Button's background, per approach. `contrast` rows are not the approach's ordinary way.
// `files`, `setup` and `prop` may depend on the intent: a CSS-variable override names a different variable per intent.
import { SOLUTIONS } from "./solutions.mjs";

const put = (file, text) => ({ op: "put", file, text });
export const OVERRIDE_HEX = "#dc2626";
export const clsxOnlyCn = (file) => ({ op: "sub", file, from: "twMerge(clsx(inputs))", to: "clsx(inputs)" });
const VARIABLE = { primary: "fill", danger: "danger-surface" };
const VE_VARIABLE = { primary: "fill", danger: "dangerSurface" };
const CLASS_NAME = `className="bg-[${OVERRIDE_HEX}]"`;

const cssModule = (id, label, rule, extra = {}) => ({
  id, label, ...extra,
  styleImport: 'import styles from "./consumer-order.module.css";',
  files: (intent) => [put("src/consumer-order.module.css", `${rule(intent)}\n`)],
  prop: () => "className={styles.override}",
});
const vanillaExtract = (id, label, style, extra = {}) => ({
  id, label, ...extra,
  styleImport: 'import { override } from "./consumer-order.css";',
  files: (intent) => [put("src/consumer-order.css.ts", `import { style } from "@vanilla-extract/css";\nimport { vars } from "./tokens.css";\n\nexport const override = style(${style(intent)});\n`)],
  prop: () => "className={override}",
});

export const OVERRIDE_WAYS = {
  "tailwind-base-ui": [
    { id: "merge", label: "`className`(`tailwind-merge` あり)", prop: () => CLASS_NAME },
    {
      id: "clsx", label: "`className`(`clsx` のみ)", contrast: true, prop: () => CLASS_NAME,
      files: () => [clsxOnlyCn("src/cn.ts")],
    },
  ],
  shadcn: [{ id: "class-name", label: "`className`", prop: () => CLASS_NAME }],
  panda: [
    {
      id: "css-prop", label: "`css` プロパティ(`Button` に追加)",
      files: () => SOLUTIONS.override.panda.filter((op) => op.file === "src/button.tsx"),
      setup: () => `import { css } from "../styled-system/css";\n\nconst red = css.raw({ backgroundColor: "${OVERRIDE_HEX}" });\n`,
      prop: () => "css={red}",
    },
    {
      id: "class-name", label: "`className`", contrast: true,
      setup: () => `import { css } from "../styled-system/css";\n\nconst red = css({ backgroundColor: "${OVERRIDE_HEX}" });\n`,
      prop: () => "className={red}",
    },
  ],
  "vanilla-extract": [
    vanillaExtract("class", "`style()` のクラス 1 つ", () => `{ background: "${OVERRIDE_HEX}" }`),
    vanillaExtract("variable", "CSS 変数を上書き", (intent) => `{ vars: { [vars.color.${VE_VARIABLE[intent]}]: "${OVERRIDE_HEX}" } }`, { contrast: true }),
  ],
  stylex: [
    {
      id: "xstyle", label: "`xstyle`",
      setup: () => `import * as stylex from "@stylexjs/stylex";\n\nconst styles = stylex.create({ red: { backgroundColor: "${OVERRIDE_HEX}" } });\n`,
      prop: () => "xstyle={styles.red}",
    },
  ],
  "css-modules": [
    cssModule("class", "クラス 1 つ", () => `.override { background: ${OVERRIDE_HEX}; }`),
    cssModule("specificity", "詳細度を上げる(`button.override`)", () => `button.override { background: ${OVERRIDE_HEX}; }`, { contrast: true }),
    cssModule("variable", "CSS 変数を上書き", (intent) => `.override { --color-${VARIABLE[intent]}: ${OVERRIDE_HEX}; }`, { contrast: true }),
  ],
};
