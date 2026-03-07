export interface Category {
  id: string
  name: string
  icon: string
  color: string
  isCustom: boolean
  budget: number
}

export interface Expense {
  id: string
  amount: number
  description: string
  categoryId: string
  date: string
  accountId: string
  isRecurring?: boolean
  recurrence?: "monthly"
}

export interface IncomeSource {
  id: string
  name: string
  icon: string
  color: string
  isCustom: boolean
}

export interface Income {
  id: string
  amount: number
  description: string
  sourceId: string
  date: string
  accountId: string
}

export interface Account {
  id: string
  name: string
  currencyCode: string
  isPrimary: boolean
  color: string
  icon: string
  /** Override display symbol; no conversion, symbol only */
  displaySymbol?: string
}

export type TimePeriod = "week" | "month" | "quarter" | "year" | "all"

export const DEFAULT_INCOME_SOURCES: IncomeSource[] = [
  { id: "salary", name: "Salary", icon: "briefcase", color: "oklch(0.65 0.18 145)", isCustom: false },
  { id: "pocket-money", name: "Pocket Money", icon: "wallet", color: "oklch(0.7 0.15 85)", isCustom: false },
  { id: "freelance", name: "Freelance", icon: "laptop", color: "oklch(0.6 0.16 200)", isCustom: false },
  { id: "other-income", name: "Other", icon: "coins", color: "oklch(0.58 0.12 50)", isCustom: false },
]

export interface Currency {
  code: string
  symbol: string
  name: string
}

export const CURRENCIES: Currency[] = [
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "\u20AC", name: "Euro" },
  { code: "GBP", symbol: "\u00A3", name: "British Pound" },
  { code: "INR", symbol: "\u20B9", name: "Indian Rupee" },
  { code: "JPY", symbol: "\u00A5", name: "Japanese Yen" },
  { code: "CAD", symbol: "CA$", name: "Canadian Dollar" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar" },
  { code: "CNY", symbol: "\u00A5", name: "Chinese Yuan" },
]

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "food", name: "Food", icon: "utensils", color: "oklch(0.55 0.18 245)", isCustom: false, budget: 0 },
  { id: "transport", name: "Transport", icon: "car", color: "oklch(0.72 0.15 160)", isCustom: false, budget: 0 },
  { id: "rent", name: "Rent", icon: "home", color: "oklch(0.75 0.16 55)", isCustom: false, budget: 0 },
  { id: "pie", name: "Pie", icon: "cake-slice", color: "oklch(0.65 0.2 20)", isCustom: false, budget: 0 },
  { id: "misc", name: "Misc", icon: "box", color: "oklch(0.6 0.12 300)", isCustom: false, budget: 0 },
]

export const CUSTOM_CATEGORY_COLORS = [
  "oklch(0.6 0.2 145)",
  "oklch(0.65 0.18 190)",
  "oklch(0.58 0.2 280)",
  "oklch(0.7 0.18 90)",
  "oklch(0.55 0.22 350)",
  "oklch(0.68 0.15 210)",
]

export const ACCOUNT_COLORS = [
  "oklch(0.55 0.18 245)",
  "oklch(0.65 0.18 145)",
  "oklch(0.75 0.16 55)",
  "oklch(0.6 0.12 300)",
  "oklch(0.6 0.16 200)",
  "oklch(0.58 0.12 50)",
]

export function getTimePeriodLabel(period: TimePeriod): string {
  switch (period) {
    case "week": return "This Week"
    case "month": return "This Month"
    case "quarter": return "This Quarter"
    case "year": return "This Year"
    case "all": return "All Time"
  }
}

export function filterByTimePeriod<T extends { date: string }>(items: T[], period: TimePeriod): T[] {
  if (period === "all") return items
  
  const now = new Date()
  const startDate = new Date()
  
  switch (period) {
    case "week":
      const dayOfWeek = now.getDay()
      startDate.setDate(now.getDate() - dayOfWeek)
      startDate.setHours(0, 0, 0, 0)
      break
    case "month":
      startDate.setDate(1)
      startDate.setHours(0, 0, 0, 0)
      break
    case "quarter":
      const quarterMonth = Math.floor(now.getMonth() / 3) * 3
      startDate.setMonth(quarterMonth, 1)
      startDate.setHours(0, 0, 0, 0)
      break
    case "year":
      startDate.setMonth(0, 1)
      startDate.setHours(0, 0, 0, 0)
      break
  }
  
  return items.filter(item => new Date(item.date) >= startDate)
}
