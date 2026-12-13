// Reference solutions: for each case and approach, the smallest idiomatic edit that makes the case pass.
// type: true marks an edit to a hand-written type declaration, or to a table whose keys are the type (variants.mjs asks whether the case still passes without those).
const sub = (file, from, to, { type = false } = {}) => ({ op: "sub", file, from, to, type });
const put = (file, text) => ({ op: "put", file, text });

const THEME_ATTR = `export type Scheme = "light" | "dark";

export function applyScheme(scheme: Scheme) {
  document.documentElement.dataset.theme = scheme;
}
`;
const THEME_CLASS = `export type Scheme = "light" | "dark";

export function applyScheme(scheme: Scheme) {
  document.documentElement.classList.toggle("dark", scheme === "dark");
}
`;
const DARK_VARS = (fill, hover, surface, ink) => ({ fill, hover, surface, ink });
const D = DARK_VARS("#60a5fa", "#93c5fd", "#0f172a", "#f1f5f9");

export const SOLUTIONS = {
  token: {
    "tailwind-base-ui": [sub("src/styles.css", "--color-fill: #1d4ed8;", "--color-fill: #d6336c;"), sub("src/styles.css", "--color-fill-hover: #1e40af;", "--color-fill-hover: #b02a59;")],
    "css-modules": [sub("src/tokens.css", "--color-fill: #1d4ed8;", "--color-fill: #d6336c;"), sub("src/tokens.css", "--color-fill-hover: #1e40af;", "--color-fill-hover: #b02a59;")],
    "vanilla-extract": [sub("src/tokens.css.ts", 'fill: "#1d4ed8"', 'fill: "#d6336c"'), sub("src/tokens.css.ts", 'fillHover: "#1e40af"', 'fillHover: "#b02a59"')],
    stylex: [sub("src/tokens.stylex.ts", 'fill: "#1d4ed8"', 'fill: "#d6336c"'), sub("src/tokens.stylex.ts", 'fillHover: "#1e40af"', 'fillHover: "#b02a59"')],
    panda: [sub("panda.config.ts", 'fill: { value: "#1d4ed8" }', 'fill: { value: "#d6336c" }'), sub("panda.config.ts", 'fillHover: { value: "#1e40af" }', 'fillHover: { value: "#b02a59" }')],
    shadcn: [sub("src/styles.css", "  --primary: oklch(0.205 0 0);\n  --primary-foreground: oklch(0.985 0 0);\n  --secondary: oklch(0.97 0 0);", "  --primary: #d6336c;\n  --primary-foreground: oklch(0.985 0 0);\n  --secondary: oklch(0.97 0 0);")],
  },
  dark: {
    "tailwind-base-ui": [
      sub("src/styles.css", "--radius-lg: 12px;\n}\n", `--radius-lg: 12px;\n}\n\n[data-theme="dark"] {\n  --color-fill: ${D.fill};\n  --color-fill-hover: ${D.hover};\n  --color-surface: ${D.surface};\n  --color-ink: ${D.ink};\n}\n`),
      put("src/theme.ts", THEME_ATTR),
    ],
    "css-modules": [
      sub("src/tokens.css", "  --radius-lg: 12px;\n}\n", `  --radius-lg: 12px;\n}\n\n[data-theme="dark"] {\n  --color-fill: ${D.fill};\n  --color-fill-hover: ${D.hover};\n  --color-surface: ${D.surface};\n  --color-ink: ${D.ink};\n}\n`),
      put("src/theme.ts", THEME_ATTR),
    ],
    "vanilla-extract": [
      sub("src/tokens.css.ts", 'export const vars = createGlobalTheme(":root", {', "const light = {"),
      sub("src/tokens.css.ts", '  radius: { md: "8px", lg: "12px" },\n});', `  radius: { md: "8px", lg: "12px" },\n};\n\nexport const vars = createGlobalTheme(":root", light);\n\ncreateGlobalTheme('[data-theme="dark"]', vars, {\n  color: { ...light.color, fill: "${D.fill}", fillHover: "${D.hover}", surface: "${D.surface}", ink: "${D.ink}" },\n  radius: light.radius,\n});`),
      put("src/theme.ts", THEME_ATTR),
    ],
    stylex: [
      put("src/theme.ts", `import * as stylex from "@stylexjs/stylex";
import { color } from "./tokens.stylex";

export type Scheme = "light" | "dark";

const dark = stylex.createTheme(color, { fill: "${D.fill}", fillHover: "${D.hover}", surface: "${D.surface}", ink: "${D.ink}" });
const darkClasses = (stylex.props(dark).className ?? "").split(" ").filter(Boolean);

export function applyScheme(scheme: Scheme) {
  for (const c of darkClasses) document.documentElement.classList.toggle(c, scheme === "dark");
}
`),
    ],
    panda: [
      sub("panda.config.ts", '          fill: { value: "#1d4ed8" },\n          fillHover: { value: "#1e40af" },\n', ""),
      sub("panda.config.ts", '          surface: { value: "#ffffff" },\n', ""),
      sub("panda.config.ts", '          ink: { value: "#0f172a" },\n', ""),
      sub("panda.config.ts", "        radii: {", `      },\n      semanticTokens: {\n        colors: {\n          fill: { value: { base: "#1d4ed8", _dark: "${D.fill}" } },\n          fillHover: { value: { base: "#1e40af", _dark: "${D.hover}" } },\n          surface: { value: { base: "#ffffff", _dark: "${D.surface}" } },\n          ink: { value: { base: "#0f172a", _dark: "${D.ink}" } },\n        },\n      },\n      tokens: {\n        radii: {`),
      put("src/theme.ts", THEME_CLASS),
    ],
    shadcn: [
      sub("src/styles.css", "  --primary: oklch(0.922 0 0);", `  --primary: ${D.fill};`),
      put("src/theme.ts", THEME_CLASS),
    ],
  },
  variant: {
    "tailwind-base-ui": [
      sub("src/button.tsx", 'export type ButtonIntent = "primary" | "secondary" | "danger";', 'export type ButtonIntent = "primary" | "secondary" | "warning" | "danger";', { type: true }),
      sub("src/button.tsx", '  danger: "bg-danger-surface', '  warning: "bg-[#f59e0b] border-transparent text-ink hover:bg-[#d97706]",\n  danger: "bg-danger-surface'),
    ],
    "css-modules": [
      sub("src/button.module.css", ".size-sm {", ".intent-warning { background: #f59e0b; color: #0f172a; }\n.intent-warning:hover { background: #d97706; }\n.size-sm {"),
      sub("src/button.tsx", '"primary" | "secondary" | "danger"', '"primary" | "secondary" | "warning" | "danger"', { type: true }),
    ],
    "vanilla-extract": [sub("src/button.css.ts", "      danger: {", '      warning: { background: "#f59e0b", color: "#0f172a", selectors: { "&:hover": { background: "#d97706" } } },\n      danger: {')],
    stylex: [
      sub("src/button.tsx", '  danger: { backgroundColor', '  warning: { backgroundColor: { default: "#f59e0b", ":hover": "#d97706" }, color: "#0f172a" },\n  danger: { backgroundColor'),
      sub("src/button.tsx", '"primary" | "secondary" | "danger"', '"primary" | "secondary" | "warning" | "danger"', { type: true }),
    ],
    panda: [sub("src/button.tsx", "      danger: {", '      warning: { backgroundColor: "#f59e0b", color: "#0f172a", _hover: { backgroundColor: "#d97706" } },\n      danger: {')],
    shadcn: [
      sub("src/components/ui/button.tsx", "        link:", '        warning: "bg-[#f59e0b] text-[#0f172a] hover:bg-[#d97706]",\n        link:'),
      sub("src/button.tsx", 'danger: "destructive" }', 'danger: "destructive", warning: "warning" }', { type: true }),
    ],
  },
  override: {
    "tailwind-base-ui": [sub("src/consumer-override.tsx", '<Button data-testid="override">', '<Button data-testid="override" className="bg-[#dc2626]">')],
    "css-modules": [
      put("src/consumer-override.module.css", "button.override { background: #dc2626; }\n"),
      sub("src/consumer-override.tsx", 'import { Button } from "./button";', 'import { Button } from "./button";\nimport styles from "./consumer-override.module.css";'),
      sub("src/consumer-override.tsx", '<Button data-testid="override">', '<Button data-testid="override" className={styles.override}>'),
    ],
    "vanilla-extract": [
      put("src/consumer-override.css.ts", 'import { style } from "@vanilla-extract/css";\nimport { vars } from "./tokens.css";\n\nexport const override = style({ vars: { [vars.color.fill]: "#dc2626" } });\n'),
      sub("src/consumer-override.tsx", 'import { Button } from "./button";', 'import { Button } from "./button";\nimport { override } from "./consumer-override.css";'),
      sub("src/consumer-override.tsx", '<Button data-testid="override">', '<Button data-testid="override" className={override}>'),
    ],
    stylex: [
      sub("src/consumer-override.tsx", 'import { Button } from "./button";', 'import * as stylex from "@stylexjs/stylex";\nimport { Button } from "./button";\n\nconst styles = stylex.create({ red: { backgroundColor: "#dc2626" } });'),
      sub("src/consumer-override.tsx", '<Button data-testid="override">', '<Button data-testid="override" xstyle={styles.red}>'),
    ],
    panda: [
      sub("src/button.tsx", 'import { cva, cx, type RecipeVariantProps } from "../styled-system/css";', 'import { css, cva, type RecipeVariantProps } from "../styled-system/css";\nimport type { SystemStyleObject } from "../styled-system/types";'),
      sub("src/button.tsx", '& { className?: string };', '& { css?: SystemStyleObject };'),
      sub("src/button.tsx", "{ size, intent, state, className, disabled, ...rest }", "{ size, intent, state, css: cssProp, disabled, ...rest }"),
      sub("src/button.tsx", "className={cx(button({ size, intent, state }), className)}", "className={css(button.raw({ size, intent, state }), cssProp)}"),
      sub("src/consumer-override.tsx", 'import { Button } from "./button";', 'import { css } from "../styled-system/css";\nimport { Button } from "./button";\n\nconst red = css.raw({ backgroundColor: "#dc2626" });'),
      sub("src/consumer-override.tsx", '<Button data-testid="override">', '<Button data-testid="override" css={red}>'),
    ],
    shadcn: [sub("src/consumer-override.tsx", '<Button data-testid="override">', '<Button data-testid="override" className="bg-[#dc2626]">')],
  },
  nested: {
    "tailwind-base-ui": [
      sub("src/dialog.tsx", "export function DialogContent({ className, children, ...rest }: ComponentProps<typeof BaseDialog.Popup>) {", "export function DialogContent({ className, backdropClassName, children, ...rest }: ComponentProps<typeof BaseDialog.Popup> & { backdropClassName?: string }) {"),
      sub("src/dialog.tsx", 'className="fixed inset-0 bg-black/40 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />', 'className={cn("fixed inset-0 bg-black/40 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0", backdropClassName)} />'),
      sub("src/consumer-nested.tsx", "<DialogContent>", '<DialogContent backdropClassName="bg-[#008000]">'),
    ],
    "css-modules": [
      sub("src/dialog.tsx", "export function DialogContent({ className, children, ...rest }: ComponentProps<typeof BaseDialog.Popup>) {", "export function DialogContent({ className, backdropClassName, children, ...rest }: ComponentProps<typeof BaseDialog.Popup> & { backdropClassName?: string }) {"),
      sub("src/dialog.tsx", "className={styles.backdrop} />", "className={cx(styles.backdrop, backdropClassName)} />"),
      put("src/consumer-nested.module.css", ".green.green { background: #008000; }\n"),
      sub("src/consumer-nested.tsx", 'import { Dialog,', 'import styles from "./consumer-nested.module.css";\nimport { Dialog,'),
      sub("src/consumer-nested.tsx", "<DialogContent>", "<DialogContent backdropClassName={styles.green}>"),
    ],
    "vanilla-extract": [
      sub("src/dialog.tsx", "export function DialogContent({ className, children, ...rest }: ComponentProps<typeof BaseDialog.Popup>) {", "export function DialogContent({ className, backdropClassName, children, ...rest }: ComponentProps<typeof BaseDialog.Popup> & { backdropClassName?: string }) {"),
      sub("src/dialog.tsx", "className={styles.backdrop} />", "className={cx(styles.backdrop, backdropClassName)} />"),
      put("src/consumer-nested.css.ts", 'import { style } from "@vanilla-extract/css";\n\nexport const green = style({ selectors: { "&&": { background: "#008000" } } });\n'),
      sub("src/consumer-nested.tsx", 'import { Dialog,', 'import { green } from "./consumer-nested.css";\nimport { Dialog,'),
      sub("src/consumer-nested.tsx", "<DialogContent>", "<DialogContent backdropClassName={green}>"),
    ],
    stylex: [
      sub("src/dialog.tsx", "export function DialogContent({ children, ...rest }: Omit<ComponentProps<typeof BaseDialog.Popup>, \"className\" | \"style\">) {", "export function DialogContent({ children, backdropXstyle, ...rest }: Omit<ComponentProps<typeof BaseDialog.Popup>, \"className\" | \"style\"> & { backdropXstyle?: stylex.StyleXStyles }) {"),
      sub("src/dialog.tsx", "stylex.props(styles.backdrop, s.transitionStatus !== undefined && styles.hidden).className", "stylex.props(styles.backdrop, s.transitionStatus !== undefined && styles.hidden, backdropXstyle).className"),
      sub("src/consumer-nested.tsx", 'import { Dialog,', 'import * as stylex from "@stylexjs/stylex";\nimport { Dialog,'),
      sub("src/consumer-nested.tsx", "export function NestedDemo", 'const styles = stylex.create({ green: { backgroundColor: "#008000" } });\n\nexport function NestedDemo'),
      sub("src/consumer-nested.tsx", "<DialogContent>", "<DialogContent backdropXstyle={styles.green}>"),
    ],
    panda: [
      sub("src/dialog.tsx", 'import { css, cx } from "../styled-system/css";', 'import { css, cx } from "../styled-system/css";\nimport type { SystemStyleObject } from "../styled-system/types";'),
      sub("src/dialog.tsx", 'const backdrop = css({ position: "fixed", inset: "0", backgroundColor: "rgb(0 0 0 / 0.4)", transition: "opacity 150ms", "&[data-starting-style], &[data-ending-style]": { opacity: 0 } });', 'const backdrop: SystemStyleObject = { position: "fixed", inset: "0", backgroundColor: "rgb(0 0 0 / 0.4)", transition: "opacity 150ms", "&[data-starting-style], &[data-ending-style]": { opacity: 0 } };'),
      sub("src/dialog.tsx", "export function DialogContent({ className, children, ...rest }: ComponentProps<typeof BaseDialog.Popup>) {", "export function DialogContent({ className, backdropCss, children, ...rest }: ComponentProps<typeof BaseDialog.Popup> & { backdropCss?: SystemStyleObject }) {"),
      sub("src/dialog.tsx", "className={backdrop} />", "className={css(backdrop, backdropCss)} />"),
      sub("src/consumer-nested.tsx", 'import { Dialog,', 'import { css } from "../styled-system/css";\nimport { Dialog,'),
      sub("src/consumer-nested.tsx", "<DialogContent>", '<DialogContent backdropCss={css.raw({ backgroundColor: "#008000" })}>'),
    ],
    shadcn: [
      sub("src/components/ui/dialog.tsx", "  showCloseButton = true,\n", "  showCloseButton = true,\n  overlayClassName,\n"),
      sub("src/components/ui/dialog.tsx", "typeof DialogPrimitive.Content> & {\n  showCloseButton?: boolean\n}", "typeof DialogPrimitive.Content> & {\n  showCloseButton?: boolean\n  overlayClassName?: string\n}"),
      sub("src/components/ui/dialog.tsx", "<DialogOverlay />", "<DialogOverlay className={overlayClassName} />"),
      sub("src/consumer-nested.tsx", "<DialogContent>", '<DialogContent overlayClassName="bg-[#008000]">'),
    ],
  },
};

