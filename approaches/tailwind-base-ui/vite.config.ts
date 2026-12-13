import tailwindcss from "@tailwindcss/vite";
import { makeConfig } from "./bench/vite.shared.mjs";

export default makeConfig({ plugins: [tailwindcss()] });
