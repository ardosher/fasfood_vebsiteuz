"use client"

import { useState } from 'react'
import { FoodCategory } from '@/lib/types'
import { cn } from '@/lib/utils'
import { 
  Beef, Pizza, Fish, Salad, Coffee, Cake, UtensilsCrossed
} from 'lucide-react'

interface CategoryTabsProps {
  categories: FoodCategory[]
  selectedCategory: string | null
  onSelect: (categoryId: string | null) => void
}

const categoryIcons: Record<string, React.ElementType> = {
  burger: Beef,
  pizza: Pizza,
  sushi: Fish,
  salad: Salad,
  drink: Coffee,
  dessert: Cake,
}

export function CategoryTabs({ categories, selectedCategory, onSelect }: CategoryTabsProps) {
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-3">
      <button
        onClick={() => onSelect(null)}
        className={cn(
          "flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all",
          selectedCategory === null
            ? "bg-primary text-primary-foreground shadow-md"
            : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
        )}
      >
        <UtensilsCrossed className="h-4 w-4" />
        All
      </button>
      
      {categories.map((category) => {
        const Icon = categoryIcons[category.icon || ''] || UtensilsCrossed
        const isSelected = selectedCategory === category.id
        
        return (
          <button
            key={category.id}
            onClick={() => onSelect(category.id)}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all",
              isSelected
                ? "bg-primary text-primary-foreground shadow-md"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            )}
          >
            <Icon className="h-4 w-4" />
            {category.name}
          </button>
        )
      })}
    </div>
  )
}
