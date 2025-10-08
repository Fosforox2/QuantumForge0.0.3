"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Sword, Shield, Footprints, ArrowUp, Package } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { LootBoxDialog } from "@/components/loot-box-dialog"

interface EquipmentPanelProps {
  equipment: any
  resources: any
}

export function EquipmentPanel({ equipment: initialEquipment, resources: initialResources }: EquipmentPanelProps) {
  const [equipment, setEquipment] = useState(initialEquipment)
  const [resources, setResources] = useState(initialResources)
  const [isLoading, setIsLoading] = useState(false)
  const [showLootBox, setShowLootBox] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const fetchFreshData = async () => {
      try {
        const [equipmentResult, resourcesResult] = await Promise.all([
          supabase.from("equipment").select("*").eq("user_id", initialEquipment.user_id).single(),
          supabase.from("resources").select("*").eq("user_id", initialEquipment.user_id).single(),
        ])

        if (equipmentResult.data) {
          setEquipment(equipmentResult.data)
        }
        if (resourcesResult.data) {
          setResources(resourcesResult.data)
        }
      } catch (error) {
        console.error("[v0] Error fetching fresh equipment data:", error)
      }
    }

    fetchFreshData()
  }, [initialEquipment.user_id, supabase])

  const getUpgradeCost = (currentLevel: number, type: string) => {
    const multiplier = type === "sword" ? 1.2 : type === "armor" ? 1.5 : 1.0
    return {
      crystal: Math.floor(40 * currentLevel * multiplier),
      metal: Math.floor(40 * currentLevel * multiplier),
      plasma: Math.floor(20 * currentLevel * multiplier),
    }
  }

  const getLootBoxCost = () => ({
    crystal: 200,
    metal: 200,
    energy: 150,
    plasma: 100,
    dark_matter: 50,
  })

  const upgradeEquipment = async (type: "sword" | "armor" | "boots") => {
    const cost = getUpgradeCost(equipment[`${type}_level`], type)

    if (resources.crystal < cost.crystal || resources.metal < cost.metal || resources.plasma < cost.plasma) {
      return
    }

    setIsLoading(true)
    try {
      const newLevel = equipment[`${type}_level`] + 1
      const newResources = {
        ...resources,
        crystal: resources.crystal - cost.crystal,
        metal: resources.metal - cost.metal,
        plasma: resources.plasma - cost.plasma,
      }

      const updateData: any = {
        [`${type}_level`]: newLevel,
      }

      if (type === "sword") {
        updateData.sword_damage = 10 + newLevel * 5
        updateData.sword_range = 1 + Math.floor(newLevel / 3)
      } else if (type === "armor") {
        updateData.armor_hp = 100 + newLevel * 50
      } else if (type === "boots") {
        updateData.boots_speed = 5 + newLevel * 2
      }

      // Deduct resources
      const { error: resourceError } = await supabase
        .from("resources")
        .update({
          crystal: newResources.crystal,
          metal: newResources.metal,
          plasma: newResources.plasma,
        })
        .eq("user_id", equipment.user_id)

      if (resourceError) throw resourceError

      // Upgrade equipment
      const { error: equipError } = await supabase.from("equipment").update(updateData).eq("user_id", equipment.user_id)

      if (equipError) throw equipError

      setResources(newResources)
      setEquipment({
        ...equipment,
        ...updateData,
      })

      // Refresh page to sync with server
      router.refresh()
    } catch (error) {
      console.error("[v0] Error upgrading equipment:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const canUpgrade = (type: "sword" | "armor" | "boots") => {
    const cost = getUpgradeCost(equipment[`${type}_level`], type)
    return resources.crystal >= cost.crystal && resources.metal >= cost.metal && resources.plasma >= cost.plasma
  }

  const lootBoxCost = getLootBoxCost()
  const canBuyLootBox =
    resources.crystal >= lootBoxCost.crystal &&
    resources.metal >= lootBoxCost.metal &&
    resources.energy >= lootBoxCost.energy &&
    resources.plasma >= lootBoxCost.plasma &&
    resources.dark_matter >= lootBoxCost.dark_matter

  return (
    <div className="space-y-6">
      {/* Equipment Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Sword */}
        <Card className="border-cyan-500/20 bg-slate-900/60 backdrop-blur-xl">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
                <Sword className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <CardTitle className="text-red-400">Sword</CardTitle>
                <CardDescription className="text-slate-400">Level {equipment?.sword_level}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Damage:</span>
                <span className="text-red-400 font-bold">{equipment?.sword_damage}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Range:</span>
                <span className="text-red-400 font-bold">{equipment?.sword_range}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-medium text-slate-300">Upgrade Cost</h4>
              {(() => {
                const cost = getUpgradeCost(equipment?.sword_level, "sword")
                return (
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Crystal:</span>
                      <span className={resources.crystal >= cost.crystal ? "text-cyan-400" : "text-red-400"}>
                        {cost.crystal}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Metal:</span>
                      <span className={resources.metal >= cost.metal ? "text-slate-400" : "text-red-400"}>
                        {cost.metal}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Plasma:</span>
                      <span className={resources.plasma >= cost.plasma ? "text-purple-400" : "text-red-400"}>
                        {cost.plasma}
                      </span>
                    </div>
                  </div>
                )
              })()}
            </div>

            <Button
              onClick={() => upgradeEquipment("sword")}
              disabled={!canUpgrade("sword") || isLoading}
              className="w-full bg-red-600 hover:bg-red-500 disabled:opacity-50"
              size="sm"
            >
              <ArrowUp className="mr-2 h-3 w-3" />
              Upgrade
            </Button>
          </CardContent>
        </Card>

        {/* Armor */}
        <Card className="border-cyan-500/20 bg-slate-900/60 backdrop-blur-xl">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <CardTitle className="text-blue-400">Armor</CardTitle>
                <CardDescription className="text-slate-400">Level {equipment?.armor_level}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">HP Bonus:</span>
                <span className="text-blue-400 font-bold">+{equipment?.armor_hp}</span>
              </div>
              <Progress value={75} className="h-2 bg-slate-800" />
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-medium text-slate-300">Upgrade Cost</h4>
              {(() => {
                const cost = getUpgradeCost(equipment?.armor_level, "armor")
                return (
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Crystal:</span>
                      <span className={resources.crystal >= cost.crystal ? "text-cyan-400" : "text-red-400"}>
                        {cost.crystal}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Metal:</span>
                      <span className={resources.metal >= cost.metal ? "text-slate-400" : "text-red-400"}>
                        {cost.metal}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Plasma:</span>
                      <span className={resources.plasma >= cost.plasma ? "text-purple-400" : "text-red-400"}>
                        {cost.plasma}
                      </span>
                    </div>
                  </div>
                )
              })()}
            </div>

            <Button
              onClick={() => upgradeEquipment("armor")}
              disabled={!canUpgrade("armor") || isLoading}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50"
              size="sm"
            >
              <ArrowUp className="mr-2 h-3 w-3" />
              Upgrade
            </Button>
          </CardContent>
        </Card>

        {/* Boots */}
        <Card className="border-cyan-500/20 bg-slate-900/60 backdrop-blur-xl">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <Footprints className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <CardTitle className="text-green-400">Boots</CardTitle>
                <CardDescription className="text-slate-400">Level {equipment?.boots_level}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Speed:</span>
                <span className="text-green-400 font-bold">{equipment?.boots_speed}</span>
              </div>
              <div className="text-xs text-slate-500">Increases turn priority in battles</div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-medium text-slate-300">Upgrade Cost</h4>
              {(() => {
                const cost = getUpgradeCost(equipment?.boots_level, "boots")
                return (
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Crystal:</span>
                      <span className={resources.crystal >= cost.crystal ? "text-cyan-400" : "text-red-400"}>
                        {cost.crystal}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Metal:</span>
                      <span className={resources.metal >= cost.metal ? "text-slate-400" : "text-red-400"}>
                        {cost.metal}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Plasma:</span>
                      <span className={resources.plasma >= cost.plasma ? "text-purple-400" : "text-red-400"}>
                        {cost.plasma}
                      </span>
                    </div>
                  </div>
                )
              })()}
            </div>

            <Button
              onClick={() => upgradeEquipment("boots")}
              disabled={!canUpgrade("boots") || isLoading}
              className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50"
              size="sm"
            >
              <ArrowUp className="mr-2 h-3 w-3" />
              Upgrade
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Loot Box Section */}
      <Card className="border-cyan-500/20 bg-gradient-to-br from-purple-900/40 to-slate-900/60 backdrop-blur-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <CardTitle className="text-purple-400">Legendary Loot Box</CardTitle>
                <CardDescription className="text-slate-400">Contains rare tradable equipment</CardDescription>
              </div>
            </div>
            <Badge variant="outline" className="border-purple-500/30 text-purple-400">
              Tradable
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-slate-300">Cost</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Crystal:</span>
                  <span className={resources.crystal >= lootBoxCost.crystal ? "text-cyan-400" : "text-red-400"}>
                    {lootBoxCost.crystal}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Metal:</span>
                  <span className={resources.metal >= lootBoxCost.metal ? "text-slate-400" : "text-red-400"}>
                    {lootBoxCost.metal}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Energy:</span>
                  <span className={resources.energy >= lootBoxCost.energy ? "text-yellow-400" : "text-red-400"}>
                    {lootBoxCost.energy}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Plasma:</span>
                  <span className={resources.plasma >= lootBoxCost.plasma ? "text-purple-400" : "text-red-400"}>
                    {lootBoxCost.plasma}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Dark Matter:</span>
                  <span
                    className={resources.dark_matter >= lootBoxCost.dark_matter ? "text-indigo-400" : "text-red-400"}
                  >
                    {lootBoxCost.dark_matter}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-medium text-slate-300">Possible Rewards</h4>
              <ul className="space-y-1 text-sm text-slate-400">
                <li className="flex items-center gap-2">
                  <Badge variant="outline" className="border-slate-500/30 text-slate-400 text-xs">
                    Common
                  </Badge>
                  <span>Basic items</span>
                </li>
                <li className="flex items-center gap-2">
                  <Badge variant="outline" className="border-blue-500/30 text-blue-400 text-xs">
                    Rare
                  </Badge>
                  <span>Enhanced gear</span>
                </li>
                <li className="flex items-center gap-2">
                  <Badge variant="outline" className="border-purple-500/30 text-purple-400 text-xs">
                    Epic
                  </Badge>
                  <span>Powerful equipment</span>
                </li>
                <li className="flex items-center gap-2">
                  <Badge variant="outline" className="border-yellow-500/30 text-yellow-400 text-xs">
                    Legendary
                  </Badge>
                  <span>Ultimate items</span>
                </li>
              </ul>
            </div>
          </div>

          <Button
            onClick={() => setShowLootBox(true)}
            disabled={!canBuyLootBox || isLoading}
            className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50"
          >
            <Package className="mr-2 h-4 w-4" />
            Open Loot Box
          </Button>
        </CardContent>
      </Card>

      <LootBoxDialog
        open={showLootBox}
        onOpenChange={setShowLootBox}
        resources={resources}
        lootBoxCost={lootBoxCost}
        userId={equipment.user_id}
      />
    </div>
  )
}