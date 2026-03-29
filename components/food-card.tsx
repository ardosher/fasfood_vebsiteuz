"use client"

import Image from 'next/image'
import { Plus, Minus } from 'lucide-react'
import { Food } from '@/lib/types'
import { useCart } from './cart-context'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface FoodCardProps {
  food: Food
}

export function FoodCard({ food }: FoodCardProps) {
  const { cart, addItem, removeItem } = useCart()
  
  const cartItem = cart.find(item => item.food.id === food.id)
  const quantity = cartItem?.quantity || 0

  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={food.image_url || '/placeholder-food.jpg'}
          alt={food.name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
        {!food.is_available && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80">
            <span className="font-semibold text-muted-foreground">Mavjud emas</span>
          </div>
        )}
      </div>
      
      <div className="flex flex-col gap-2 p-3">
        <h3 className="line-clamp-1 text-sm font-semibold text-foreground sm:text-base">
          {food.name}
        </h3>
        
        {food.description && (
          <p className="line-clamp-2 text-xs text-muted-foreground sm:text-sm">
            {food.description}
          </p>
        )}
        
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-base font-bold text-primary sm:text-lg">
            {food.price.toLocaleString()} so&apos;m
          </span>
          
          {food.is_available && (
            <div className="flex items-center gap-1">
              {quantity > 0 ? (
                <>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7 rounded-full"
                    onClick={() => removeItem(food.id)}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-6 text-center text-sm font-semibold">
                    {quantity}
                  </span>
                  <Button
                    variant="default"
                    size="icon"
                    className="h-7 w-7 rounded-full"
                    onClick={() => addItem(food)}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </>
              ) : (
                <Button
                  variant="default"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  onClick={() => addItem(food)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
