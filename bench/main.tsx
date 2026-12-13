import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import Fixture from "@fixture";
import { Mount } from "./mount";

const params = new URLSearchParams(location.search);
const el = document.getElementById("root")!;
const root = createRoot(el);

if (params.get("view") === "mount") {
  const kind = params.get("c") as "button" | "dialog" | "select" | "tabs";
  const n = Number(params.get("n") ?? 1000);
  const t0 = performance.now();
  flushSync(() => root.render(<Mount kind={kind} n={n} />));
  const t1 = performance.now();
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const t2 = performance.now();
      (window as unknown as { __mount: unknown }).__mount = { renderMs: t1 - t0, paintMs: t2 - t0, nodes: document.querySelectorAll("*").length };
    }),
  );
} else {
  root.render(<Fixture />);
}
