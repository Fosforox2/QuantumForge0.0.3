"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Package } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"

interface LootBoxDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  resources: any
  lootBoxCost: any
  userId: string
}

const Particle = ({ delay, duration, x, y }: { delay: number; duration: number; x: number; y: number }) => (
  <motion.div
    className="absolute w-2 h-2 rounded-full bg-cyan-400"
    initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
    animate={{
      opacity: [0, 1, 0],
      scale: [0, 1, 0],
      x: x,
      y: y,
    }}
    transition={{
      duration: duration,
      delay: delay,
      repeat: Number.POSITIVE_INFINITY,
      ease: "easeOut",
    }}
  />
)

export function LootBoxDialog({ open, onOpenChange, resources, lootBoxCost, userId }: LootBoxDialogProps) {
  const [isOpening, setIsOpening] = useState(false)
  const [showReveal, setShowReveal] = useState(false)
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

      setTimeout(() => {
        setReward(selectedItem)
        setTimeout(() => setShowReveal(true), 100)
      }, 2000)
    } catch (error) {
      console.error("[v0] Error opening loot box:", error)
      setIsOpening(false)
    }
  }

  const handleClose = () => {
    setReward(null)
    setShowReveal(false)
    setIsOpening(false)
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

  const getRarityGlow = (rarity: string) => {
    switch (rarity) {
      case "common":
        return "shadow-[0_0_50px_rgba(148,163,184,0.5)]"
      case "rare":
        return "shadow-[0_0_50px_rgba(59,130,246,0.7)]"
      case "epic":
        return "shadow-[0_0_50px_rgba(168,85,247,0.8)]"
      case "legendary":
        return "shadow-[0_0_80px_rgba(234,179,8,0.9)]"
      default:
        return "shadow-[0_0_50px_rgba(148,163,184,0.5)]"
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-slate-900 border-cyan-500/20 text-slate-100 max-w-md">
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
          <AnimatePresence mode="wait">
            {!reward ? (
              <motion.div
                key="box"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-center gap-6"
              >
                <div className="relative w-48 h-48 flex items-center justify-center">
                  {/* Floating particles around the box */}
                  {!isOpening &&
                    Array.from({ length: 12 }).map((_, i) => {
                      const angle = (i / 12) * Math.PI * 2
                      const radius = 80
                      return (
                        <Particle
                          key={i}
                          delay={i * 0.1}
                          duration={2}
                          x={Math.cos(angle) * radius}
                          y={Math.sin(angle) * radius}
                        />
                      )
                    })}

                  {/* Opening animation particles */}
                  {isOpening && (
                    <>
                      {Array.from({ length: 30 }).map((_, i) => {
                        const angle = (i / 30) * Math.PI * 2
                        const radius = Math.random() * 150 + 50
                        return (
                          <motion.div
                            key={`burst-${i}`}
                            className="absolute w-3 h-3 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500"
                            initial={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                            animate={{
                              opacity: 0,
                              scale: 0,
                              x: Math.cos(angle) * radius,
                              y: Math.sin(angle) * radius,
                            }}
                            transition={{
                              duration: 1.5,
                              ease: "easeOut",
                            }}
                          />
                        )
                      })}
                    </>
                  )}

                  {/* The box itself */}
                  <motion.div
                    className="w-32 h-32 bg-gradient-to-br from-purple-600/30 to-cyan-600/30 rounded-lg flex items-center justify-center border-2 border-purple-500/50 relative overflow-hidden"
                    animate={
                      isOpening
                        ? {
                            scale: [1, 1.2, 0.8],
                            rotate: [0, 10, -10, 0],
                            boxShadow: [
                              "0 0 20px rgba(168,85,247,0.5)",
                              "0 0 60px rgba(168,85,247,0.9)",
                              "0 0 100px rgba(168,85,247,1)",
                            ],
                          }
                        : {
                            scale: [1, 1.05, 1],
                            boxShadow: [
                              "0 0 20px rgba(168,85,247,0.3)",
                              "0 0 30px rgba(168,85,247,0.5)",
                              "0 0 20px rgba(168,85,247,0.3)",
                            ],
                          }
                    }
                    transition={{
                      duration: isOpening ? 1.5 : 2,
                      repeat: isOpening ? 0 : Number.POSITIVE_INFINITY,
                      ease: "easeInOut",
                    }}
                  >
                    {/* Animated glow effect inside box */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-pink-500/20"
                      animate={{
                        rotate: 360,
                      }}
                      transition={{
                        duration: 3,
                        repeat: Number.POSITIVE_INFINITY,
                        ease: "linear",
                      }}
                    />
                    <Package className="w-16 h-16 text-purple-300 relative z-10" />
                  </motion.div>
                </div>

                <Button
                  onClick={openLootBox}
                  disabled={isOpening}
                  className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-bold"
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
              </motion.div>
            ) : (
              <motion.div
                key="reward"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center gap-4 relative"
              >
                {/* Light rays emanating from item */}
                {showReveal && (
                  <>
                    {Array.from({ length: 8 }).map((_, i) => {
                      const angle = (i / 8) * 360
                      return (
                        <motion.div
                          key={`ray-${i}`}
                          className="absolute w-1 h-32 bg-gradient-to-t from-transparent via-cyan-400/50 to-transparent"
                          style={{
                            top: "50%",
                            left: "50%",
                            transformOrigin: "center bottom",
                            transform: `translate(-50%, -100%) rotate(${angle}deg)`,
                          }}
                          initial={{ opacity: 0, scaleY: 0 }}
                          animate={{ opacity: [0, 1, 0], scaleY: [0, 1, 0] }}
                          transition={{
                            duration: 1.5,
                            ease: "easeOut",
                          }}
                        />
                      )
                    })}
                  </>
                )}

                {/* Rarity badge */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <Badge variant="outline" className={`${getRarityColor(reward.rarity)} text-lg px-4 py-1`}>
                    {reward.rarity.toUpperCase()}
                  </Badge>
                </motion.div>

                {/* Item image with glow */}
                <motion.div
                  className={`w-40 h-40 bg-slate-800/50 rounded-lg flex items-center justify-center relative ${getRarityGlow(reward.rarity)}`}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 200,
                    damping: 15,
                    delay: 0.5,
                  }}
                >
                  {/* Rotating glow ring */}
                  <motion.div
                    className="absolute inset-0 rounded-lg border-2 border-cyan-400/30"
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 3,
                      repeat: Number.POSITIVE_INFINITY,
                      ease: "linear",
                    }}
                  />
                  <motion.img
                    src={reward.image_url || "/placeholder.svg"}
                    alt={reward.name}
                    className="w-32 h-32 object-contain relative z-10"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                  />
                  {/* Sparkle effects */}
                  {showReveal &&
                    Array.from({ length: 6 }).map((_, i) => (
                      <motion.div
                        key={`sparkle-${i}`}
                        className="absolute"
                        style={{
                          top: `${Math.random() * 100}%`,
                          left: `${Math.random() * 100}%`,
                        }}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{
                          opacity: [0, 1, 0],
                          scale: [0, 1, 0],
                        }}
                        transition={{
                          duration: 1,
                          delay: 0.8 + i * 0.1,
                          repeat: Number.POSITIVE_INFINITY,
                          repeatDelay: 1,
                        }}
                      >
                        <Sparkles className="w-4 h-4 text-yellow-400" />
                      </motion.div>
                    ))}
                </motion.div>

                {/* Item details */}
                <motion.div
                  className="text-center space-y-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1 }}
                >
                  <h3 className="text-2xl font-bold text-cyan-400">{reward.name}</h3>
                  <p className="text-sm text-slate-400">{reward.description}</p>
                  {reward.stat_bonus_type && (
                    <motion.div
                      className="flex items-center justify-center gap-2 text-sm"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1.2 }}
                    >
                      <span className="text-slate-400">Bonus:</span>
                      <span className="text-cyan-400 font-bold">
                        +{reward.stat_bonus_value} {reward.stat_bonus_type}
                      </span>
                    </motion.div>
                  )}
                </motion.div>

                {/* Claim button */}
                <motion.div
                  className="w-full"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.3 }}
                >
                  <Button
                    onClick={handleClose}
                    className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold"
                  >
                    <Sparkles className="mr-2 h-5 w-5" />
                    Claim Reward
                  </Button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  )
}
