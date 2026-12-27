export function normalizeCardExamples(examples: string[]) {
  const seen = new Set<string>();
  const next: string[] = [];

  for (const example of examples) {
    const trimmed = example.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    next.push(trimmed);
  }

  return next;
}
