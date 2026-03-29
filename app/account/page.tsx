"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  User, Mail, Phone, LogOut, Settings, Shield, 
  ChevronRight, Moon, Sun, Edit2
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { toast } from 'sonner'
import { useAuth } from '@/components/auth-context'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

export default function AccountPage() {
  const router = useRouter()
  const { user, profile, loading, signOut, refreshProfile } = useAuth()
  const { theme, setTheme } = useTheme()
  
  const [editOpen, setEditOpen] = useState(false)
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [phone, setPhone] = useState(profile?.phone || '')
  const [saving, setSaving] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    toast.success('Tizimdan chiqdingiz')
    router.push('/')
  }

  const handleSaveProfile = async () => {
    if (!user) return
    
    setSaving(true)
    const supabase = createClient()
    
    const { error } = await supabase
      .from('profiles')
      .update({ 
        full_name: fullName, 
        phone: phone,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id)

    if (error) {
      toast.error('Profilni yangilashda xatolik')
    } else {
      toast.success('Profil yangilandi!')
      await refreshProfile()
      setEditOpen(false)
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center px-4">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-secondary">
          <User className="h-12 w-12 text-muted-foreground" />
        </div>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Tizimga kirmagansiz</h2>
        <p className="mt-2 text-center text-muted-foreground">
          Hisobingiz va buyurtmalar tarixini ko&apos;rish uchun tizimga kiring
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/auth/login">
            <Button>Kirish</Button>
          </Link>
          <Link href="/auth/sign-up">
            <Button variant="outline">Hisob yaratish</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      {/* Sarlavha */}
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-4">
          <h1 className="text-xl font-bold">Mening hisobim</h1>
          {profile?.is_admin && (
            <Link href="/admin">
              <Button variant="outline" size="sm">
                <Shield className="mr-2 h-4 w-4" />
                Admin panel
              </Button>
            </Link>
          )}
        </div>
      </header>

      <div className="mx-auto w-full max-w-2xl space-y-4 p-4">
        {/* Profil kartasi */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Profil</CardTitle>
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm" onClick={() => {
                  setFullName(profile?.full_name || '')
                  setPhone(profile?.phone || '')
                }}>
                  <Edit2 className="mr-2 h-4 w-4" />
                  Tahrirlash
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Profilni tahrirlash</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-name">To&apos;liq ism</Label>
                    <Input
                      id="edit-name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ismingiz"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-phone">Telefon raqam</Label>
                    <Input
                      id="edit-phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                    />
                  </div>
                  <Button 
                    className="w-full" 
                    onClick={handleSaveProfile}
                    disabled={saving}
                  >
                    {saving ? <Spinner className="mr-2 h-4 w-4" /> : null}
                    {saving ? 'Saqlanmoqda...' : 'Saqlash'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary">
                <span className="text-lg font-bold text-primary-foreground">
                  {profile?.full_name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase()}
                </span>
              </div>
              <div>
                <p className="font-semibold text-foreground">
                  {profile?.full_name || 'Ism ko\'rsatilmagan'}
                </p>
                <p className="text-sm text-muted-foreground">Mijoz</p>
              </div>
            </div>

            <div className="space-y-3 rounded-lg bg-secondary/50 p-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-foreground">{user.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-foreground">
                  {profile?.phone || 'Telefon raqam ko\'rsatilmagan'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sozlamalar kartasi */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Sozlamalar</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="flex w-full items-center justify-between px-6 py-4 transition-colors hover:bg-secondary/50"
            >
              <div className="flex items-center gap-3">
                {theme === 'dark' ? (
                  <Moon className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <Sun className="h-5 w-5 text-muted-foreground" />
                )}
                <span className="font-medium">Mavzu</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <span className="text-sm capitalize">{theme === 'dark' ? 'Qorong\'i' : 'Yorug\''}</span>
                <ChevronRight className="h-4 w-4" />
              </div>
            </button>

            <Link href="/orders" className="block">
              <div className="flex items-center justify-between border-t border-border px-6 py-4 transition-colors hover:bg-secondary/50">
                <div className="flex items-center gap-3">
                  <Settings className="h-5 w-5 text-muted-foreground" />
                  <span className="font-medium">Buyurtmalar tarixi</span>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
          </CardContent>
        </Card>

        {/* Chiqish */}
        <Button
          variant="destructive"
          className="w-full"
          onClick={handleSignOut}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Chiqish
        </Button>
      </div>
    </div>
  )
}
