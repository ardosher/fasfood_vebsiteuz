'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  ChefHat,
  Truck,
  Package,
  XCircle,
  Bell,
  RefreshCw,
  Filter,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/components/auth-context';
import { createClient } from '@/lib/supabase/client';
import type { Order, OrderItem, Profile } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const statusConfig = {
  pending: {
    label: 'Kutilmoqda',
    icon: Clock,
    color: 'bg-warning text-warning-foreground',
  },
  accepted: {
    label: 'Qabul qilindi',
    icon: CheckCircle,
    color: 'bg-primary text-primary-foreground',
  },
  preparing: {
    label: 'Tayyorlanmoqda',
    icon: ChefHat,
    color: 'bg-accent text-accent-foreground',
  },
  on_the_way: {
    label: "Yo'lda",
    icon: Truck,
    color: 'bg-chart-2 text-primary-foreground',
  },
  delivered: {
    label: 'Yetkazildi',
    icon: Package,
    color: 'bg-success text-success-foreground',
  },
  rejected: {
    label: 'Rad etildi',
    icon: XCircle,
    color: 'bg-destructive text-destructive-foreground',
  },
};

interface OrderWithItems extends Order {
  order_items: OrderItem[];
  profiles?: Profile;
}

export default function AdminPage() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<string>('all');
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);

  const fetchOrders = async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*), profiles(*)')
      .order('created_at', { ascending: false });

    if (error) {
      toast.error('Buyurtmalarni yuklashda xatolik');
      return;
    }

    setOrders(data as OrderWithItems[]);
    setLoading(false);
  };

  useEffect(() => {
    if (authLoading) return;

    if (!user || !profile?.is_admin) {
      toast.error('Ruxsat berilmadi. Faqat adminlar uchun.');
      router.push('/');
      return;
    }

    fetchOrders();

    // Real-time obuna barcha buyurtmalar uchun
    const supabase = createClient();
    const channel = supabase
      .channel('admin-orders')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            toast.info('Yangi buyurtma keldi!');
            fetchOrders();
          } else if (payload.eventType === 'UPDATE') {
            // Faqat status o'zgarganda joined ma'lumotlarni yo'qotmaslik uchun qayta yuklash tavsiya etiladi
            fetchOrders();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, profile, authLoading, router]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
    toast.success('Buyurtmalar yangilandi');
  };

  const updateOrderStatus = async (
    orderId: string,
    newStatus: Order['status']
  ) => {
    setUpdatingOrder(orderId);

    const supabase = createClient();
    const { error } = await supabase
      .from('orders')
      .update({
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId);

    if (error) {
      toast.error('Buyurtmani yangilashda xatolik');
    } else {
      toast.success(`Buyurtma holati: ${statusConfig[newStatus].label}`);
    }

    setUpdatingOrder(null);
  };

  const filteredOrders = orders.filter((order) => {
    if (filter === 'all') return true;
    return order.status === filter;
  });

  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const activeCount = orders.filter((o) =>
    ['accepted', 'preparing', 'on_the_way'].includes(o.status)
  ).length;

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Sarlavha */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push('/account')}
            className="rounded-full"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-xl font-bold">Admin Panel</h1>
            <p className="text-sm text-muted-foreground">
              Buyurtmalarni boshqarish
            </p>
          </div>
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

      {/* Statistika */}
      <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-4 p-4 sm:grid-cols-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-warning/20">
                <Clock className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingCount}</p>
                <p className="text-xs text-muted-foreground">Kutilmoqda</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
                <ChefHat className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{activeCount}</p>
                <p className="text-xs text-muted-foreground">Faol</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success/20">
                <Package className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {orders.filter((o) => o.status === 'delivered').length}
                </p>
                <p className="text-xs text-muted-foreground">Yetkazildi</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
                <Bell className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{orders.length}</p>
                <p className="text-xs text-muted-foreground">Jami</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtr */}
      <div className="mx-auto w-full max-w-7xl px-4">
        <div className="flex items-center gap-3">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Barcha buyurtmalar</SelectItem>
              <SelectItem value="pending">Kutilmoqda</SelectItem>
              <SelectItem value="accepted">Qabul qilingan</SelectItem>
              <SelectItem value="preparing">Tayyorlanmoqda</SelectItem>
              <SelectItem value="on_the_way">Yo&apos;lda</SelectItem>
              <SelectItem value="delivered">Yetkazilgan</SelectItem>
              <SelectItem value="rejected">Rad etilgan</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Buyurtmalar ro'yxati */}
      <div className="mx-auto w-full max-w-7xl space-y-4 p-4">
        {filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">Buyurtmalar topilmadi</p>
            </CardContent>
          </Card>
        ) : (
          filteredOrders.map((order) => {
            const status = statusConfig[order.status];
            const StatusIcon = status.icon;

            return (
              <Card key={order.id}>
                <CardContent className="p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    {/* Buyurtma ma'lumotlari */}
                    <div className="flex-1 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className={status.color}>
                          <StatusIcon className="mr-1 h-3 w-3" />
                          {status.label}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          #{order.id.slice(0, 8)}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {new Date(order.created_at).toLocaleString('uz-UZ')}
                        </span>
                      </div>

                      {/* Mijoz */}
                      <div className="text-sm">
                        <span className="font-medium">Mijoz: </span>
                        <span className="text-muted-foreground">
                          {order.profiles?.full_name ||
                            order.profiles?.email ||
                            "Noma'lum"}
                        </span>
                        {order.profiles?.phone && (
                          <span className="ml-2 text-muted-foreground">
                            ({order.profiles.phone})
                          </span>
                        )}
                      </div>

                      {/* Mahsulotlar */}
                      <div className="space-y-1">
                        {order.order_items.map((item) => (
                          <div key={item.id} className="text-sm">
                            <span className="font-medium">
                              {item.quantity}x
                            </span>{' '}
                            <span>{item.food_name}</span>
                            <span className="text-muted-foreground ml-2">
                              {(
                                item.food_price * item.quantity
                              ).toLocaleString()}{' '}
                              so&apos;m
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Yetkazib berish */}
                      <div className="text-sm">
                        <span className="font-medium">
                          {order.delivery_type === 'courier'
                            ? 'Yetkazib berish'
                            : 'Olib ketish'}
                        </span>
                        {order.delivery_address && (
                          <span className="text-muted-foreground">
                            {' '}
                            - {order.delivery_address}
                          </span>
                        )}
                      </div>

                      {order.notes && (
                        <div className="rounded bg-secondary/50 p-2 text-sm">
                          <span className="font-medium">Izoh: </span>
                          {order.notes}
                        </div>
                      )}

                      <div className="text-lg font-bold text-primary">
                        Jami: {order.total_amount.toLocaleString()} so&apos;m
                      </div>
                    </div>

                    {/* Amallar */}
                    <div className="flex flex-wrap gap-2 sm:flex-col">
                      {order.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() =>
                              updateOrderStatus(order.id, 'accepted')
                            }
                            disabled={updatingOrder === order.id}
                          >
                            {updatingOrder === order.id ? (
                              <Spinner className="mr-2 h-4 w-4" />
                            ) : (
                              <CheckCircle className="mr-2 h-4 w-4" />
                            )}
                            Qabul qilish
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                              updateOrderStatus(order.id, 'rejected')
                            }
                            disabled={updatingOrder === order.id}
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            Rad etish
                          </Button>
                        </>
                      )}
                      {order.status === 'accepted' && (
                        <Button
                          size="sm"
                          onClick={() =>
                            updateOrderStatus(order.id, 'preparing')
                          }
                          disabled={updatingOrder === order.id}
                        >
                          <ChefHat className="mr-2 h-4 w-4" />
                          Tayyorlashni boshlash
                        </Button>
                      )}
                      {order.status === 'preparing' && (
                        <Button
                          size="sm"
                          onClick={() =>
                            updateOrderStatus(
                              order.id,
                              order.delivery_type === 'courier'
                                ? 'on_the_way'
                                : 'delivered'
                            )
                          }
                          disabled={updatingOrder === order.id}
                        >
                          {order.delivery_type === 'courier' ? (
                            <>
                              <Truck className="mr-2 h-4 w-4" />
                              Kuryerga berish
                            </>
                          ) : (
                            <>
                              <Package className="mr-2 h-4 w-4" />
                              Tayyor
                            </>
                          )}
                        </Button>
                      )}
                      {order.status === 'on_the_way' && (
                        <Button
                          size="sm"
                          onClick={() =>
                            updateOrderStatus(order.id, 'delivered')
                          }
                          disabled={updatingOrder === order.id}
                        >
                          <Package className="mr-2 h-4 w-4" />
                          Yetkazildi
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
