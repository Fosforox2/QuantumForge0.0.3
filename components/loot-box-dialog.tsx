"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Package } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface LootBoxDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  resources: any
  lootBoxCost: any
  userId: string
}

export function LootBoxDialog({ open, onOpenChange, resources, lootBoxCost, userId }: LootBoxDialogProps) {
  const [isOpening, setIsOpening] = useState(false)
  const [reward, setReward] = useState<any>(null)
  const supabase = createClient()
  const router = useRouter()

  const openLootBox = async () => {
    setIsOpening(true)
    try {
      // Deduct resources
      const { error: resourceError } = await supabase
        .from("resources")
        .update({
          crystal: resources.crystal - lootBoxCost.crystal,
          metal: resources.metal - lootBoxCost.metal,
          energy: resources.energy - lootBoxCost.energy,
          plasma: resources.plasma - lootBoxCost.plasma,
          dark_matter: resources.dark_matter - lootBoxCost.dark_matter,
        })
        .eq("user_id", userId)

      if (resourceError) throw resourceError

      // Get random loot item
      const { data: lootItems, error: lootError } = await supabase.from("loot_items").select("*")

      if (lootError) throw lootError

      // Weighted random selection based on rarity
      const rarityWeights: Record<string, number> = {
        common: 50,
        rare: 30,
        epic: 15,
        legendary: 5,
      }

      const totalWeight = Object.values(rarityWeights).reduce((a, b) => a + b, 0)
      let random = Math.random() * totalWeight
      let selectedRarity = "common"

      for (const [rarity, weight] of Object.entries(rarityWeights)) {
        random -= weight
        if (random <= 0) {
          selectedRarity = rarity
          break
        }
      }

      const itemsOfRarity = lootItems.filter((item) => item.rarity === selectedRarity)
      const selectedItem = itemsOfRarity[Math.floor(Math.random() * itemsOfRarity.length)]

      // Add to user inventory
      const { error: inventoryError } = await supabase.from("user_inventory").insert({
        user_id: userId,
        loot_item_id: selectedItem.id,
        quantity: 1,
      })

      if (inventoryError) throw inventoryError

      setReward(selectedItem)
    } catch (error) {
      console.error("[v0] Error opening loot box:", error)
    } finally {
      setIsOpening(false)
    }
  }

  const handleClose = () => {
    setReward(null)
    onOpenChange(false)
    router.refresh()
  }

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "common":
        return "border-slate-500/30 text-slate-400"
      case "rare":
        return "border-blue-500/30 text-blue-400"
      case "epic":
        return "border-purple-500/30 text-purple-400"
      case "legendary":
        return "border-yellow-500/30 text-yellow-400"
      default:
        return "border-slate-500/30 text-slate-400"
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-slate-900 border-cyan-500/20 text-slate-100">
        <DialogHeader>
          <DialogTitle className="text-2xl text-cyan-400 flex items-center gap-2">
            <Package className="w-6 h-6" />
            Legendary Loot Box
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            {reward ? "You received a new item!" : "Open the box to reveal your reward"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {!reward ? (
            <div className="flex flex-col items-center gap-6">
              <div className="w-32 h-32 bg-purple-500/20 rounded-lg flex items-center justify-center animate-pulse">
                <Package className="w-16 h-16 text-purple-400" />
              </div>
              <Button
                onClick={openLootBox}
                disabled={isOpening}
                className="w-full bg-purple-600 hover:bg-purple-500"
                size="lg"
              >
                {isOpening ? (
                  <>
                    <Sparkles className="mr-2 h-5 w-5 animate-spin" />
                    Opening...
                  </>
                ) : (
                  <>
                    <Package className="mr-2 h-5 w-5" />
                    Open Box
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-500">
              <Badge variant="outline" className={`${getRarityColor(reward.rarity)} text-lg px-4 py-1`}>
                {reward.rarity.toUpperCase()}
              </Badge>
              <div className="w-32 h-32 bg-slate-800 rounded-lg flex items-center justify-center">
                <img
                  src={reward.image_url || "/placeholder.svg"}
                  alt={reward.name}
                  className="w-24 h-24 object-contain"
                />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-xl font-bold text-cyan-400">{reward.name}</h3>
                <p className="text-sm text-slate-400">{reward.description}</p>
                {reward.stat_bonus_type && (
                  <div className="flex items-center justify-center gap-2 text-sm">
                    <span className="text-slate-400">Bonus:</span>
                    <span className="text-cyan-400 font-bold">
                      +{reward.stat_bonus_value} {reward.stat_bonus_type}
                    </span>
                  </div>
                )}
              </div>
              <Button onClick={handleClose} className="w-full bg-cyan-600 hover:bg-cyan-500">
                Claim Reward
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
