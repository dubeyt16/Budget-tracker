"use client"

import { CategoryIcon } from "@/components/category-icon"
import { Button } from "@/components/ui/button"
import { Trash2, Pencil } from "lucide-react"
import type { Category, Expense } from "@/lib/budget-types"
import { cn, formatAmount } from "@/lib/utils"

export function ExpenseList({
  expenses,
  categories,
  currencySymbol,
  activeCategoryId,
  onCategoryFilter,
  onDelete,
  onEdit,
}: {
  expenses: Expense[]
  categories: Category[]
  currencySymbol: string
  activeCategoryId: string | null
  onCategoryFilter: (categoryId: string | null) => void
  onDelete: (id: string) => void
  onEdit: (expense: Expense) => void
}) {
  const filtered = activeCategoryId
    ? expenses.filter((e) => e.categoryId === activeCategoryId)
    : expenses

  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c]))
  const activeCategory = activeCategoryId ? categoryMap[activeCategoryId] : null

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => onCategoryFilter(null)}
          className={cn(
            "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
            !activeCategoryId
              ? "bg-foreground text-background"
              : "bg-secondary text-muted-foreground hover:bg-secondary/80"
          )}
        >
          All
        </button>
        {categories.map((cat) => {
          const isActive = activeCategoryId === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryFilter(isActive ? null : cat.id)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                isActive
                  ? "text-foreground"
                  : "bg-secondary text-muted-foreground hover:bg-secondary/80"
              )}
              style={isActive ? { backgroundColor: `color-mix(in oklch, ${cat.color} 20%, transparent)` } : undefined}
            >
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: cat.color }}
              />
              {cat.name}
            </button>
          )
        })}
      </div>

      {activeCategory && activeCategory.budget > 0 && (
        <div
          className="flex items-center gap-3 rounded-lg p-3"
          style={{ backgroundColor: `color-mix(in oklch, ${activeCategory.color} 8%, transparent)` }}
        >
          <CategoryIcon
            icon={activeCategory.icon}
            className="h-5 w-5"
            style={{ color: activeCategory.color } as React.CSSProperties}
          />
          <div className="flex flex-1 flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-foreground">{activeCategory.name} Budget</span>
                {(() => {
                  const spent = filtered.reduce((s, e) => s + e.amount, 0)
                  const ratio = spent / activeCategory.budget
                  let alertColor: string | null = null
                  let alertLabel: string | null = null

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

                  return (
                    <span className="flex items-center gap-1 text-sm font-semibold tabular-nums text-foreground">
                      {currencySymbol}{formatAmount(spent)}{" "}
                      <span className="font-normal text-muted-foreground">
                        / {currencySymbol}{formatAmount(activeCategory.budget)}
                      </span>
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
                    </span>
                  )
                })()}
            </div>
            <div className="h-2 w-full rounded-full bg-secondary">
              {(() => {
                const spent = filtered.reduce((s, e) => s + e.amount, 0)
                const pct = Math.min((spent / activeCategory.budget) * 100, 100)
                const ratio = spent / activeCategory.budget

                let alertColor: string | null = null
                if (ratio >= 1) {
                  alertColor = "oklch(0.45 0.22 25)" // dark red / blocked
                } else if (ratio >= 0.9) {
                  alertColor = "oklch(0.577 0.245 27.325)" // red
                } else if (ratio >= 0.8) {
                  alertColor = "oklch(0.7 0.18 55)" // orange
                } else if (ratio >= 0.5) {
                  alertColor = "oklch(0.85 0.14 95)" // yellow
                }
                return (
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: alertColor || activeCategory.color,
                    }}
                  />
                )
              })()}
            </div>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <p className="text-sm">
            {activeCategoryId
              ? `No expenses in ${activeCategory?.name || "this category"} yet.`
              : "No expenses yet. Add one above to get started."}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((expense) => {
            const cat = categoryMap[expense.categoryId]
            const isRecurringInstance = expense.id.includes("-r-")
            return (
              <div
                key={expense.id}
                className="group flex items-center gap-3 rounded-lg border bg-card p-3 transition-colors hover:bg-secondary/30"
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                  style={{ backgroundColor: `color-mix(in oklch, ${cat?.color || "oklch(0.6 0 0)"} 15%, transparent)` }}
                >
                  <CategoryIcon
                    icon={cat?.icon || "tag"}
                    className="h-4 w-4"
                    style={{ color: cat?.color || "oklch(0.6 0 0)" } as React.CSSProperties}
                  />
                </span>
                <div className="flex flex-1 flex-col min-w-0">
                  <span className="text-sm font-medium text-foreground truncate">
                    {expense.description}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {cat?.name || "Unknown"} &middot;{" "}
                    {new Date(expense.date).toLocaleDateString("en-GB")}
                  </span>
                </div>
                <span className="text-sm font-semibold text-foreground tabular-nums">
                  {currencySymbol}{formatAmount(expense.amount)}
                </span>
                <div className="flex items-center gap-1">
                  {expense.isRecurring && (
                    <span className="mr-1 rounded-full bg-secondary px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Recurring
                    </span>
                  )}
                  {!isRecurringInstance && (
                    <>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground"
                        onClick={() => onEdit(expense)}
                        aria-label={`Edit expense: ${expense.description}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                        onClick={() => onDelete(expense.id)}
                        aria-label={`Delete expense: ${expense.description}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
