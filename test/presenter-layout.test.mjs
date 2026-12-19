import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(rootDir, "assets", "dsh-whale-moe.js"), "utf8");

function extractFunction(name, nextName) {
  const start = source.indexOf(`function ${name}(`);
  const end = source.indexOf(`\n  function ${nextName}(`, start);
  assert.ok(start >= 0 && end > start, `could not extract ${name}`);
  return source.slice(start, end).trim();
}

test("isVisible rejects fully off-screen drawers but keeps partial intersections", () => {
  const fn = extractFunction("visibleBoxOf", "firstVisible");
  const isVisible = new Function("root", `return (() => { ${fn}; return isVisible; })();`)({ innerWidth: 1000, innerHeight: 800 });
  const style = (display) => ({ display, visibility: "visible", opacity: "1" });
  const node = (rect, display = "block") => ({
    getBoundingClientRect: () => rect,
    ownerDocument: { defaultView: { getComputedStyle: () => style(display) } }
  });

  assert.equal(isVisible(node({ left: 1001, right: 1101, top: 20, bottom: 120, width: 100, height: 100 })), false);
  assert.equal(isVisible(node({ left: 950, right: 1050, top: 20, bottom: 120, width: 100, height: 100 })), true);
});

test("isVisible resolves DSH 0.3.0 display:contents slot wrappers by their children", () => {
  const fn = extractFunction("visibleBoxOf", "firstVisible");
  const isVisible = new Function("root", `return (() => { ${fn}; return isVisible; })();`)({ innerWidth: 1000, innerHeight: 800 });
  const style = (display) => ({ display, visibility: "visible", opacity: "1" });
  const zero = { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
  const child = (rect) => ({ getBoundingClientRect: () => rect, ownerDocument: { defaultView: { getComputedStyle: () => style("block") } } });
  const contents = (children) => ({
    getBoundingClientRect: () => zero,
    ownerDocument: { defaultView: { getComputedStyle: () => style("contents") } },
    children
  });

  assert.equal(isVisible(contents([child({ left: 10, right: 200, top: 10, bottom: 50, width: 190, height: 40 })])), true,
    "0×0 的 display:contents 挂载点应看其有盒子的子元素");
  assert.equal(isVisible(contents([child({ left: 1001, right: 1101, top: 20, bottom: 120, width: 100, height: 100 })])), false,
    "内容完全在视口外时仍不可见");
  assert.equal(isVisible(contents([])), false, "空的 display:contents 挂载点不可见");
});

test("settings and dialog contexts use a visible 120px corner mascot", () => {
  const fn = extractFunction("resolveLayout", "clamp");
  const resolveLayout = new Function("root", "statePose", "ASSET_ROOT", `return (${fn});`)(
    { innerWidth: 1000, innerHeight: 800 },
    () => "idle-cute",
    "/assets/"
  );

  assert.deepEqual(resolveLayout("settings", { state: "idle" }), {
    hidden: false,
    kind: "mini",
    w: 120,
    h: 120,
    src: "/assets/dsh-whale-state-idle-cute.webp",
    x: 864,
    y: 664
  });
});
