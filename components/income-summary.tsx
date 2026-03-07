"use client"

import { CategoryIcon } from "@/components/category-icon"
import type { IncomeSource, Income } from "@/lib/budget-types"
import { formatAmount } from "@/lib/utils"

export function IncomeSummary({
  incomes,
  sources,
  currencySymbol,
}: {
  incomes: Income[]
  sources: IncomeSource[]
  currencySymbol: string
}) {
  const totalIncome = incomes.reduce((sum, i) => sum + i.amount, 0)

  const bySource = sources.map((source) => {
    const sourceIncomes = incomes.filter((i) => i.sourceId === source.id)
    const sourceTotal = sourceIncomes.reduce((sum, i) => sum + i.amount, 0)
    return { ...source, total: sourceTotal, count: sourceIncomes.length }
  })

  const activeSourcesCount = bySource.filter((s) => s.total > 0).length

  return (
    <div className="rounded-xl border bg-card p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        Total Income
      </p>
      <p className="mt-1 text-3xl font-bold tracking-tight text-foreground tabular-nums">
        {currencySymbol}{formatAmount(totalIncome)}
      </p>
      <p className="mt-2 text-xs text-muted-foreground">
        {incomes.length} deposit{incomes.length !== 1 ? "s" : ""} from{" "}
        {activeSourcesCount} source{activeSourcesCount !== 1 ? "s" : ""}
      </p>

      {bySource.some((s) => s.total > 0) && (
        <div className="mt-4 flex flex-col gap-2">
          <h4 className="text-xs font-medium text-muted-foreground">By Source</h4>
          {bySource
            .filter((s) => s.total > 0)
            .sort((a, b) => b.total - a.total)
            .map((source) => {
              const pct = totalIncome > 0 ? ((source.total / totalIncome) * 100).toFixed(0) : "0"
              return (
                <div key={source.id} className="flex items-center gap-2.5">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: `color-mix(in oklch, ${source.color} 15%, transparent)` }}
                  >
                    <CategoryIcon
                      icon={source.icon}
                      className="h-3 w-3"
                      style={{ color: source.color }}
                    />
                  </span>
                  <span className="flex-1 text-xs font-medium text-foreground truncate">
                    {source.name}
                  </span>
                  <span className="text-xs tabular-nums text-muted-foreground">{pct}%</span>
                  <span className="text-xs font-semibold tabular-nums text-foreground">
                    {currencySymbol}{formatAmount(source.total)}
                  </span>
                </div>
              )
            })}
        </div>
      )}
    </div>
  )
}
