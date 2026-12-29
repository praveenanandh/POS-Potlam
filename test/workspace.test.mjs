import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Script, runInNewContext } from "node:vm";

const root = new URL("../", import.meta.url);
const read = (file) => readFileSync(new URL(file, root), "utf8");
const html = read("index.html");

test("All scripts load from disk and parse together", () => {
  const scripts = Array.from(
    html.matchAll(/<script src="([^"]+)"/g),
    (m) => m[1],
  );
  assert.equal(scripts.at(-1), "js/app.js");
  const code = scripts.map((file) => read(file));
  for (const source of code) new Script(source);
  new Script(code.join("\n;\n"));
});

test("Bundled menu items reference valid categories and modifier groups", () => {
  const menu = runInNewContext(
    read("data/menu.js") +
      "\n;({cats,items,groups,descriptions,images,productIds})",
  );
  assert.ok(menu.items.length > 0);
  assert.equal(menu.items.length, menu.productIds.length);
  assert.equal(menu.items.length, menu.descriptions.length);
  assert.equal(menu.images.length, menu.cats.length);
  for (const [name, price, category, ...keys] of menu.items) {
    assert.ok(name && menu.cats[category]);
    assert.ok(Number.isInteger(price) && price >= 0);
    for (const key of keys) {
      const [title, min, max, options] = menu.groups[key];
      assert.ok(title && min >= 0 && min <= max && max <= options.length, name);
    }
  }
  for (const image of menu.images.filter(Boolean))
    assert.ok(readFileSync(new URL(image, root)).length);
});

test("All card symbols and fonts are present", () => {
  const brands = runInNewContext(read("data/card-logos.js") + "\n;brandImages");
  assert.equal(Object.keys(brands).length, 6);
  for (const path of Object.values(brands)) assert.match(read(path), /<svg/);
  const stylesheet = html.match(/rel="stylesheet" href="([^"]+)"/)[1];
  const fonts = Array.from(
    read(stylesheet).matchAll(/url\(["']?([^"')]+\.woff2)/g),
  );
  assert.equal(fonts.length, 2);
  for (const [, path] of fonts) {
    const bytes = readFileSync(new URL(path, new URL(stylesheet, root)));
    assert.equal(bytes.toString("ascii", 0, 4), "wOF2");
  }
});
