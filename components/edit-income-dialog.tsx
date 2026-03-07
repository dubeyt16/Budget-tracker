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
import { cn, formatAmount } from "@/lib/utils"
import type { Income, IncomeSource } from "@/lib/budget-types"

interface EditIncomeDialogProps {
  income: Income | null
  sources: IncomeSource[]
  currencySymbol: string
  onSave: (income: Income) => void
  onClose: () => void
}

export function EditIncomeDialog({
  income,
  sources,
  currencySymbol,
  onSave,
  onClose,
}: EditIncomeDialogProps) {
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [sourceId, setSourceId] = useState("")
  const [date, setDate] = useState<Date | undefined>(undefined)

  useEffect(() => {
    if (income) {
      setAmount(formatAmount(income.amount))
      setDescription(income.description)
      setSourceId(income.sourceId)
      setDate(new Date(income.date))
    }
  }, [income])

  if (!income) return null

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsedAmount = parseFloat(amount)
    if (!parsedAmount || parsedAmount <= 0 || !sourceId || !date) return
    const roundedAmount = Math.round(parsedAmount * 100) / 100

    onSave({
      ...income,
      amount: roundedAmount,
      description:
        description.trim() ||
        sources.find((s) => s.id === sourceId)?.name ||
        "Income",
      sourceId,
      date: date.toISOString(),
    })
    onClose()
  }

  return (
    <Dialog open={!!income} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Income</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-income-amount">Amount</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                {currencySymbol}
              </span>
              <Input
                id="edit-income-amount"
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
            <Label htmlFor="edit-income-description">Description</Label>
            <Input
              id="edit-income-description"
              placeholder="What was this income for?"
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
            <Label>Source</Label>
            <div className="grid grid-cols-3 gap-2">
              {sources.map((source) => (
                <button
                  key={source.id}
                  type="button"
                  onClick={() => setSourceId(source.id)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-lg border-2 p-2.5 text-xs font-medium transition-all",
                    sourceId === source.id
                      ? "border-primary bg-primary/5 text-foreground"
                      : "border-transparent bg-secondary/50 text-muted-foreground hover:bg-secondary"
                  )}
                >
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: `color-mix(in oklch, ${source.color} 15%, transparent)`,
                    }}
                  >
                    <CategoryIcon
                      icon={source.icon}
                      className="h-4 w-4"
                      style={{ color: source.color }}
                    />
                  </span>
                  <span className="truncate max-w-full text-[11px]">
                    {source.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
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

