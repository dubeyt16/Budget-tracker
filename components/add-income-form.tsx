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
import { cn } from "@/lib/utils"
import type { IncomeSource } from "@/lib/budget-types"

interface AddIncomeFormProps {
  sources: IncomeSource[]
  currencySymbol: string
  onAdd: (data: { amount: number; description: string; sourceId: string; date: Date }) => void
  addIncomeSourceButton?: React.ReactNode
}

export function AddIncomeForm({ sources, currencySymbol, onAdd, addIncomeSourceButton }: AddIncomeFormProps) {
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [sourceId, setSourceId] = useState(sources[0]?.id || "")
  const [date, setDate] = useState<Date>(new Date())

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsedAmount = parseFloat(amount)
    if (!parsedAmount || parsedAmount <= 0 || !sourceId) return
    const roundedAmount = Math.round(parsedAmount * 100) / 100

    onAdd({
      amount: roundedAmount,
      description: description.trim() || sources.find((s) => s.id === sourceId)?.name || "Income",
      sourceId,
      date,
    })

    setAmount("")
    setDescription("")
    setDate(new Date())
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label className="text-xs font-medium text-muted-foreground">Amount</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
              {currencySymbol}
            </span>
            <Input
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="pl-8 text-lg font-medium h-12"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label className="text-xs font-medium text-muted-foreground">Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "h-12 w-full justify-start text-left font-normal",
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
        <Label className="text-xs font-medium text-muted-foreground">Description (optional)</Label>
        <Input
          type="text"
          placeholder="e.g., March salary"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="h-10"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label className="text-xs font-medium text-muted-foreground">Source</Label>
        <div className="grid grid-cols-2 gap-2">
          {sources.map((source) => (
            <button
              type="button"
              key={source.id}
              onClick={() => setSourceId(source.id)}
              className={cn(
                "flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left transition-all",
                sourceId === source.id
                  ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                  : "border-border hover:border-primary/40 hover:bg-secondary/50"
              )}
            >
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full"
                style={{ backgroundColor: `color-mix(in oklch, ${source.color} 15%, transparent)` }}
              >
                <CategoryIcon
                  icon={source.icon}
                  className="h-4 w-4"
                  style={{ color: source.color }}
                />
              </span>
              <span className="text-sm font-medium text-foreground">{source.name}</span>
            </button>
          ))}
        </div>
        {addIncomeSourceButton && (
          <div className="mt-2">
            {addIncomeSourceButton}
          </div>
        )}
      </div>

      <Button type="submit" className="h-11 mt-2" disabled={!amount || !sourceId}>
        Add Income
      </Button>
    </form>
  )
}
