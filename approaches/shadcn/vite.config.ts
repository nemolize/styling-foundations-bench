import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { makeConfig } from "./bench/vite.shared.mjs";

const config = makeConfig({ plugins: [tailwindcss()] });
config.resolve.alias["@"] = path.join(process.cwd(), "src");
export default config;