const TONES = `export type BadgeTone = "neutral" | "success" | "danger";\n`;
const SPAN_PROPS = `Omit<ComponentProps<"span">, "className" | "style"> & { tone?: BadgeTone }`;
const exportBadge = sub("src/index.ts", 'export * from "./button";', 'export * from "./badge";\nexport * from "./button";');

SOLUTIONS.badge = {
  "tailwind-base-ui": [
    put("src/badge.tsx", `import type { ComponentProps } from "react";
import { cn } from "./cn";

${TONES}
const TONE: Record<BadgeTone, string> = { neutral: "bg-[#e2e8f0]", success: "bg-[#dcfce7]", danger: "bg-[#fee2e2]" };

export function Badge({ tone = "neutral", ...rest }: ${SPAN_PROPS}) {
  return <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-sm text-ink", TONE[tone])} {...rest} />;
}
`),
    exportBadge,
  ],
  shadcn: [
    put("src/badge.tsx", `import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

${TONES}
const TONE: Record<BadgeTone, string> = { neutral: "bg-[#e2e8f0]", success: "bg-[#dcfce7]", danger: "bg-[#fee2e2]" };

export function Badge({ tone = "neutral", ...rest }: ${SPAN_PROPS}) {
  return <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-sm text-[#0f172a]", TONE[tone])} {...rest} />;
}
`),
    exportBadge,
  ],
  "css-modules": [
    put("src/badge.module.css", ".badge { display: inline-block; border-radius: 9999px; padding: 2px 10px; font-size: 14px; color: #0f172a; }\n.neutral { background: #e2e8f0; }\n.success { background: #dcfce7; }\n.danger { background: #fee2e2; }\n"),
    put("src/badge.tsx", `import type { ComponentProps } from "react";
import { cx } from "./cx";
import styles from "./badge.module.css";

${TONES}
export function Badge({ tone = "neutral", ...rest }: ${SPAN_PROPS}) {
  return <span className={cx(styles.badge, styles[tone])} {...rest} />;
}
`),
    exportBadge,
  ],
  "vanilla-extract": [
    put("src/badge.css.ts", `import { recipe, type RecipeVariants } from "@vanilla-extract/recipes";

export const badge = recipe({
  base: { display: "inline-block", borderRadius: 9999, padding: "2px 10px", fontSize: 14, color: "#0f172a" },
  variants: { tone: { neutral: { background: "#e2e8f0" }, success: { background: "#dcfce7" }, danger: { background: "#fee2e2" } } },
  defaultVariants: { tone: "neutral" },
});

export type BadgeVariants = NonNullable<RecipeVariants<typeof badge>>;
`),
    put("src/badge.tsx", `import type { ComponentProps } from "react";
import { badge, type BadgeVariants } from "./badge.css";

export function Badge({ tone, ...rest }: Omit<ComponentProps<"span">, "className" | "style"> & BadgeVariants) {
  return <span className={badge({ tone })} {...rest} />;
}
`),
    exportBadge,
  ],
  stylex: [
    put("src/badge.tsx", `import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";

${TONES}
const styles = stylex.create({
  base: { display: "inline-block", borderRadius: 9999, padding: "2px 10px", fontSize: 14, color: "#0f172a" },
  neutral: { backgroundColor: "#e2e8f0" },
  success: { backgroundColor: "#dcfce7" },
  danger: { backgroundColor: "#fee2e2" },
});

export function Badge({ tone = "neutral", ...rest }: ${SPAN_PROPS}) {
  return <span {...stylex.props(styles.base, styles[tone])} {...rest} />;
}
`),
    exportBadge,
  ],
  panda: [
    put("src/badge.tsx", `import type { ComponentProps } from "react";
import { cva, type RecipeVariantProps } from "../styled-system/css";

const badge = cva({
  base: { display: "inline-block", borderRadius: "9999px", padding: "2px 10px", fontSize: "14px", color: "#0f172a" },
  variants: { tone: { neutral: { backgroundColor: "#e2e8f0" }, success: { backgroundColor: "#dcfce7" }, danger: { backgroundColor: "#fee2e2" } } },
  defaultVariants: { tone: "neutral" },
});

export function Badge({ tone, ...rest }: Omit<ComponentProps<"span">, "className" | "style"> & NonNullable<RecipeVariantProps<typeof badge>>) {
  return <span className={badge({ tone })} {...rest} />;
}
`),
    exportBadge,
  ],
};
