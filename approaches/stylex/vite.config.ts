import stylex from "@stylexjs/unplugin";
import { makeConfig } from "./bench/vite.shared.mjs";

export default makeConfig({ plugins: [stylex.vite()] });
