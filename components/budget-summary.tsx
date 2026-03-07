"use client"

import { useState } from "react"
import { CategoryIcon } from "@/components/category-icon"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Pencil, Check } from "lucide-react"
import type { Category, Expense } from "@/lib/budget-types"
import { formatAmount } from "@/lib/utils"

export function BudgetSummary({
  expenses,
  categories,
  currencySymbol,
  onUpdateBudget,
}: {
  expenses: Expense[]
  categories: Category[]
  currencySymbol: string
  onUpdateBudget: (categoryId: string, budget: number) => void
}) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState("")

  const total = expenses.reduce((sum, e) => sum + e.amount, 0)

  const byCategory = categories.map((cat) => {
    const catExpenses = expenses.filter((e) => e.categoryId === cat.id)
    const catTotal = catExpenses.reduce((sum, e) => sum + e.amount, 0)
    return { ...cat, total: catTotal, count: catExpenses.length }
  })

  // Only sum budgets from categories that have a budget allocated
  const budgetedCategories = byCategory.filter((c) => c.budget > 0)
  const totalBudget = budgetedCategories.reduce((sum, c) => sum + c.budget, 0)
  // Only sum spending from categories that have a budget allocated
  const budgetedSpent = budgetedCategories.reduce((sum, c) => sum + c.total, 0)
  const unbudgetedSpent = total - budgetedSpent

  function startEdit(catId: string, currentBudget: number) {
    setEditingId(catId)
    setEditValue(currentBudget > 0 ? currentBudget.toString() : "")
  }

  function saveEdit(catId: string) {
    onUpdateBudget(catId, parseFloat(editValue) || 0)
    setEditingId(null)
    setEditValue("")
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-xl border bg-card p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Total Spent
        </p>
        <p className="mt-1 text-3xl font-bold tracking-tight text-foreground tabular-nums">
          {currencySymbol}{total.toFixed(2)}
        </p>
        {totalBudget > 0 && (
          <div className="mt-3 flex flex-col gap-2">
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  Budgeted spending: {currencySymbol}{formatAmount(budgetedSpent)} of {currencySymbol}{formatAmount(totalBudget)}
                </span>
                <span className="text-xs font-medium tabular-nums text-foreground">
                  {((budgetedSpent / totalBudget) * 100).toFixed(0)}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-secondary">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min((budgetedSpent / totalBudget) * 100, 100)}%`,
                    backgroundColor: budgetedSpent > totalBudget ? "oklch(0.577 0.245 27.325)" : "oklch(0.55 0.18 245)",
                  }}
                />
              </div>
            </div>
            {unbudgetedSpent > 0 && (
              <p className="text-[10px] text-muted-foreground">
                + {currencySymbol}{unbudgetedSpent.toFixed(2)} in categories without a budget
              </p>
            )}
          </div>
        )}
        <p className="mt-2 text-xs text-muted-foreground">
          {expenses.length} expense{expenses.length !== 1 ? "s" : ""} across{" "}
          {byCategory.filter((c) => c.total > 0).length} categor{byCategory.filter((c) => c.total > 0).length !== 1 ? "ies" : "y"}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-foreground">Category Budgets</h3>
        <div className="flex flex-col gap-2">
          {byCategory.map((cat) => {
            const isEditing = editingId === cat.id
            const pct = cat.budget > 0 ? Math.min((cat.total / cat.budget) * 100, 100) : 0

            let alertColor: string | null = null
            let alertLabel: string | null = null

            if (cat.budget > 0) {
              const ratio = cat.total / cat.budget
              if (ratio >= 1) {
                alertColor = "oklch(0.45 0.22 25)" // dark red / blocked
                alertLabel = "100% of budget"
              } else if (ratio >= 0.9) {
                alertColor = "oklch(0.577 0.245 27.325)" // red
                alertLabel = "90% of budget"
              } else if (ratio >= 0.8) {
                alertColor = "oklch(0.7 0.18 55)" // orange
                alertLabel = "80% of budget"
              } else if (ratio >= 0.5) {
                alertColor = "oklch(0.85 0.14 95)" // yellow
                alertLabel = "50% of budget"
              }
            }

            return (
              <div key={cat.id} className="flex items-center gap-3">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                  style={{ backgroundColor: `color-mix(in oklch, ${cat.color} 15%, transparent)` }}
                >
                  <CategoryIcon
                    icon={cat.icon}
                    className="h-3.5 w-3.5"
                    style={{ color: cat.color } as React.CSSProperties}
                  />
                </span>
                <div className="flex flex-1 flex-col gap-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-medium text-foreground truncate">{cat.name}</span>
                    {isEditing ? (
                      <div className="flex items-center gap-1">
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveEdit(cat.id)
                            if (e.key === "Escape") setEditingId(null)
                          }}
                          className="h-6 w-20 text-xs px-1.5"
                          placeholder="0.00"
                          autoFocus
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 text-muted-foreground hover:text-foreground"
                          onClick={() => saveEdit(cat.id)}
                          aria-label="Save budget"
                        >
                          <Check className="h-3 w-3" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <span className="text-xs tabular-nums text-foreground font-semibold">
                          {currencySymbol}{formatAmount(cat.total)}
                        </span>
                        {cat.budget > 0 && (
                          <span className="text-[10px] text-muted-foreground tabular-nums">
                            /{currencySymbol}{formatAmount(cat.budget)}
                          </span>
                        )}
                        {alertLabel && (
                          <span
                            className="ml-1 rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide"
                            style={{
                              backgroundColor: "oklch(0.97 0 0)",
                              color: alertColor || "oklch(0.6 0 0)",
                            }}
                          >
                            {alertLabel}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => startEdit(cat.id, cat.budget)}
                          className="text-muted-foreground hover:text-foreground transition-colors ml-0.5"
                          aria-label={`Edit budget for ${cat.name}`}
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                  {cat.budget > 0 && (
                    <div className="h-1.5 w-full rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: alertColor || cat.color,
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
