/** Max length of one checklist/trip item (matches the database check). */
export const MAX_ITEM_LENGTH = 500

/**
 * Turn pasted or typed text into separate items: one item per line.
 * Blank lines are dropped and each line is trimmed and capped at MAX_ITEM_LENGTH.
 */
export function splitItems(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim().slice(0, MAX_ITEM_LENGTH))
    .filter((line) => line.length > 0)
}
