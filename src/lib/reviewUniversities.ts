export function getUniqueReviewUniversityNames(
  universityNames: Array<string | null | undefined>,
): string[] {
  const namesByNormalizedValue = new Map<string, string>();
  const aliases = new Map([
    ['rptu university kaiserslautern-landau', 'RPTU'],
    ['rptu', 'RPTU'],
  ]);

  universityNames.forEach((value) => {
    value?.split(';').forEach((part) => {
      const name = part.trim();
      if (!name) return;
      const normalizedName = name.toLocaleLowerCase();
      const canonicalName = aliases.get(normalizedName) || name;
      const canonicalKey = canonicalName.toLocaleLowerCase();
      if (!namesByNormalizedValue.has(canonicalKey)) {
        namesByNormalizedValue.set(canonicalKey, canonicalName);
      }
    });
  });

  return Array.from(namesByNormalizedValue.values());
}
