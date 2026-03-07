"use client"

import type React from "react"
import { useState, useCallback, useMemo, useEffect } from "react"
import { AddExpenseForm } from "@/components/add-expense-form"
import { AddCategoryDialog } from "@/components/add-category-dialog"
import { AddIncomeForm } from "@/components/add-income-form"
import { AddIncomeSourceDialog } from "@/components/add-income-source-dialog"
import { AddAccountDialog } from "@/components/add-account-dialog"
import { ExpenseList } from "@/components/expense-list"
import { BudgetSummary } from "@/components/budget-summary"
import { IncomeSummary } from "@/components/income-summary"
import { SpendingChart } from "@/components/spending-chart"
import { CategoryBarChart } from "@/components/category-bar-chart"
import { AccountSelector } from "@/components/account-selector"
import { TimePeriodSelector } from "@/components/time-period-selector"
import { EditExpenseDialog } from "@/components/edit-expense-dialog"
import { EditIncomeDialog } from "@/components/edit-income-dialog"
import { IncomeList } from "@/components/income-list"
import { CategoryIcon } from "@/components/category-icon"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import {
  DEFAULT_CATEGORIES,
  DEFAULT_INCOME_SOURCES,
  CURRENCIES,
  filterByTimePeriod,
  getTimePeriodLabel,
} from "@/lib/budget-types"
import type { Category, Expense, IncomeSource, Income, Account, TimePeriod } from "@/lib/budget-types"
import { formatAmount } from "@/lib/utils"
import { Wallet, TrendingDown, TrendingUp, Star } from "lucide-react"
import { CurrencySymbolSwitcher } from "@/components/currency-symbol-switcher"

const BUDGET_TRACKER_STORAGE_KEY = "budget-tracker-data"

const DEFAULT_ACCOUNT: Account = {
  id: "primary",
  name: "Primary Account",
  currencyCode: "INR",
  isPrimary: true,
  color: "oklch(0.55 0.18 245)",
  icon: "wallet",
}

interface PersistedData {
  expenses: Expense[]
  incomes: Income[]
  categories: Category[]
  incomeSources: IncomeSource[]
  accounts: Account[]
}

function getDefaultPersistedData(): PersistedData {
  return {
    expenses: [],
    incomes: [],
    categories: DEFAULT_CATEGORIES,
    incomeSources: DEFAULT_INCOME_SOURCES,
    accounts: [DEFAULT_ACCOUNT],
  }
}

