import { createClient } from '@/lib/supabase/server'
import { HomeContent } from '@/components/home-content'
import type { Food, FoodCategory } from '@/lib/types'

export const revalidate = 60

export default async function HomePage() {
  const supabase = await createClient()

  const [categoriesResult, foodsResult] = await Promise.all([
    supabase.from('food_categories').select('*').order('name'),
    supabase.from('foods').select('*').eq('is_available', true).order('name'),
  ])

  const categories = (categoriesResult.data || []) as FoodCategory[]
  const foods = (foodsResult.data || []) as Food[]

  return <HomeContent categories={categories} foods={foods} />
}
