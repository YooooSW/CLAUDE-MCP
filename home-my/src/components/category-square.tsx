type Pattern = "solid" | "diag" | "horiz" | "dot";

const STYLES: Record<Pattern, React.CSSProperties> = {
  solid: { background: "var(--ink)" },
  diag: {
    background:
      "repeating-linear-gradient(45deg, var(--ink), var(--ink) 1.6px, transparent 1.6px, transparent 5px)",
  },
  horiz: {
    background:
      "repeating-linear-gradient(0deg, var(--ink), var(--ink) 1.6px, transparent 1.6px, transparent 5px)",
  },
  dot: { background: "transparent" },
};

export function CategorySquare({
  pattern,
  size = 30,
  className = "",
}: {
  pattern: Pattern;
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={`relative border-[1.6px] border-[var(--ink)] transition-colors group-hover:border-[var(--accent)] ${className}`}
      style={{ width: size, height: size, ...STYLES[pattern] }}
    >
      {pattern === "dot" && (
        <span
          className="absolute"
          style={{
            inset: 5,
            background: "var(--accent)",
          }}
        />
      )}
    </div>
  );
}

export const CATEGORY_PATTERNS: Record<string, Pattern> = {
  interior: "solid",
  basics: "diag",
  guides: "horiz",
  reviews: "dot",
};
