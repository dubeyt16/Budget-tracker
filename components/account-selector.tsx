"use client"

import { CategoryIcon } from "@/components/category-icon"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CURRENCIES } from "@/lib/budget-types"
import type { Account } from "@/lib/budget-types"
import { Star } from "lucide-react"

interface AccountSelectorProps {
  accounts: Account[]
  value: string
  onChange: (accountId: string) => void
  showAll?: boolean
}

export function AccountSelector({ accounts, value, onChange, showAll = false }: AccountSelectorProps) {
  const getCurrencySymbol = (account: Account) =>
    account.displaySymbol ?? CURRENCIES.find((c) => c.code === account.currencyCode)?.symbol ?? account.currencyCode

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Select account" />
      </SelectTrigger>
      <SelectContent>
        {showAll && (
          <SelectItem value="all">
            <span className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-secondary">
                <CategoryIcon icon="wallet" className="h-3 w-3 text-muted-foreground" />
              </span>
              All Accounts
            </span>
          </SelectItem>
        )}
        {accounts.map((account) => (
          <SelectItem key={account.id} value={account.id}>
            <span className="flex items-center gap-2">
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full"
                style={{ backgroundColor: `color-mix(in oklch, ${account.color} 20%, transparent)` }}
              >
                <CategoryIcon
                  icon={account.icon}
                  className="h-3 w-3"
                  style={{ color: account.color }}
                />
              </span>
              <span className="truncate">{account.name}</span>
              <span className="text-muted-foreground text-xs">{getCurrencySymbol(account)}</span>
              {account.isPrimary && <Star className="h-3 w-3 text-amber-500 fill-amber-500" />}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
