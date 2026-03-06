"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CURRENCIES } from "@/lib/budget-types"

export function CurrencySelector({
  value,
  onChange,
}: {
  value: string
  onChange: (code: string) => void
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[120px] h-9" aria-label="Select currency">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {CURRENCIES.map((c) => (
          <SelectItem key={c.code} value={c.code}>
            <span className="font-medium">{c.symbol}</span>{" "}
            <span className="text-muted-foreground">{c.code}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
