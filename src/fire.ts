/**
 * FIRE (Financial Independence, Retire Early) calculation helpers.
 * Uses the 4% rule: FIRE number = annual spending / 0.04 = 25 × annual spending.
 */

export interface FireInputs {
  currentSavings: number
  monthlyContribution: number
  monthlySpending: number
  annualReturnPercent: number
  withdrawalRatePercent: number
}

export interface FireResult {
  fireNumber: number
  yearsToFi: number
  yearReached: number
  projectedBalanceByYear: { year: number; balance: number }[]
}

const WITHDRAWAL_RATE_DEFAULT = 4

/** Target nest egg (FIRE number) = annual spending / withdrawal rate. */
export function fireNumber(annualSpending: number, withdrawalRatePercent: number = WITHDRAWAL_RATE_DEFAULT): number {
  const rate = withdrawalRatePercent / 100
  return rate > 0 ? annualSpending / rate : 0
}

/** Project portfolio year-by-year until it reaches the FIRE number. */
export function yearsToFinancialIndependence(inputs: FireInputs): FireResult {
  const { currentSavings, monthlyContribution, monthlySpending, annualReturnPercent, withdrawalRatePercent } = inputs
  const annualSpending = monthlySpending * 12
  const target = fireNumber(annualSpending, withdrawalRatePercent)
  const annualContribution = monthlyContribution * 12
  const r = annualReturnPercent / 100
  const startYear = new Date().getFullYear()

  let balance = currentSavings
  const projectedBalanceByYear: { year: number; balance: number }[] = [{ year: startYear, balance }]
  let years = 0

  while (balance < target && years < 100) {
    balance = balance * (1 + r) + annualContribution
    years++
    projectedBalanceByYear.push({ year: startYear + years, balance })
  }

  return {
    fireNumber: target,
    yearsToFi: balance >= target ? years : years,
    yearReached: startYear + years,
    projectedBalanceByYear,
  }
}

/** Format currency for display. */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}
