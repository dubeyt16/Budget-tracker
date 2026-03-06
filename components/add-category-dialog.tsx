"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus } from "lucide-react"
import { CUSTOM_CATEGORY_COLORS } from "@/lib/budget-types"
import { cn } from "@/lib/utils"

export function AddCategoryDialog({
  onAdd,
  currencySymbol,
}: {
  onAdd: (name: string, color: string, budget: number) => void
  currencySymbol: string
}) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [budget, setBudget] = useState("")
  const [selectedColor, setSelectedColor] = useState(CUSTOM_CATEGORY_COLORS[0])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const parsed = parseFloat(budget)
    const rounded = Number.isNaN(parsed) ? 0 : Math.round(parsed * 100) / 100
    onAdd(name.trim(), selectedColor, rounded)
    setName("")
    setBudget("")
    setSelectedColor(CUSTOM_CATEGORY_COLORS[0])
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Plus className="h-4 w-4" />
          New Category
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a Category</DialogTitle>
          <DialogDescription>
            Add a custom category to organize your expenses.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="cat-name">Category Name</Label>
            <Input
              id="cat-name"
              placeholder="e.g. Entertainment"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11"
              required
              maxLength={24}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="cat-budget">Monthly Budget (optional)</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                {currencySymbol}
              </span>
              <Input
                id="cat-budget"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="pl-7 h-11"
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label>Color</Label>
            <div className="flex gap-2 flex-wrap">
              {CUSTOM_CATEGORY_COLORS.map((color) => (
                <button
                  type="button"
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={cn(
                    "h-9 w-9 rounded-full border-2 transition-all",
                    selectedColor === color
                      ? "border-foreground scale-110"
                      : "border-transparent"
                  )}
                  style={{ backgroundColor: color }}
                  aria-label={`Select color ${color}`}
                />
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" className="font-semibold">
              Create Category
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
