// Due date of an account's next QBR from the last held date and the tier (BAC-2).
const MONTHS = { 1: 3, 2: 6, 3: 12 };

export function dueDate(heldIso, tier) {
  const months = MONTHS[tier];
  if (!months) throw new Error(`unknown tier ${tier}`);
  const d = new Date(`${heldIso}T00:00:00Z`);
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, d.getUTCDate()));
  if (tier === 2) target.setUTCDate(target.getUTCDate() - 1);
  return target.toISOString().slice(0, 10);
}
