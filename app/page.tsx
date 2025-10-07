import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Rocket, Sword, Shield, Zap, Users, Trophy } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
      <div className="absolute inset-0 bg-[url('/space-stars-nebula.jpg')] opacity-20" />

      <div className="relative">
        {/* Hero Section */}
        <div className="container mx-auto px-6 py-20">
          <div className="flex flex-col items-center text-center space-y-8">
            <div className="space-y-4">
              <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                Space Command
              </h1>
              <p className="text-xl text-slate-300 max-w-2xl">
                Command your fleet, collect resources, upgrade your equipment, and battle cosmic bosses in this epic
                space adventure
              </p>
            </div>

            <div className="flex gap-4">
              <Link href="/auth/sign-up">
                <Button size="lg" className="bg-cyan-600 hover:bg-cyan-500 text-white text-lg px-8">
                  <Rocket className="mr-2 h-5 w-5" />
                  Start Your Journey
                </Button>
              </Link>
              <Link href="/auth/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10 text-lg px-8 bg-transparent"
                >
                  Sign In
                </Button>
              </Link>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-6 mt-20">
            <Card className="border-cyan-500/20 bg-slate-900/60 backdrop-blur-xl">
              <CardContent className="pt-6 space-y-3">
                <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                  <Rocket className="w-6 h-6 text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold text-cyan-400">Resource Collection</h3>
                <p className="text-slate-400 leading-relaxed">
                  Send your spaceship on missions to collect 5 types of resources. Upgrade your ship to gather more
                  efficiently.
                </p>
              </CardContent>
            </Card>

            <Card className="border-cyan-500/20 bg-slate-900/60 backdrop-blur-xl">
              <CardContent className="pt-6 space-y-3">
                <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                  <Sword className="w-6 h-6 text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold text-cyan-400">Equipment Upgrades</h3>
                <p className="text-slate-400 leading-relaxed">
                  Enhance your sword, armor, and boots. Craft legendary items in the Forge to gain powerful advantages.
                </p>
              </CardContent>
            </Card>

            <Card className="border-cyan-500/20 bg-slate-900/60 backdrop-blur-xl">
              <CardContent className="pt-6 space-y-3">
                <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold text-cyan-400">Boss Battles</h3>
                <p className="text-slate-400 leading-relaxed">
                  Engage in turn-based combat with cosmic bosses. Master critical hits and dodges to claim victory.
                </p>
              </CardContent>
            </Card>

            <Card className="border-cyan-500/20 bg-slate-900/60 backdrop-blur-xl">
              <CardContent className="pt-6 space-y-3">
                <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold text-cyan-400">Player Marketplace</h3>
                <p className="text-slate-400 leading-relaxed">
                  Trade rare loot with other players. Buy and sell unique equipment to build your perfect loadout.
                </p>
              </CardContent>
            </Card>

            <Card className="border-cyan-500/20 bg-slate-900/60 backdrop-blur-xl">
              <CardContent className="pt-6 space-y-3">
                <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                  <Zap className="w-6 h-6 text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold text-cyan-400">Character Stats</h3>
                <p className="text-slate-400 leading-relaxed">
                  Allocate stat points to customize your playstyle. Boost damage, speed, crit chance, or HP.
                </p>
              </CardContent>
            </Card>

            <Card className="border-cyan-500/20 bg-slate-900/60 backdrop-blur-xl">
              <CardContent className="pt-6 space-y-3">
                <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                  <Shield className="w-6 h-6 text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold text-cyan-400">Loot Boxes</h3>
                <p className="text-slate-400 leading-relaxed">
                  Open special loot boxes to discover legendary equipment with unique bonuses and abilities.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
