"use client"

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from "recharts"
import type { Category, Expense } from "@/lib/budget-types"
import { formatAmount } from "@/lib/utils"

interface CategoryBarChartProps {
  expenses: Expense[]
  categories: Category[]
  currencySymbol: string
}

export function CategoryBarChart({ expenses, categories, currencySymbol }: CategoryBarChartProps) {
  const data = categories
    .map((cat) => {
      const total = expenses
        .filter((e) => e.categoryId === cat.id)
        .reduce((sum, e) => sum + e.amount, 0)

      return {
        name: cat.name,
        total,
        categoryId: cat.id,
        color: cat.color,
      }
    })
    .filter((d) => d.total > 0)

  if (data.length === 0) {
    return (
      <div className="rounded-xl border bg-card p-5">
        <h3 className="text-sm font-semibold text-foreground mb-3">Spending by Category</h3>
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          <p className="text-sm">Add expenses to see the bar chart</p>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl border bg-card p-5">
      <h3 className="text-sm font-semibold text-foreground mb-1">Spending by Category</h3>
      <p className="text-xs text-muted-foreground mb-3">Bars show total spent per category</p>
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{
              top: 10,
              right: 10,
              left: -10,
              bottom: 40,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border/60" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 10 }}
              interval={0}
              angle={-40}
              textAnchor="end"
              height={50}
            />
            <YAxis
              tick={{ fontSize: 10 }}
              tickFormatter={(value: number) => `${currencySymbol}${formatAmount(value)}`}
            />
            <Tooltip
              cursor={{ fill: "hsla(0, 0%, 80%, 0.25)" }}
              formatter={(value: number) => [`${currencySymbol}${formatAmount(value)}`, "Spent"]}
            />
            <Bar dataKey="total" radius={[4, 4, 0, 0]}>
              {data.map((entry) => (
                <Cell key={entry.categoryId} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

