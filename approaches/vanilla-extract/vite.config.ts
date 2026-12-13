import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";
import { makeConfig } from "./bench/vite.shared.mjs";

export default makeConfig({ plugins: [vanillaExtractPlugin()] });
