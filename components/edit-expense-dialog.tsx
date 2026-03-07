"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Calendar } from "@/components/ui/calendar"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { CategoryIcon } from "@/components/category-icon"
import { CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Expense, Category } from "@/lib/budget-types"

interface EditExpenseDialogProps {
  expense: Expense | null
  categories: Category[]
  currencySymbol: string
  onSave: (expense: Expense) => void
  onClose: () => void
}

export function EditExpenseDialog({
  expense,
  categories,
  currencySymbol,
  onSave,
  onClose,
}: EditExpenseDialogProps) {
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [date, setDate] = useState<Date | undefined>(undefined)

  useEffect(() => {
    if (expense) {
      setAmount(formatAmount(expense.amount))
      setDescription(expense.description)
      setCategoryId(expense.categoryId)
      setDate(new Date(expense.date))
    }
  }, [expense])

  if (!expense) return null

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsedAmount = parseFloat(amount)
    if (!parsedAmount || parsedAmount <= 0 || !categoryId || !date) return
    const roundedAmount = Math.round(parsedAmount * 100) / 100

    onSave({
      ...expense,
      amount: roundedAmount,
      description: description.trim() || "Untitled expense",
      categoryId,
      date: date.toISOString(),
    })
    onClose()
  }

  return (
    <Dialog open={!!expense} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Expense</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-amount">Amount</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                {currencySymbol}
              </span>
              <Input
                id="edit-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-7 h-11"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-description">Description</Label>
            <Input
              id="edit-description"
              placeholder="What was this for?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="h-11"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label>Date</Label>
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
                  onSelect={setDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Category</Label>
            <div className="grid grid-cols-3 gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(cat.id)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-lg border-2 p-2.5 text-xs font-medium transition-all",
                    categoryId === cat.id
                      ? "border-primary bg-primary/5 text-foreground"
                      : "border-transparent bg-secondary/50 text-muted-foreground hover:bg-secondary"
                  )}
                >
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full"
                    style={{ backgroundColor: `color-mix(in oklch, ${cat.color} 15%, transparent)` }}
                  >
                    <CategoryIcon icon={cat.icon} className="h-4 w-4" style={{ color: cat.color }} />
                  </span>
                  <span className="truncate max-w-full text-[11px]">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 mt-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              Save Changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
