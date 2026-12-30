export const xpForLevel = n => 25 * n * (n - 1);
export function levelOf(xp) {
  let n = 1;
  while (xp >= xpForLevel(n + 1)) n++;
  return n;
}
export function levelProgress(xp) {
  const level = levelOf(xp);
  const a = xpForLevel(level), b = xpForLevel(level + 1);
  return { level, into: xp - a, need: b - a };
}
