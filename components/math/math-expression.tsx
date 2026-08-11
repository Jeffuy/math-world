import katex from "katex";

export function MathExpression({ expression, label }: { expression: string; label: string }) {
  const markup = katex.renderToString(expression, {
    throwOnError: false,
    output: "html",
  });

  return <span aria-label={label} dangerouslySetInnerHTML={{ __html: markup }} />;
}
