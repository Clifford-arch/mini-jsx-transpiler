// The runtime side of JSX: h() just builds a plain object tree.
export function h(tag, attrs, ...children) {
  return { tag, attrs, children };
}
