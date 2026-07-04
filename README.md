# mini-jsx

A tiny tool that turns JSX into regular JavaScript.

JSX looks like HTML, but it is actually JavaScript:

```jsx
<div id="foo">
  <p>Hello, {name}!</p>
  <button disabled>Click me</button>
</div>
```

This project turns that into:

```js
h("div", {id: "foo"}, h("p", null, "Hello, ", name, "!"), h("button", {disabled: true}, "Click me"))
```

That means:

“Create a `div`, give it an `id`, put a `p` tag inside it, and add a button.”

## Run it

```bash
node demo.js
```

## What this project does

This project reads JSX and rewrites it into `h(...)` function calls.

Think of JSX like a LEGO model.

```jsx
<div>
  <span>Hello</span>
</div>
```

The parser takes the LEGO pieces apart and describes them like this:

```js
h("div", null, h("span", null, "Hello"))
```

So instead of storing the UI as HTML-looking code, we store it as JavaScript objects.

## How it works

The main file is `transpile.js`.

It works like a careful reader going through the JSX from left to right.

When it sees this:

```jsx
<div id="foo">
```

it asks:

“What tag is this?”
Answer: `div`

“What attributes does it have?”
Answer: `id="foo"`

“What is inside it?”
Answer: a paragraph and a button.

Then it turns everything into one `h(...)` call.

There are three main parts:

### `parseElement`

Reads one JSX element.

Example:

```jsx
<button disabled>Click me</button>
```

Turns into:

```js
h("button", {disabled: true}, "Click me")
```

### `parseAttributes`

Reads attributes like:

```jsx
id="foo"
disabled
class={someClass}
```

It understands normal attributes, boolean attributes, and JavaScript expressions.

### `parseChildren`

Reads whatever is inside a tag.

That can be:

```jsx
Hello
{name}
<span>Nested tag</span>
```

So it handles text, JavaScript expressions, and elements inside other elements.

## What is `h()`?

The `h()` function lives in `h.js`.

It does not create real HTML on the page.

Instead, it creates a plain JavaScript object that describes the UI.

Example:

```js
h("p", null, "Hello")
```

could become something like:

```js
{
  tag: "p",
  attrs: null,
  children: ["Hello"]
}
```

This is called a virtual DOM.

React and Preact do something similar, but they also turn it into real webpage elements. This project stops before that step, because the goal is to understand the transform.

## How the demo runs

The transpiler only creates JavaScript code as a string.

It does not run the code by itself.

Example:

```js
transpile("<p>Hello</p>")
```

returns something like:

```js
'h("p", null, "Hello")'
```

In real tools like Babel, Vite, or esbuild, that generated code would be saved into a JavaScript file and run later.

But this project is small and has no build step.

So `demo.js` uses:

```js
new Function(...)
```

to run the generated code immediately.

That is basically like `eval`.

It is fine for a demo, but real tools usually do not run generated code directly. They generate files and let Node or the browser run them normally.

## What this project supports

This small transpiler supports:

* tags
* attributes
* text
* JavaScript expressions inside `{}`
* nested elements
* Bboolean attributes like `disabled`

## What it does not support

To keep the code simple, it skips advanced JSX features like:


* fragments: `<>...</>`
* spread props: `{...props}`
* JSX mixed inside a full JavaScript file
* all the edge cases Babel handles

That is on purpose.

The goal is to show the magic trick behind JSX:

JSX is just syntax that gets turned into function calls.
