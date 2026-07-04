// A minimal JSX -> h() transpiler, in ~70 lines.
//
//   <div id="foo">Hi {name}</div>
//   becomes
//   h("div", {id: "foo"}, "Hi ", name)
//
// This is a recursive-descent parser: parseElement() reads one tag,
// calling itself again for every nested tag it finds inside. No
// regex tricks, no full JS parser -- just three small functions.

export function transpile(jsx) {
  const [code] = parseElement(jsx, 0);
  return code;
}

function parseElement(src, i) {
  i++; // skip '<'
  const tag = readWhile(src, i, /[A-Za-z0-9]/);
  i = tag.end;

  const [attrs, afterAttrs, selfClosing] = parseAttributes(src, i);
  i = afterAttrs;

  const tagArg = /^[A-Z]/.test(tag.text) ? tag.text : JSON.stringify(tag.text);

  if (selfClosing) {
    return [`h(${tagArg}, ${attrs})`, i];
  }

  const [children, afterChildren] = parseChildren(src, i);
  return [`h(${tagArg}, ${attrs}${children ? ", " + children : ""})`, afterChildren];
}

function parseAttributes(src, i) {
  const attrs = [];
  while (src[i] !== ">" && !(src[i] === "/" && src[i + 1] === ">")) {
    if (/\s/.test(src[i])) { i++; continue; }

    const name = readWhile(src, i, /[A-Za-z0-9-]/);
    i = name.end;

    if (src[i] === "=") {
      i++;
      if (src[i] === "{") {
        const expr = readBraces(src, i);
        attrs.push(`${name.text}: ${expr.text}`);
        i = expr.end;
      } else {
        const quote = src[i];
        const value = readWhile(src, i + 1, c => c !== quote);
        attrs.push(`${name.text}: ${JSON.stringify(value.text)}`);
        i = value.end + 1;
      }
    } else {
      attrs.push(`${name.text}: true`); // boolean attribute, e.g. <input disabled>
    }
  }

  const selfClosing = src[i] === "/";
  return [attrs.length ? `{${attrs.join(", ")}}` : "null", selfClosing ? i + 2 : i + 1, selfClosing];
}

function parseChildren(src, i) {
  const children = [];
  let text = "";

  const flush = () => {
    if (text.trim()) children.push(JSON.stringify(text));
    text = "";
  };

  while (!(src[i] === "<" && src[i + 1] === "/")) {
    if (src[i] === "<") {
      flush();
      const [code, next] = parseElement(src, i);
      children.push(code);
      i = next;
    } else if (src[i] === "{") {
      flush();
      const expr = readBraces(src, i);
      children.push(expr.text);
      i = expr.end;
    } else {
      text += src[i];
      i++;
    }
  }
  flush();

  i += 2; // skip '</'
  while (src[i] !== ">") i++; // skip closing tag name
  return [children.join(", "), i + 1];
}

// ---- tiny string-scanning helpers ----

function readWhile(src, i, test) {
  const matches = typeof test === "function" ? test : (c) => test.test(c);
  let text = "";
  while (i < src.length && matches(src[i])) { text += src[i]; i++; }
  return { text, end: i };
}

function readBraces(src, i) {
  // src[i] === '{'
  let depth = 0, start = i + 1;
  do {
    if (src[i] === "{") depth++;
    if (src[i] === "}") depth--;
    i++;
  } while (depth > 0);
  return { text: src.slice(start, i - 1), end: i };
}
