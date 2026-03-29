export interface Profile {
  id: string
  email: string
  phone: string | null
  full_name: string | null
  is_admin: boolean
  created_at: string
  updated_at: string
}

export interface FoodCategory {
  id: string
  name: string
  icon: string | null
  created_at: string
}

export interface Food {
  id: string
  category_id: string | null
  name: string
  description: string | null
  price: number
  image_url: string | null
  is_available: boolean
  created_at: string
}

export interface Order {
  id: string
  user_id: string
  status: 'pending' | 'accepted' | 'preparing' | 'on_the_way' | 'delivered' | 'rejected'
  payment_method: 'cash' | 'card' | 'payme' | 'click'
  delivery_type: 'courier' | 'pickup'
  delivery_address: string | null
  delivery_lat: number | null
  delivery_lng: number | null
  total_amount: number
  notes: string | null
  created_at: string
  updated_at: string
}

export interface OrderItem {
  id: string
  order_id: string
  food_id: string
  food_name: string
  food_price: number
  quantity: number
  created_at: string
}

export interface CartItem {
  food: Food
  quantity: number
}
