import Link from 'next/link'
import { Mail, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success">
            <CheckCircle className="h-8 w-8 text-success-foreground" />
          </div>
          <CardTitle className="mt-4 text-2xl">Emailingizni tekshiring</CardTitle>
          <CardDescription>
            Sizga tasdiqlash havolasini yubordik
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="flex items-center justify-center gap-2 rounded-lg bg-secondary p-4">
            <Mail className="h-5 w-5 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Hisobingizni tasdiqlash uchun emailingizdagi havolani bosing
            </p>
          </div>

          <p className="text-sm text-muted-foreground">
            {"Email kelmadimi? Spam papkasini tekshiring yoki qayta ro'yxatdan o'ting."}
          </p>

          <div className="flex flex-col gap-2">
            <Link href="/auth/login">
              <Button className="w-full">Kirish sahifasiga o&apos;tish</Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="w-full">
                Bosh sahifaga qaytish
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
