// Bangladeshi mobile numbers arrive as 01…, 8801… or +8801…. Always send the
// short form so an order can be tracked whichever way the customer types it.
export function normalizePhone(input: string): string {
  return input.replace(/[^\d+]/g, "").replace(/^\+?88(?=01)/, "");
}
