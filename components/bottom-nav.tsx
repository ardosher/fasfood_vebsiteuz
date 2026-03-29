"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, ShoppingCart, ClipboardList, User } from 'lucide-react'
import { useCart } from './cart-context'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/', icon: Home, label: 'Bosh sahifa' },
  { href: '/cart', icon: ShoppingCart, label: 'Savat' },
  { href: '/orders', icon: ClipboardList, label: 'Buyurtmalar' },
  { href: '/account', icon: User, label: 'Profil' },
]

export function BottomNav() {
  const pathname = usePathname()
  const { itemCount } = useCart()

  // Admin sahifalarida pastki navigatsiyani yashirish
  if (pathname.startsWith('/admin')) {
    return null
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-md safe-area-pb">
      <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href || 
            (item.href !== '/' && pathname.startsWith(item.href))
          const Icon = item.icon
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-3 py-2 transition-colors relative",
                isActive 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div className="relative">
                <Icon className="h-5 w-5" />
                {item.href === '/cart' && itemCount > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                    {itemCount > 99 ? '99+' : itemCount}
                  </span>
                )}
              </div>
              <span className="text-xs font-medium">{item.label}</span>
              {isActive && (
                <span className="absolute -bottom-2 h-0.5 w-8 rounded-full bg-primary" />
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
