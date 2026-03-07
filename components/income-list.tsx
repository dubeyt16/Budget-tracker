"use client"

import { CategoryIcon } from "@/components/category-icon"
import { Button } from "@/components/ui/button"
import { Pencil, Trash2 } from "lucide-react"
import type { Income, IncomeSource } from "@/lib/budget-types"
import { formatAmount } from "@/lib/utils"

interface IncomeListProps {
  incomes: Income[]
  sources: IncomeSource[]
  currencySymbol: string
  onEdit: (income: Income) => void
  onDelete: (id: string) => void
}

export function IncomeList({
  incomes,
  sources,
  currencySymbol,
  onEdit,
  onDelete,
}: IncomeListProps) {
  const sourceMap = Object.fromEntries(sources.map((s) => [s.id, s]))

  if (incomes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
        <p className="text-sm">No income entries yet. Add one above to get started.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {incomes.map((income) => {
        const source = sourceMap[income.sourceId]
        return (
          <div
            key={income.id}
            className="group flex items-center gap-3 rounded-lg border bg-card p-3 transition-colors hover:bg-secondary/30"
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor: `color-mix(in oklch, ${
                  source?.color || "oklch(0.6 0 0)"
                } 15%, transparent)`,
              }}
            >
              <CategoryIcon
                icon={source?.icon || "coins"}
                className="h-4 w-4"
                style={{ color: source?.color || "oklch(0.6 0 0)" }}
              />
            </span>
            <div className="flex flex-1 flex-col min-w-0">
              <span className="text-sm font-medium text-foreground truncate">
                {income.description}
              </span>
              <span className="text-xs text-muted-foreground">
                {source?.name || "Unknown"} &middot;{" "}
                {new Date(income.date).toLocaleDateString("en-GB")}
              </span>
            </div>
            <span className="text-sm font-semibold text-foreground tabular-nums">
              {currencySymbol}
              {formatAmount(income.amount)}
            </span>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground"
                onClick={() => onEdit(income)}
                aria-label={`Edit income: ${income.description}`}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                onClick={() => onDelete(income.id)}
                aria-label={`Delete income: ${income.description}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

