"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { CategoryIcon } from "@/components/category-icon"
import { CalendarIcon } from "lucide-react"
import type { Category } from "@/lib/budget-types"
import { cn } from "@/lib/utils"

export function AddExpenseForm({
  categories,
  currencySymbol,
  onAdd,
  addCategoryButton,
}: {
  categories: Category[]
  currencySymbol: string
  addCategoryButton?: React.ReactNode
  onAdd: (expense: {
    amount: number
    description: string
    categoryId: string
    date: Date
    isRecurring?: boolean
    recurrence?: "monthly"
  }) => void
}) {
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [selectedCategory, setSelectedCategory] = useState(categories[0]?.id || "")
  const [date, setDate] = useState<Date>(new Date())
  const [isRecurring, setIsRecurring] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsed = parseFloat(amount)
    if (!parsed || parsed <= 0 || !selectedCategory) return
    const rounded = Math.round(parsed * 100) / 100

    onAdd({
      amount: rounded,
      description: description.trim() || "Untitled expense",
      categoryId: selectedCategory,
      date,
      isRecurring: isRecurring || undefined,
      recurrence: isRecurring ? "monthly" : undefined,
    })
    setAmount("")
    setDescription("")
    setDate(new Date())
    setIsRecurring(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="amount" className="text-sm font-medium text-foreground">
            Amount
          </Label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
              {currencySymbol}
            </span>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="pl-7 h-11 text-base"
              required
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label className="text-sm font-medium text-foreground">Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "h-11 w-full justify-start text-left font-normal",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? date.toLocaleDateString("en-GB") : "Select date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(d) => d && setDate(d)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description" className="text-sm font-medium text-foreground">
          Description
        </Label>
        <Input
          id="description"
          placeholder="What was this for?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="h-11"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label className="text-sm font-medium text-foreground">Category</Label>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-lg border-2 p-3 text-xs font-medium transition-all",
                selectedCategory === cat.id
                  ? "border-primary bg-primary/5 text-foreground"
                  : "border-transparent bg-secondary/50 text-muted-foreground hover:bg-secondary"
              )}
            >
              <span
                className="flex h-9 w-9 items-center justify-center rounded-full"
                style={{ backgroundColor: `color-mix(in oklch, ${cat.color} 15%, transparent)` }}
              >
                <CategoryIcon icon={cat.icon} className="h-4 w-4" style={{ color: cat.color } as React.CSSProperties} />
              </span>
              <span className="truncate max-w-full">{cat.name}</span>
            </button>
          ))}
        </div>
        {addCategoryButton && (
          <div className="mt-2">
            {addCategoryButton}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          id="recurring-monthly"
          type="checkbox"
          className="h-4 w-4 rounded border border-input"
          checked={isRecurring}
          onChange={(e) => setIsRecurring(e.target.checked)}
        />
        <Label htmlFor="recurring-monthly" className="text-sm text-foreground">
          Make this a recurring monthly expense
        </Label>
      </div>

      <Button type="submit" size="lg" className="mt-1 font-semibold">
        Add Expense
      </Button>
    </form>
  )
}
