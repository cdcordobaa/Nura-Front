/**
 * Money formatting utilities.
 *
 * Layer: Utility (pure helpers)
 *
 * Note: Our DB fields are named `*_cents`, but for COP we display without decimals.
 * Treat the stored integer as the smallest unit we display (COP with 0 fraction digits).
 */

/**
 * Format a COP amount (integer) using Colombian locale with no decimals.
 */
export function formatCOP(amount: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(amount);
}


