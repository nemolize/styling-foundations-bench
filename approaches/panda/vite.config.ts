import pandacss from "@pandacss/dev/postcss";
import { makeConfig } from "./bench/vite.shared.mjs";

export default makeConfig({ css: { postcss: { plugins: [pandacss()] } } });
