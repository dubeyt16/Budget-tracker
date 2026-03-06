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
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Plus } from "lucide-react"
import { CURRENCIES, ACCOUNT_COLORS } from "@/lib/budget-types"
import { cn } from "@/lib/utils"

interface AddAccountDialogProps {
  onAdd: (name: string, currencyCode: string, color: string) => void
  existingAccountsCount: number
}

export function AddAccountDialog({ onAdd, existingAccountsCount }: AddAccountDialogProps) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [currencyCode, setCurrencyCode] = useState("USD")
  const [color, setColor] = useState(ACCOUNT_COLORS[0])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return

    onAdd(name.trim(), currencyCode, color)
    setName("")
    setCurrencyCode("USD")
    setColor(ACCOUNT_COLORS[existingAccountsCount % ACCOUNT_COLORS.length])
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" />
          Add Account
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Add New Account</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="account-name">Account Name</Label>
            <Input
              id="account-name"
              placeholder="e.g., USD Subscriptions"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="account-currency">Currency</Label>
            <Select value={currencyCode} onValueChange={setCurrencyCode}>
              <SelectTrigger id="account-currency">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CURRENCIES.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    {c.symbol} {c.name} ({c.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {ACCOUNT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={cn(
                    "h-8 w-8 rounded-full transition-all",
                    color === c ? "ring-2 ring-offset-2 ring-foreground" : "hover:scale-110"
                  )}
                  style={{ backgroundColor: c }}
                  aria-label={`Select color`}
                />
              ))}
            </div>
          </div>

          <Button type="submit" className="mt-2">
            Add Account
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
