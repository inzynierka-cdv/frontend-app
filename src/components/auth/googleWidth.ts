export function googleButtonWidth(containerWidth: number): number {
  return Math.min(400, Math.max(200, Math.floor(containerWidth)));
}
