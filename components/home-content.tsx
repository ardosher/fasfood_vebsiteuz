"use client"

import { useState } from 'react'
import { Search, MapPin, Sun, Moon } from 'lucide-react'
import { useTheme } from 'next-themes'
import { FoodCategory, Food } from '@/lib/types'
import { CategoryTabs } from './category-tabs'
import { FoodCard } from './food-card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

interface HomeContentProps {
  categories: FoodCategory[]
  foods: Food[]
}

export function HomeContent({ categories, foods }: HomeContentProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const { theme, setTheme } = useTheme()

  const filteredFoods = foods.filter((food) => {
    const matchesCategory = !selectedCategory || food.category_id === selectedCategory
    const matchesSearch = !searchQuery || 
      food.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      food.description?.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  return (
    <div className="flex flex-col">
      {/* Sarlavha */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary">
              <span className="text-lg font-bold text-primary-foreground">T</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">TaomHub</h1>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                <span>Yetkazib berish</span>
              </div>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="rounded-full"
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Mavzuni almashtirish</span>
          </Button>
        </div>

        {/* Qidiruv */}
        <div className="px-4 pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Taom qidirish..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-full bg-secondary pl-10 pr-4"
            />
          </div>
        </div>

        {/* Kategoriyalar */}
        <CategoryTabs
          categories={categories}
          selectedCategory={selectedCategory}
          onSelect={setSelectedCategory}
        />
      </header>

      {/* Taomlar ro'yxati */}
      <section className="mx-auto w-full max-w-7xl px-4 py-4">
        {filteredFoods.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-lg font-medium text-muted-foreground">
              Taom topilmadi
            </p>
            <p className="text-sm text-muted-foreground">
              Qidiruv yoki kategoriya filtrini o&apos;zgartirib ko&apos;ring
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {filteredFoods.map((food) => (
              <FoodCard key={food.id} food={food} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
