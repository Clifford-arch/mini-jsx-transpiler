import { transpile } from "./transpile.js";
import { h } from "./h.js";

const input = `<div id="foo">
  <p>Hello, {name}!</p>
  <button disabled>Click me</button>
</div>`;

console.log("--- Input JSX ---\n");
console.log(input);

const output = transpile(input);
console.log("\n--- Output (h() calls) ---\n");
console.log(output);

console.log("\n--- Actually running it ---\n");
const name = "World";
// Turning generated code (a string) back into a callable function.
// Real toolchains (Babel, esbuild, Vite) never do this at runtime --
// they write the generated code to a .js file *at build time*, and
// the browser/Node just imports that file normally. `new Function`
// here is only to make this demo self-contained in one file.
const run = new Function("h", "name", `return ${output}`);
const tree = run(h, name);
console.log(JSON.stringify(tree, null, 2));