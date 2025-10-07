"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SpaceshipPanel } from "@/components/spaceship-panel"
import { EquipmentPanel } from "@/components/equipment-panel"
import { MarketplacePanel } from "@/components/marketplace-panel"
import { BossPanel } from "@/components/boss-panel"
import { StatsPanel } from "@/components/stats-panel"
import { ResourceDisplay } from "@/components/resource-display"
import { UserNav } from "@/components/user-nav"
import { Rocket, Sword, ShoppingCart, Skull, TrendingUp } from "lucide-react"

interface GameDashboardProps {
  user: any
  profile: any
  spaceship: any
  resources: any
  equipment: any
}

export function GameDashboard({ user, profile, spaceship, resources, equipment }: GameDashboardProps) {
  const [currentTab, setCurrentTab] = useState("spaceship")

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
      <div className="absolute inset-0 bg-[url('/space-stars.png')] opacity-30" />

      <div className="relative">
        {/* Header */}
        <header className="border-b border-cyan-500/20 bg-slate-900/60 backdrop-blur-xl">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h1 className="text-2xl font-bold text-cyan-400">Space Command</h1>
                <div className="text-sm text-slate-400">
                  Commander: <span className="text-cyan-400">{profile?.username}</span>
                </div>
                <div className="text-sm text-slate-400">
                  Level: <span className="text-cyan-400">{profile?.level}</span>
                </div>
              </div>
              <UserNav user={user} />
            </div>
          </div>
        </header>

        {/* Resources Bar */}
        <div className="border-b border-cyan-500/20 bg-slate-900/40 backdrop-blur-xl">
          <div className="container mx-auto px-6 py-3">
            <ResourceDisplay resources={resources} />
          </div>
        </div>

        {/* Main Content */}
        <div className="container mx-auto px-6 py-8">
          <Tabs value={currentTab} onValueChange={setCurrentTab} className="space-y-6">
            <TabsList className="bg-slate-900/60 border border-cyan-500/20 p-1">
              <TabsTrigger value="spaceship" className="data-[state=active]:bg-cyan-600 data-[state=active]:text-white">
                <Rocket className="w-4 h-4 mr-2" />
                Spaceship
              </TabsTrigger>
              <TabsTrigger value="equipment" className="data-[state=active]:bg-cyan-600 data-[state=active]:text-white">
                <Sword className="w-4 h-4 mr-2" />
                Equipment
              </TabsTrigger>
              <TabsTrigger
                value="marketplace"
                className="data-[state=active]:bg-cyan-600 data-[state=active]:text-white"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Marketplace
              </TabsTrigger>
              <TabsTrigger value="boss" className="data-[state=active]:bg-cyan-600 data-[state=active]:text-white">
                <Skull className="w-4 h-4 mr-2" />
                Boss Battle
              </TabsTrigger>
              <TabsTrigger value="stats" className="data-[state=active]:bg-cyan-600 data-[state=active]:text-white">
                <TrendingUp className="w-4 h-4 mr-2" />
                Stats
              </TabsTrigger>
            </TabsList>

            <TabsContent value="spaceship" className="space-y-4">
              <SpaceshipPanel spaceship={spaceship} resources={resources} />
            </TabsContent>

            <TabsContent value="equipment" className="space-y-4">
              <EquipmentPanel equipment={equipment} resources={resources} />
            </TabsContent>

            <TabsContent value="marketplace" className="space-y-4">
              <MarketplacePanel />
            </TabsContent>

            <TabsContent value="boss" className="space-y-4">
              <BossPanel profile={profile} equipment={equipment} />
            </TabsContent>

            <TabsContent value="stats" className="space-y-4">
              <StatsPanel profile={profile} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
