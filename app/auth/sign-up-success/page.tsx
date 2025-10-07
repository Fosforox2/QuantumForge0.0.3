import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Rocket } from "lucide-react"

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
      <div className="absolute inset-0 bg-[url('/space-stars.png')] opacity-20" />
      <div className="relative w-full max-w-sm px-6">
        <Card className="border-cyan-500/20 bg-slate-900/80 backdrop-blur-xl">
          <CardHeader className="space-y-4 text-center">
            <div className="mx-auto w-16 h-16 bg-cyan-500/20 rounded-full flex items-center justify-center">
              <Rocket className="w-8 h-8 text-cyan-400" />
            </div>
            <CardTitle className="text-2xl font-bold text-cyan-400">Welcome to the Fleet!</CardTitle>
            <CardDescription className="text-slate-400">Check your email to confirm your account</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-300 text-center leading-relaxed">
              We've sent a confirmation link to your email. Click it to activate your commander profile and begin your
              space adventure.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
