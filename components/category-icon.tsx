import {
  Utensils,
  Car,
  Home,
  CakeSlice,
  Box,
  Tag,
  Briefcase,
  Wallet,
  Laptop,
  Coins,
  CreditCard,
  Landmark,
  PiggyBank,
  Building2,
} from "lucide-react"

const iconMap: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  utensils: Utensils,
  car: Car,
  home: Home,
  "cake-slice": CakeSlice,
  box: Box,
  tag: Tag,
  briefcase: Briefcase,
  wallet: Wallet,
  laptop: Laptop,
  coins: Coins,
  "credit-card": CreditCard,
  landmark: Landmark,
  "piggy-bank": PiggyBank,
  building: Building2,
}

export function CategoryIcon({
  icon,
  className,
  style,
}: {
  icon: string
  className?: string
  style?: React.CSSProperties
}) {
  const Icon = iconMap[icon] || Tag
  return <Icon className={className} style={style} />
}
