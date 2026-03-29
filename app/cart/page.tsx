"use client"

import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react'
import { useCart } from '@/components/cart-context'
import { useAuth } from '@/components/auth-context'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export default function CartPage() {
  const router = useRouter()
  const { cart, addItem, removeItem, clearCart, total, itemCount } = useCart()
  const { user } = useAuth()

  const handleCheckout = () => {
    if (!user) {
      router.push('/auth/login?redirect=/checkout')
    } else {
      router.push('/checkout')
    }
  }

  if (cart.length === 0) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center px-4">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-secondary">
          <ShoppingBag className="h-12 w-12 text-muted-foreground" />
        </div>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Savatingiz bo&apos;sh</h2>
        <p className="mt-2 text-center text-muted-foreground">
          Mazali taomlarni qo&apos;shing
        </p>
        <Link href="/">
          <Button className="mt-6">Menyuni ko&apos;rish</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      {/* Sarlavha */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center gap-4 px-4 py-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="rounded-full"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-xl font-bold">Savatingiz</h1>
            <p className="text-sm text-muted-foreground">
              {itemCount} ta mahsulot
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearCart}
            className="text-destructive hover:text-destructive"
          >
            Tozalash
          </Button>
        </div>
      </header>

      {/* Savat mahsulotlari */}
      <div className="mx-auto w-full max-w-2xl space-y-3 p-4">
        {cart.map((item) => (
          <Card key={item.food.id} className="flex gap-3 p-3">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg">
              <Image
                src={item.food.image_url || '/placeholder-food.jpg'}
                alt={item.food.name}
                fill
                className="object-cover"
                sizes="80px"
              />
            </div>
            
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <h3 className="font-semibold text-foreground">{item.food.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {item.food.price.toLocaleString()} so&apos;m/dona
                </p>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="font-bold text-primary">
                  {(item.food.price * item.quantity).toLocaleString()} so&apos;m
                </span>
                
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 rounded-full"
                    onClick={() => removeItem(item.food.id)}
                  >
                    {item.quantity === 1 ? (
                      <Trash2 className="h-4 w-4 text-destructive" />
                    ) : (
                      <Minus className="h-4 w-4" />
                    )}
                  </Button>
                  <span className="w-6 text-center font-semibold">
                    {item.quantity}
                  </span>
                  <Button
                    variant="default"
                    size="icon"
                    className="h-8 w-8 rounded-full"
                    onClick={() => addItem(item.food)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Buyurtma berish */}
      <div className="fixed bottom-20 left-0 right-0 border-t border-border bg-card/95 p-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Jami</p>
            <p className="text-2xl font-bold text-foreground">{total.toLocaleString()} so&apos;m</p>
          </div>
          <Button
            size="lg"
            className="flex-1 max-w-xs"
            onClick={handleCheckout}
          >
            {user ? 'Buyurtma berish' : 'Kirish va buyurtma berish'}
          </Button>
        </div>
      </div>
    </div>
  )
}
