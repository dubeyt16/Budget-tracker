"use client"

import { useState, useCallback } from "react"
import { PieChart, Pie, Cell, ResponsiveContainer, Sector } from "recharts"
import { CategoryIcon } from "@/components/category-icon"
import type { Category, Expense } from "@/lib/budget-types"
import { formatAmount } from "@/lib/utils"

interface SpendingChartProps {
  expenses: Expense[]
  categories: Category[]
  currencySymbol: string
  onCategoryClick: (categoryId: string | null) => void
  activeCategoryId: string | null
}

interface ShapeProps {
  cx: number
  cy: number
  innerRadius: number
  outerRadius: number
  startAngle: number
  endAngle: number
  fill: string
  payload: { name: string; value: number; categoryId: string; color: string; budget: number }
  percent: number
}

function renderActiveShape(props: ShapeProps & { currencySymbol: string }) {
  const {
    cx,
    cy,
    innerRadius,
    outerRadius,
    startAngle,
    endAngle,
    fill,
    payload,
    percent,
    currencySymbol,
  } = props

  return (
    <g>
      <text x={cx} y={cy - 14} textAnchor="middle" fill="currentColor" className="text-sm font-semibold fill-foreground">
        {payload.name}
      </text>
      <text x={cx} y={cy + 6} textAnchor="middle" fill="currentColor" className="text-lg font-bold fill-foreground tabular-nums">
        {currencySymbol}{payload.value.toFixed(2)}
      </text>
      {payload.budget > 0 ? (
        <text x={cx} y={cy + 24} textAnchor="middle" fill="currentColor" className="text-[11px] fill-muted-foreground">
          {`of ${currencySymbol}${formatAmount(payload.budget)} budget`}
        </text>
      ) : (
        <text x={cx} y={cy + 24} textAnchor="middle" fill="currentColor" className="text-[11px] fill-muted-foreground">
          {`${(percent * 100).toFixed(0)}% of total`}
        </text>
      )}
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 6}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius - 4}
        outerRadius={innerRadius - 2}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
    </g>
  )
}

export function SpendingChart({
  expenses,
  categories,
  currencySymbol,
  onCategoryClick,
  activeCategoryId,
}: SpendingChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined)

  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c]))

  const data = categories
    .map((cat) => {
      const total = expenses
        .filter((e) => e.categoryId === cat.id)
        .reduce((sum, e) => sum + e.amount, 0)
      return {
        name: cat.name,
        value: total,
        categoryId: cat.id,
        color: cat.color,
        budget: cat.budget,
        icon: cat.icon,
      }
    })
    .filter((d) => d.value > 0)

  const total = data.reduce((s, d) => s + d.value, 0)

  const onPieEnter = useCallback((_: unknown, index: number) => {
    setActiveIndex(index)
  }, [])

  const onPieLeave = useCallback(() => {
    setActiveIndex(undefined)
  }, [])

  const handleClick = useCallback(
    (entry: { categoryId: string }) => {
      const clickedId = entry.categoryId
      onCategoryClick(activeCategoryId === clickedId ? null : clickedId)
    },
    [activeCategoryId, onCategoryClick]
  )

  if (data.length === 0) {
    return (
      <div className="rounded-xl border bg-card p-5">
        <h3 className="text-sm font-semibold text-foreground mb-3">Spending Breakdown</h3>
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          <p className="text-sm">Add expenses to see the chart</p>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl border bg-card p-5">
      <h3 className="text-sm font-semibold text-foreground mb-1">Spending Breakdown</h3>
      <p className="text-xs text-muted-foreground mb-3">Click a slice to filter transactions</p>

      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              activeIndex={activeIndex}
              activeShape={(props: unknown) =>
                renderActiveShape({ ...(props as ShapeProps), currencySymbol })
              }
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={95}
              paddingAngle={3}
              dataKey="value"
              onMouseEnter={onPieEnter}
              onMouseLeave={onPieLeave}
              onClick={(_, index) => handleClick(data[index])}
              className="cursor-pointer outline-none"
              stroke="none"
            >
              {data.map((entry) => (
                <Cell
                  key={entry.categoryId}
                  fill={entry.color}
                  opacity={activeCategoryId && activeCategoryId !== entry.categoryId ? 0.3 : 1}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-col gap-2 mt-2">
        {[...data].sort((a, b) => b.value - a.value).map((entry) => {
          const cat = categoryMap[entry.categoryId]
          const pct = total > 0 ? ((entry.value / total) * 100).toFixed(1) : "0"
          const isActive = activeCategoryId === entry.categoryId
          return (
            <button
              key={entry.categoryId}
              type="button"
              onClick={() => onCategoryClick(isActive ? null : entry.categoryId)}
              className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-secondary/60 ${
                isActive ? "bg-secondary/80" : ""
              } ${activeCategoryId && !isActive ? "opacity-40" : "opacity-100"}`}
            >
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: `color-mix(in oklch, ${entry.color} 15%, transparent)` }}
              >
                <CategoryIcon
                  icon={cat?.icon || "tag"}
                  className="h-3 w-3"
                  style={{ color: entry.color } as React.CSSProperties}
                />
              </span>
              <span className="flex-1 text-xs font-medium text-foreground truncate">
                {entry.name}
              </span>
              <span className="text-xs tabular-nums text-muted-foreground">{pct}%</span>
              <span className="text-xs font-semibold tabular-nums text-foreground">
                {currencySymbol}{formatAmount(entry.value)}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
