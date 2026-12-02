type SplitHeadlineProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
};

/**
 * Page headline whose words rise in one after another. Pure CSS: the words are
 * in the HTML from the first byte and start animating on first paint, so the
 * headline never waits for JavaScript (it used to, which delayed every page's
 * main content by ~2 s on phones). Reduced motion shows it still.
 */
export function SplitHeadline({ children, className = "", delay = 0 }: SplitHeadlineProps) {
  if (typeof children !== "string") {
    return (
      <h1 className={`headline-rise ${className}`} style={{ "--hl-delay": `${delay}s` } as React.CSSProperties}>
        {children}
      </h1>
    );
  }

  const words = children.split(/\s+/).filter(Boolean);
  return (
    <h1 className={className} aria-label={children}>
      {words.map((word, i) => (
        <span key={i} aria-hidden="true">
          <span className="headline-word" style={{ "--hl-delay": `${delay + i * 0.045}s` } as React.CSSProperties}>
            {word}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </h1>
  );
}
