"use client"

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { CURRENCIES } from "@/lib/budget-types"
import type { Account } from "@/lib/budget-types"
import { Banknote } from "lucide-react"

interface CurrencySymbolSwitcherProps {
  account: Account | null
  accounts: Account[]
  onUpdateAccount: (accountId: string, displaySymbol: string | undefined) => void
}

export function CurrencySymbolSwitcher({
  account,
  accounts,
  onUpdateAccount,
}: CurrencySymbolSwitcherProps) {
  if (!account) return null

  const currentSymbol = account.displaySymbol ?? CURRENCIES.find((c) => c.code === account.currencyCode)?.symbol ?? "$"

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5 h-9">
          <Banknote className="h-3.5 w-3.5" />
          {currentSymbol}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="start">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium">Display symbol</p>
          <p className="text-xs text-muted-foreground rounded-md bg-muted/50 p-2 border border-amber-500/30">
            Warning: Amounts will not be converted. Only the display symbol will change.
          </p>
          <Select
            value={
              account.displaySymbol
                ? CURRENCIES.find((c) => c.symbol === account.displaySymbol)?.code ?? account.currencyCode
                : account.currencyCode
            }
            onValueChange={(code) => {
              const currency = CURRENCIES.find((c) => c.code === code)
              const defaultSymbol = CURRENCIES.find((c) => c.code === account.currencyCode)?.symbol
              onUpdateAccount(account.id, currency?.symbol === defaultSymbol ? undefined : currency?.symbol)
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select symbol" />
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
        </div>
      </PopoverContent>
    </Popover>
  )
}
