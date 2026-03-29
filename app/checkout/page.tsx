'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import {
  ArrowLeft,
  CreditCard,
  Banknote,
  Smartphone,
  Truck,
  Store,
  MapPin,
  CheckCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '@/components/cart-context';
import { useAuth } from '@/components/auth-context';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Spinner } from '@/components/ui/spinner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';

// Xarita komponentini dinamik import qilish (SSR muammolarini oldini olish uchun)
const LocationPicker = dynamic(() => import('@/components/location-picker'), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 items-center justify-center rounded-lg bg-secondary">
      <Spinner className="h-6 w-6" />
    </div>
  ),
});

type PaymentMethod = 'cash' | 'card' | 'payme' | 'click';
type DeliveryType = 'courier' | 'pickup';

const paymentMethods = [
  { id: 'cash' as const, label: 'Naqd pul', icon: Banknote },
  { id: 'card' as const, label: 'Karta', icon: CreditCard },
  { id: 'payme' as const, label: 'Payme', icon: Smartphone },
  { id: 'click' as const, label: 'Click', icon: Smartphone },
];

const deliveryTypes = [
  {
    id: 'courier' as const,
    label: 'Kuryer orqali',
    icon: Truck,
    description: 'Eshigingizgacha yetkazamiz',
  },
  {
    id: 'pickup' as const,
    label: "O'zim olaman",
    icon: Store,
    description: 'Kafeden olib ketish',
  },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, total, clearCart } = useCart();
  const { user } = useAuth();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('courier');
  const [address, setAddress] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push('/auth/login?redirect=/checkout');
    }
  }, [user, router]);

  useEffect(() => {
    if (cart.length === 0 && !showSuccess) {
      router.push('/cart');
    }
  }, [cart.length, showSuccess, router]);

  const handleLocationSelect = (lat: number, lng: number, addr: string) => {
    setLocation({ lat, lng });
    setAddress(addr);
    setShowMap(false);
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      toast.error('Iltimos, buyurtma berish uchun tizimga kiring');
      return;
    }

    if (deliveryType === 'courier' && !address) {
      toast.error('Iltimos, yetkazib berish manzilini tanlang');
      return;
    }

    setLoading(true);

    const supabase = createClient();

    // Buyurtmani yaratish
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        status: 'pending',
        payment_method: paymentMethod,
        delivery_type: deliveryType,
        delivery_address: deliveryType === 'courier' ? address : null,
        delivery_lat: location?.lat || null,
        delivery_lng: location?.lng || null,
        total_amount: total,
        notes: notes || null,
      })
      .select()
      .single();

    if (orderError || !order) {
      toast.error("Buyurtma berishda xatolik. Qaytadan urinib ko'ring.");
      setLoading(false);
      return;
    }

    // Buyurtma mahsulotlarini saqlash
    const orderItems = cart.map((item) => ({
      order_id: order.id,
      food_id: item.food.id,
      food_name: item.food.name,
      food_price: item.food.price,
      quantity: item.quantity,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) {
      toast.error('Buyurtma mahsulotlarini saqlashda xatolik');
      setLoading(false);
      return;
    }

    clearCart();
    setShowSuccess(true);
    setLoading(false);
  };

  if (!user) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  // Muvaffaqiyat oynasi
  if (showSuccess) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-success">
              <CheckCircle className="h-10 w-10 text-success-foreground" />
            </div>
            <h2 className="mt-4 text-2xl font-bold">Buyurtma qabul qilindi!</h2>
            <p className="mt-2 text-muted-foreground">
              Buyurtmangiz muvaffaqiyatli qabul qilindi. Holati haqida
              &quot;Buyurtmalarim&quot; sahifasida kuzating.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <Button onClick={() => router.push('/orders')}>
                Buyurtmalarimni ko&apos;rish
              </Button>
              <Button variant="outline" onClick={() => router.push('/')}>
                Xarid qilishni davom ettirish
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col pb-32">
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
          <h1 className="text-xl font-bold">Buyurtmani rasmiylashtirish</h1>
        </div>
      </header>

      <div className="mx-auto w-full max-w-2xl space-y-4 p-4">
        {/* Buyurtma xulosasi */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Buyurtma tarkibi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {cart.map((item) => (
              <div key={item.food.id} className="flex items-center gap-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                  <Image
                    src={item.food.image_url || '/placeholder-food.jpg'}
                    alt={item.food.name}
                    fill
                    className="object-cover"
                    sizes="48px"
                  />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{item.food.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.food.price.toLocaleString()} so&apos;m x{' '}
                    {item.quantity}
                  </p>
                </div>
                <p className="font-semibold">
                  {(item.food.price * item.quantity).toLocaleString()} so&apos;m
                </p>
              </div>
            ))}
            <div className="border-t border-border pt-3">
              <div className="flex items-center justify-between text-lg font-bold">
                <span>Jami</span>
                <span className="text-primary">
                  {total.toLocaleString()} so&apos;m
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Yetkazib berish turi */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Yetkazib berish usuli</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={deliveryType}
              onValueChange={(v) => setDeliveryType(v as DeliveryType)}
              className="space-y-3"
            >
              {deliveryTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <label
                    key={type.id}
                    className={`flex cursor-pointer items-center gap-4 rounded-lg border p-4 transition-colors ${
                      deliveryType === type.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:bg-secondary/50'
                    }`}
                  >
                    <RadioGroupItem value={type.id} />
                    <Icon className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="font-medium">{type.label}</p>
                      <p className="text-sm text-muted-foreground">
                        {type.description}
                      </p>
                    </div>
                  </label>
                );
              })}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Yetkazib berish manzili (kuryer tanlansa) */}
        {deliveryType === 'courier' && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Yetkazib berish manzili</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-border p-4 transition-colors hover:bg-secondary/50"
                onClick={() => setShowMap(true)}
              >
                <MapPin className="h-5 w-5 text-primary" />
                <div className="flex-1">
                  {address ? (
                    <p className="font-medium">{address}</p>
                  ) : (
                    <p className="text-muted-foreground">
                      Xaritadan manzilni tanlash uchun bosing
                    </p>
                  )}
                </div>
              </div>

              <Dialog open={showMap} onOpenChange={setShowMap}>
                <DialogContent className="max-h-[90vh] max-w-lg overflow-hidden p-0">
                  <DialogHeader className="p-4 pb-0">
                    <DialogTitle>Manzilni tanlang</DialogTitle>
                    <DialogDescription className="sr-only">
                      Xaritadan yetkazib berish manzilini belgilang
                    </DialogDescription>
                  </DialogHeader>
                  <div className="h-[400px] w-full">
                    <LocationPicker onSelect={handleLocationSelect} />
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        )}

        {/* To'lov usuli */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">To&apos;lov usuli</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={paymentMethod}
              onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}
              className="grid grid-cols-2 gap-3"
            >
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                return (
                  <label
                    key={method.id}
                    className={`flex cursor-pointer flex-col items-center gap-2 rounded-lg border p-4 transition-colors ${
                      paymentMethod === method.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:bg-secondary/50'
                    }`}
                  >
                    <RadioGroupItem value={method.id} className="sr-only" />
                    <Icon className="h-6 w-6 text-muted-foreground" />
                    <span className="text-sm font-medium">{method.label}</span>
                  </label>
                );
              })}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Izohlar */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Izohlar (ixtiyoriy)</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Buyurtma uchun qo'shimcha izohlar..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </CardContent>
        </Card>
      </div>

      {/* Buyurtma berish tugmasi */}
      <div className="fixed bottom-20 left-0 right-0 border-t border-border bg-card/95 p-4 backdrop-blur-md">
        <div className="mx-auto max-w-2xl">
          <Button
            size="lg"
            className="w-full"
            onClick={handlePlaceOrder}
            disabled={loading || (deliveryType === 'courier' && !address)}
          >
            {loading ? <Spinner className="mr-2 h-4 w-4" /> : null}
            {loading
              ? 'Buyurtma berilmoqda...'
              : `Buyurtmani tasdiqlash - ${total.toLocaleString()} so'm`}
          </Button>
        </div>
      </div>
    </div>
  );
}
