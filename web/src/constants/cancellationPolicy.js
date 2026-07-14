export const CANCELLATION_TIERS = [
  { minDaysBefore: 3, refundPercent: 100 },
  { minDaysBefore: 1, refundPercent: 50 },
  { minDaysBefore: 0, refundPercent: 0 },
]

export function calculateRefund(startDate, cancelDate, totalAmount, cancelledBy) {
  if (cancelledBy === 'guide') {
    return { refundPercent: 100, refundAmount: totalAmount }
  }
  const daysBefore = Math.floor((new Date(startDate) - new Date(cancelDate)) / (1000 * 60 * 60 * 24))
  const tier = CANCELLATION_TIERS.find((t) => daysBefore >= t.minDaysBefore) ?? CANCELLATION_TIERS[CANCELLATION_TIERS.length - 1]
  return { refundPercent: tier.refundPercent, refundAmount: Math.round(totalAmount * tier.refundPercent / 100) }
}
