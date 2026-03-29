'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Clock,
  CheckCircle,
  ChefHat,
  Truck,
  Package,
  XCircle,
  ShoppingBag,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/components/auth-context';
import { createClient } from '@/lib/supabase/client';
import type { Order, OrderItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';

const statusConfig = {
  pending: {
    label: 'Kutilmoqda',
    icon: Clock,
    color: 'bg-warning text-warning-foreground',
    description: 'Restoran qabul qilishini kutmoqda',
  },
  accepted: {
    label: 'Qabul qilindi',
    icon: CheckCircle,
    color: 'bg-primary text-primary-foreground',
    description: 'Restoran buyurtmangizni qabul qildi',
  },
  preparing: {
    label: 'Tayyorlanmoqda',
    icon: ChefHat,
    color: 'bg-accent text-accent-foreground',
    description: 'Taomingiz tayyorlanmoqda',
  },
  on_the_way: {
    label: "Yo'lda",
    icon: Truck,
    color: 'bg-chart-2 text-primary-foreground',
    description: "Kuryer yo'lda",
  },
  delivered: {
    label: 'Yetkazildi',
    icon: Package,
    color: 'bg-success text-success-foreground',
    description: 'Buyurtma yakunlandi',
  },
  rejected: {
    label: 'Rad etildi',
    icon: XCircle,
    color: 'bg-destructive text-destructive-foreground',
    description: 'Buyurtma rad etildi',
  },
};

interface OrderWithItems extends Order {
  order_items: OrderItem[];
}

export default function OrdersPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = async () => {
    if (!user) return;

    const supabase = createClient();
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      toast.error('Buyurtmalarni yuklashda xatolik');
      return;
    }

    setOrders(data as OrderWithItems[]);
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      fetchOrders();

      // Real-time obuna
      const supabase = createClient();
      const channel = supabase
        .channel('orders-updates')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'orders',
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            if (payload.eventType === 'UPDATE') {
              setOrders((prev) =>
                prev.map((order) =>
                  order.id === payload.new.id
                    ? { ...order, ...payload.new }
                    : order
                )
              );
              const newStatus = (payload.new as Order).status;
              if (statusConfig[newStatus]) {
                toast.info(
                  `Buyurtma holati yangilandi: ${statusConfig[newStatus].label}`
                );
              }
            } else if (payload.eventType === 'INSERT') {
              fetchOrders();
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
    toast.success('Buyurtmalar yangilandi');
  };

  if (authLoading) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center px-4">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-secondary">
          <ShoppingBag className="h-12 w-12 text-muted-foreground" />
        </div>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          Buyurtmalarni ko&apos;rish uchun kiring
        </h2>
        <p className="mt-2 text-center text-muted-foreground">
          Buyurtmalaringizni kuzating va tarixni ko&apos;ring
        </p>
        <Link href="/auth/login?redirect=/orders">
          <Button className="mt-6">Kirish</Button>
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center px-4">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-secondary">
          <ShoppingBag className="h-12 w-12 text-muted-foreground" />
        </div>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          Buyurtmalar yo&apos;q
        </h2>
        <p className="mt-2 text-center text-muted-foreground">
          Buyurtmalar tarixingiz bu yerda ko&apos;rinadi
        </p>
        <Link href="/">
          <Button className="mt-6">Buyurtma berish</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* Sarlavha */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-4">
          <h1 className="text-xl font-bold">Mening buyurtmalarim</h1>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw
              className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`}
            />
          </Button>
        </div>
      </header>

      {/* Buyurtmalar ro'yxati */}
      <div className="mx-auto w-full max-w-2xl space-y-4 p-4">
        {orders.map((order) => {
          const status = statusConfig[order.status];
          const StatusIcon = status.icon;
          const itemsPreview = order.order_items.slice(0, 3);
          const moreItems = order.order_items.length - 3;

          return (
            <Card key={order.id} className="overflow-hidden">
              <CardContent className="p-4">
                {/* Sarlavha */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Badge className={status.color}>
                        <StatusIcon className="mr-1 h-3 w-3" />
                        {status.label}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {status.description}
                    </p>
                  </div>
                  <p className="text-lg font-bold text-primary">
                    {order.total_amount.toLocaleString()} so&apos;m
                  </p>
                </div>

                {/* Mahsulotlar ko'rinishi */}
                <div className="mt-4 space-y-1">
                  {itemsPreview.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {item.quantity}x {item.food_name}
                      </span>
                      <span>
                        {(item.food_price * item.quantity).toLocaleString()}{' '}
                        so&apos;m
                      </span>
                    </div>
                  ))}
                  {moreItems > 0 && (
                    <p className="text-sm text-muted-foreground">
                      +{moreItems} ta mahsulot
                    </p>
                  )}
                </div>

                {/* Pastki qism */}
                <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                  <div className="text-xs text-muted-foreground">
                    <p>
                      {new Date(order.created_at).toLocaleDateString('uz-UZ')}
                    </p>
                    <p className="capitalize">
                      {order.delivery_type === 'courier'
                        ? 'Yetkazib berish'
                        : 'Olib ketish'}{' '}
                      |{' '}
                      {order.payment_method === 'cash'
                        ? 'Naqd'
                        : order.payment_method}
                    </p>
                  </div>
                  <Link href={`/orders/${order.id}`}>
                    <Button variant="ghost" size="sm">
                      Batafsil
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
