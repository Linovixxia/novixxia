const variantTag = /^[ \t]*\[Variant\s+"([^"]*)"\s*\]/im;

export function novixxiaPgn(pgn: string): string {
  const variant = pgn.match(variantTag)?.[1].toLowerCase();
  if (!variant) return `[Variant "Novixxia"]\n${pgn}`;
  if (['chess', 'standard', 'from position', 'normal', 'classical'].includes(variant))
    return pgn.replace(variantTag, '[Variant "Novixxia"]');
  return pgn;
}
