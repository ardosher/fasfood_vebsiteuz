"use client"

import { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeft, Clock, CheckCircle, ChefHat, Truck, Package, XCircle,
  MapPin, CreditCard
} from 'lucide-react'
import { useAuth } from '@/components/auth-context'
import { createClient } from '@/lib/supabase/client'
import type { Order, OrderItem } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'

const statusConfig = {
  pending: { 
    label: 'Kutilmoqda', 
    icon: Clock, 
    color: 'bg-warning text-warning-foreground',
    step: 0
  },
  accepted: { 
    label: 'Qabul qilindi', 
    icon: CheckCircle, 
    color: 'bg-primary text-primary-foreground',
    step: 1
  },
  preparing: { 
    label: 'Tayyorlanmoqda', 
    icon: ChefHat, 
    color: 'bg-accent text-accent-foreground',
    step: 2
  },
  on_the_way: { 
    label: 'Yo\'lda', 
    icon: Truck, 
    color: 'bg-chart-2 text-primary-foreground',
    step: 3
  },
  delivered: { 
    label: 'Yetkazildi', 
    icon: Package, 
    color: 'bg-success text-success-foreground',
    step: 4
  },
  rejected: { 
    label: 'Rad etildi', 
    icon: XCircle, 
    color: 'bg-destructive text-destructive-foreground',
    step: -1
  },
}

const statusSteps = ['pending', 'accepted', 'preparing', 'on_the_way', 'delivered']

interface OrderWithItems extends Order {
  order_items: OrderItem[]
}

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { user } = useAuth()
  const [order, setOrder] = useState<OrderWithItems | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }

    const fetchOrder = async () => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('id', id)
        .eq('user_id', user.id)
        .single()

      if (error || !data) {
        router.push('/orders')
        return
      }

      setOrder(data as OrderWithItems)
      setLoading(false)
    }

    fetchOrder()

    // Real-time yangilanishlar
    const supabase = createClient()
    const channel = supabase
      .channel(`order-${id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${id}`,
        },
        (payload) => {
          setOrder((prev) => prev ? { ...prev, ...payload.new } : null)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [id, user, router])

  if (loading || !order) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }

  const status = statusConfig[order.status]
  const StatusIcon = status.icon
  const currentStep = status.step

  return (
    <div className="flex flex-col pb-4">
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
            <h1 className="text-lg font-bold">Buyurtma tafsilotlari</h1>
            <p className="text-sm text-muted-foreground">
              #{order.id.slice(0, 8)}
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-2xl space-y-4 p-4">
        {/* Holat kartasi */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-center">
              <div className={`flex h-16 w-16 items-center justify-center rounded-full ${status.color}`}>
                <StatusIcon className="h-8 w-8" />
              </div>
            </div>
            <h2 className="mt-4 text-center text-xl font-bold">{status.label}</h2>
            
            {/* Progress bosqichlari */}
            {order.status !== 'rejected' && (
              <div className="mt-6">
                <div className="relative flex justify-between">
                  {statusSteps.map((step, index) => {
                    const stepConfig = statusConfig[step as keyof typeof statusConfig]
                    const StepIcon = stepConfig.icon
                    const isCompleted = index <= currentStep
                    const isCurrent = index === currentStep
                    
                    return (
                      <div key={step} className="flex flex-col items-center">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                            isCompleted
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-secondary text-muted-foreground'
                          } ${isCurrent ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                        >
                          <StepIcon className="h-4 w-4" />
                        </div>
                        <span className="mt-1 text-[10px] text-muted-foreground">
                          {stepConfig.label}
                        </span>
                      </div>
                    )
                  })}
                  
                  {/* Progress chizig'i */}
                  <div className="absolute left-0 right-0 top-4 -z-10 h-0.5 bg-secondary">
                    <div
                      className="h-full bg-primary transition-all duration-500"
                      style={{
                        width: `${(currentStep / (statusSteps.length - 1)) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Buyurtma mahsulotlari */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Buyurtma tarkibi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {order.order_items.map((item) => (
              <div key={item.id} className="flex justify-between">
                <div>
                  <p className="font-medium">{item.food_name}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.food_price.toLocaleString()} so&apos;m x {item.quantity}
                  </p>
                </div>
                <p className="font-semibold">
                  {(item.food_price * item.quantity).toLocaleString()} so&apos;m
                </p>
              </div>
            ))}
            <div className="border-t border-border pt-3">
              <div className="flex justify-between text-lg font-bold">
                <span>Jami</span>
                <span className="text-primary">{order.total_amount.toLocaleString()} so&apos;m</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Yetkazib berish ma'lumotlari */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Yetkazib berish ma&apos;lumotlari</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-medium">{order.delivery_type === 'courier' ? 'Kuryer orqali' : 'O\'zim olaman'}</p>
                {order.delivery_address && (
                  <p className="text-sm text-muted-foreground">
                    {order.delivery_address}
                  </p>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <CreditCard className="h-5 w-5 text-muted-foreground" />
              <p className="font-medium capitalize">
                {order.payment_method === 'cash' ? 'Naqd pul' : 
                 order.payment_method === 'card' ? 'Karta' : order.payment_method}
              </p>
            </div>

            {order.notes && (
              <div className="rounded-lg bg-secondary/50 p-3">
                <p className="text-sm font-medium">Izohlar:</p>
                <p className="text-sm text-muted-foreground">{order.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Buyurtma vaqti */}
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Buyurtma berildi</span>
              <span className="font-medium">
                {new Date(order.created_at).toLocaleString('uz-UZ')}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