function loadFromStorage(): PersistedData | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(BUDGET_TRACKER_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as PersistedData
    if (
      !Array.isArray(parsed.expenses) ||
      !Array.isArray(parsed.incomes) ||
      !Array.isArray(parsed.categories) ||
      !Array.isArray(parsed.incomeSources) ||
      !Array.isArray(parsed.accounts)
    ) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function BudgetTracker() {
  const [hasHydrated, setHasHydrated] = useState(false)
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [incomeSources, setIncomeSources] = useState<IncomeSource[]>(DEFAULT_INCOME_SOURCES)
  const [incomes, setIncomes] = useState<Income[]>([])
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [editingIncome, setEditingIncome] = useState<Income | null>(null)
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("month")
  const [accounts, setAccounts] = useState<Account[]>([DEFAULT_ACCOUNT])
  const [activeAccountId, setActiveAccountId] = useState<string>("primary")

  useEffect(() => {
    const loaded = loadFromStorage()
    if (loaded) {
      setCategories(loaded.categories)
      setExpenses(loaded.expenses)
      setIncomeSources(loaded.incomeSources)
      setIncomes(loaded.incomes)
      setAccounts(loaded.accounts)
      const primary = loaded.accounts.find((a) => a.isPrimary) ?? loaded.accounts[0]
      setActiveAccountId(primary?.id ?? "primary")
    }
    setHasHydrated(true)
  }, [])

  useEffect(() => {
    if (!hasHydrated) return
    localStorage.setItem(
      BUDGET_TRACKER_STORAGE_KEY,
      JSON.stringify({ expenses, incomes, categories, incomeSources, accounts })
    )
  }, [hasHydrated, expenses, incomes, categories, incomeSources, accounts])

  const activeAccount = useMemo(
    () => accounts.find((a) => a.id === activeAccountId) || accounts.find((a) => a.isPrimary) || accounts[0],
    [accounts, activeAccountId]
  )

  const currencySymbol = useMemo(() => {
    if (activeAccountId === "all") {
      const primary = accounts.find((a) => a.isPrimary) ?? accounts[0]
      return primary?.displaySymbol ?? CURRENCIES.find((c) => c.code === primary?.currencyCode)?.symbol ?? "$"
    }
    return activeAccount?.displaySymbol ?? CURRENCIES.find((c) => c.code === activeAccount?.currencyCode)?.symbol ?? "$"
  }, [activeAccount, activeAccountId, accounts])

  // Filter expenses and incomes by account and time period
  const accountExpenses = useMemo(() => {
    const expandedExpenses: Expense[] = []

    const now = new Date()
    now.setHours(0, 0, 0, 0)

    expenses.forEach((expense) => {
      if (!expense.isRecurring || expense.recurrence !== "monthly") {
        expandedExpenses.push(expense)
        return
      }

      const start = new Date(expense.date)
      start.setHours(0, 0, 0, 0)

      // Generate one occurrence per month from the start date up to the current month
      const current = new Date(start)
      let first = true
      while (current <= now) {
        expandedExpenses.push({
          ...expense,
          id: first ? expense.id : `${expense.id}-r-${current.toISOString().slice(0, 10)}`,
          date: current.toISOString(),
        })
        first = false
        current.setMonth(current.getMonth() + 1)
      }
    })

    const byAccount = activeAccountId === "all"
      ? expandedExpenses
      : expandedExpenses.filter((e) => e.accountId === activeAccountId)

    return filterByTimePeriod(byAccount, timePeriod)
  }, [expenses, activeAccountId, timePeriod])

  const accountIncomes = useMemo(() => {
    const byAccount = activeAccountId === "all"
      ? incomes
      : incomes.filter((i) => i.accountId === activeAccountId)
    return filterByTimePeriod(byAccount, timePeriod)
  }, [incomes, activeAccountId, timePeriod])

  const totalIncome = useMemo(
    () => accountIncomes.reduce((sum, i) => sum + i.amount, 0),
    [accountIncomes]
  )

  const totalExpenses = useMemo(
    () => accountExpenses.reduce((sum, e) => sum + e.amount, 0),
    [accountExpenses]
  )

  const balance = totalIncome - totalExpenses

  const handleAddExpense = useCallback(
    (data: {
      amount: number
      description: string
      categoryId: string
      date: Date
      isRecurring?: boolean
      recurrence?: "monthly"
    }) => {
      const expense: Expense = {
        id: crypto.randomUUID(),
        amount: data.amount,
        description: data.description,
        categoryId: data.categoryId,
        date: data.date.toISOString(),
        accountId: activeAccountId === "all" ? accounts.find((a) => a.isPrimary)?.id || accounts[0]?.id : activeAccountId,
        isRecurring: data.isRecurring,
        recurrence: data.recurrence,
      }
      setExpenses((prev) => [expense, ...prev])
    },
    [activeAccountId, accounts]
  )

  const handleDeleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const handleEditExpense = useCallback((expense: Expense) => {
    setEditingExpense(expense)
  }, [])

  const handleSaveExpense = useCallback((updatedExpense: Expense) => {
    setExpenses((prev) =>
      prev.map((e) => (e.id === updatedExpense.id ? updatedExpense : e))
    )
  }, [])

  const handleAddCategory = useCallback(
    (name: string, color: string, budget: number) => {
      const id = name.toLowerCase().replace(/\s+/g, "-") + "-" + Date.now()
      const newCategory: Category = {
        id,
        name,
        icon: "tag",
        color,
        isCustom: true,
        budget,
      }
      setCategories((prev) => [...prev, newCategory])
    },
    []
  )

  const handleUpdateBudget = useCallback((categoryId: string, budget: number) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === categoryId ? { ...c, budget } : c))
    )
  }, [])

  const handleCategoryFilter = useCallback((categoryId: string | null) => {
    setActiveCategoryId(categoryId)
  }, [])

  const handleAddIncome = useCallback(
    (data: { amount: number; description: string; sourceId: string; date: Date }) => {
      const income: Income = {
        id: crypto.randomUUID(),
        amount: data.amount,
        description: data.description,
        sourceId: data.sourceId,
        date: data.date.toISOString(),
        accountId: activeAccountId === "all" ? accounts.find((a) => a.isPrimary)?.id || accounts[0]?.id : activeAccountId,
      }
      setIncomes((prev) => [income, ...prev])
    },
    [activeAccountId, accounts]
  )

  const handleDeleteIncome = useCallback((id: string) => {
    setIncomes((prev) => prev.filter((i) => i.id !== id))
  }, [])

  const handleEditIncome = useCallback((income: Income) => {
    setEditingIncome(income)
  }, [])

  const handleSaveIncome = useCallback((updatedIncome: Income) => {
    setIncomes((prev) => prev.map((i) => (i.id === updatedIncome.id ? updatedIncome : i)))
  }, [])

  const handleAddIncomeSource = useCallback((name: string, color: string) => {
    const id = name.toLowerCase().replace(/\s+/g, "-") + "-" + Date.now()
    const newSource: IncomeSource = {
      id,
      name,
      icon: "coins",
      color,
      isCustom: true,
    }
    setIncomeSources((prev) => [...prev, newSource])
  }, [])

  const handleAddAccount = useCallback((name: string, currencyCode: string, color: string) => {
    const id = name.toLowerCase().replace(/\s+/g, "-") + "-" + Date.now()
    const newAccount: Account = {
      id,
      name,
      currencyCode,
      isPrimary: false,
      color,
      icon: "credit-card",
    }
    setAccounts((prev) => [...prev, newAccount])
  }, [])

  const handleSetPrimaryAccount = useCallback((accountId: string) => {
    setAccounts((prev) =>
      prev.map((a) => ({
        ...a,
        isPrimary: a.id === accountId,
      }))
    )
  }, [])

  const handleUpdateAccountDisplaySymbol = useCallback((accountId: string, displaySymbol: string | undefined) => {
    setAccounts((prev) =>
      prev.map((a) => (a.id === accountId ? { ...a, displaySymbol } : a))
    )
  }, [])

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                Budget Tracker
              </h1>
              <p className="text-sm text-muted-foreground">
                Track where your money goes
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <AddAccountDialog onAdd={handleAddAccount} existingAccountsCount={accounts.length} />
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <AccountSelector
              accounts={accounts}
              value={activeAccountId}
              onChange={setActiveAccountId}
              showAll={accounts.length > 1}
            />
            {activeAccountId !== "all" && (
              <CurrencySymbolSwitcher
                account={activeAccount}
                accounts={accounts}
                onUpdateAccount={handleUpdateAccountDisplaySymbol}
              />
            )}
            {activeAccountId !== "all" && activeAccount && !activeAccount.isPrimary && (
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 text-xs"
                onClick={() => handleSetPrimaryAccount(activeAccount.id)}
              >
                <Star className="h-3.5 w-3.5" />
                Set as Primary
              </Button>
            )}
          </div>
          <TimePeriodSelector value={timePeriod} onChange={setTimePeriod} />
        </div>
      </header>

      {/* Period Label */}
      <div className="mb-4">
        <span className="text-sm font-medium text-muted-foreground">
          Showing: {getTimePeriodLabel(timePeriod)}
          {activeAccountId !== "all" && activeAccount && (
            <> &middot; {activeAccount.name} ({CURRENCIES.find((c) => c.code === activeAccount.currencyCode)?.code})</>
          )}
        </span>
      </div>

      {/* Balance Overview */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/20">
            <TrendingUp className="h-5 w-5" style={{ color: "oklch(0.65 0.18 145)" }} />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Income</p>
            <p className="text-lg font-bold tabular-nums text-foreground">
              {currencySymbol}{formatAmount(totalIncome)}
            </p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: "oklch(0.577 0.245 27.325 / 0.15)" }}>
            <TrendingDown className="h-5 w-5" style={{ color: "oklch(0.577 0.245 27.325)" }} />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Expenses</p>
            <p className="text-lg font-bold tabular-nums text-foreground">
              {currencySymbol}{formatAmount(totalExpenses)}
            </p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 flex items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
            style={{
              backgroundColor: balance >= 0 ? "oklch(0.65 0.18 145 / 0.15)" : "oklch(0.577 0.245 27.325 / 0.15)",
            }}
          >
            <Wallet
              className="h-5 w-5"
              style={{ color: balance >= 0 ? "oklch(0.65 0.18 145)" : "oklch(0.577 0.245 27.325)" }}
            />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Balance</p>
            <p
              className="text-lg font-bold tabular-nums"
              style={{ color: balance >= 0 ? "oklch(0.65 0.18 145)" : "oklch(0.577 0.245 27.325)" }}
            >
              {balance >= 0 ? "+" : ""}{currencySymbol}{formatAmount(balance)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px] mb-8">
        <div className="flex flex-col gap-6">
          <SpendingChart
            expenses={accountExpenses}
            categories={categories}
            currencySymbol={currencySymbol}
            onCategoryClick={handleCategoryFilter}
            activeCategoryId={activeCategoryId}
          />
          <CategoryBarChart
            expenses={accountExpenses}
            categories={categories}
            currencySymbol={currencySymbol}
          />
        </div>
        <aside className="flex flex-col gap-6 lg:sticky lg:top-8 lg:self-start">
          <BudgetSummary
            expenses={accountExpenses}
            categories={categories}
            currencySymbol={currencySymbol}
            onUpdateBudget={handleUpdateBudget}
          />
          <IncomeSummary
            incomes={accountIncomes}
            sources={incomeSources}
            currencySymbol={currencySymbol}
          />
        </aside>
      </div>

      <div className="flex flex-col gap-8">
        <Tabs defaultValue="expense" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="expense" className="gap-2">
              <TrendingDown className="h-4 w-4" />
              Add Expense
            </TabsTrigger>
            <TabsTrigger value="income" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              Add Income
            </TabsTrigger>
          </TabsList>
          <TabsContent value="expense">
            <section className="rounded-xl border bg-card p-5 shadow-sm">
              <h2 className="mb-4 text-base font-semibold text-foreground">
                Add Expense
              </h2>
              <AddExpenseForm
                categories={categories}
                currencySymbol={currencySymbol}
                onAdd={handleAddExpense}
                addCategoryButton={
                  <AddCategoryDialog onAdd={handleAddCategory} currencySymbol={currencySymbol} />
                }
              />
            </section>
          </TabsContent>
          <TabsContent value="income">
            <section className="rounded-xl border bg-card p-5 shadow-sm">
              <h2 className="mb-4 text-base font-semibold text-foreground">
                Add Income
              </h2>
              <AddIncomeForm
                sources={incomeSources}
                currencySymbol={currencySymbol}
                onAdd={handleAddIncome}
                addIncomeSourceButton={
                  <AddIncomeSourceDialog onAdd={handleAddIncomeSource} />
                }
              />
            </section>
          </TabsContent>
        </Tabs>

        <section>
            <h2 className="mb-3 text-base font-semibold text-foreground">
              Transactions
            </h2>
            <ExpenseList
              expenses={accountExpenses}
              categories={categories}
              currencySymbol={currencySymbol}
              activeCategoryId={activeCategoryId}
              onCategoryFilter={handleCategoryFilter}
              onDelete={handleDeleteExpense}
              onEdit={handleEditExpense}
            />
          </section>

          <section>
            <h2 className="mb-3 text-base font-semibold text-foreground">
              Income Transactions
            </h2>
            <IncomeList
              incomes={accountIncomes}
              sources={incomeSources}
              currencySymbol={currencySymbol}
              onEdit={handleEditIncome}
              onDelete={handleDeleteIncome}
            />
          </section>

          {expenses.some((e) => e.isRecurring) && (
            <section>
              <h2 className="mb-3 text-base font-semibold text-foreground">
                Recurring Expenses
              </h2>
              <div className="rounded-xl border bg-card p-4 flex flex-col gap-3">
                <p className="text-xs text-muted-foreground">
                  These expenses repeat every month. We automatically show their occurrences in each month&apos;s view.
                </p>
                <div className="flex flex-col gap-2">
                  {expenses
                    .filter((e) => e.isRecurring)
                    .map((expense) => {
                      const category = categories.find((c) => c.id === expense.categoryId)
                      return (
                        <div
                          key={expense.id}
                          className="flex items-center gap-3 rounded-lg border bg-background p-3"
                        >
                          <span
                            className="flex h-9 w-9 items-center justify-center rounded-full"
                            style={{
                              backgroundColor: `color-mix(in oklch, ${category?.color || "oklch(0.6 0 0)"} 15%, transparent)`,
                            }}
                          >
                            <CategoryIcon
                              icon={category?.icon || "tag"}
                              className="h-4 w-4"
                              style={{ color: category?.color || "oklch(0.6 0 0)" } as React.CSSProperties}
                            />
                          </span>
                          <div className="flex flex-1 flex-col min-w-0">
                            <span className="text-sm font-medium text-foreground truncate">
                              {expense.description}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {category?.name || "Unknown"} &middot; repeats monthly
                            </span>
                          </div>
                          <span className="text-sm font-semibold text-foreground tabular-nums">
                            {currencySymbol}{formatAmount(expense.amount)}
                          </span>
                        </div>
                      )
                    })}
                </div>
              </div>
            </section>
          )}
        </div>

      <EditExpenseDialog
        expense={editingExpense}
        categories={categories}
        currencySymbol={currencySymbol}
        onSave={handleSaveExpense}
        onClose={() => setEditingExpense(null)}
      />
      <EditIncomeDialog
        income={editingIncome}
        sources={incomeSources}
        currencySymbol={currencySymbol}
        onSave={handleSaveIncome}
        onClose={() => setEditingIncome(null)}
      />
    </div>
  )
}
