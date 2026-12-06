import { readFileSync } from "node:fs";
import { defineConfig } from "vitest/config";

// Wrangler bundles .svg and .html as text modules; do the same in tests.
const tekstmoduler = {
  name: "tekstmoduler",
  enforce: "pre" as const,
  load(id: string) {
    if (/\.(svg|html)$/.test(id)) {
      return `export default ${JSON.stringify(readFileSync(id, "utf-8"))};`;
    }
  },
};

export default defineConfig({
  plugins: [tekstmoduler],
});
