import React from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  block?: boolean;
  className?: string;
}

/**
 * Renders mixed Chinese text + inline $...$ LaTeX expressions cleanly using KaTeX.
 * When block=true, renders the entire string as a centered display formula.
 */
export const MathText: React.FC<MathTextProps> = ({ text, block = false, className }) => {
  if (block) {
    try {
      const html = katex.renderToString(text, {
        displayMode: true,
        throwOnError: false,
        strict: false,
      });
      return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
    } catch {
      return <div className={className}>{text}</div>;
    }
  }

  // Split by $...$ (non-greedy) and **bold**
  const parts = text.split(/(\$[^$]+\$)/g);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
          const expr = part.slice(1, -1);
          try {
            const html = katex.renderToString(expr, {
              displayMode: false,
              throwOnError: false,
              strict: false,
            });
            return <span key={idx} dangerouslySetInnerHTML={{ __html: html }} />;
          } catch {
            return <span key={idx}>{expr}</span>;
          }
        }
        // Support simple **bold** segments in plain text
        const boldParts = part.split(/(\*\*[^*]+\*\*)/g);
        return (
          <React.Fragment key={idx}>
            {boldParts.map((bp, bIdx) =>
              bp.startsWith('**') && bp.endsWith('**') ? (
                <strong key={bIdx}>{bp.slice(2, -2)}</strong>
              ) : (
                <React.Fragment key={bIdx}>{bp}</React.Fragment>
              )
            )}
          </React.Fragment>
        );
      })}
    </span>
  );
};
