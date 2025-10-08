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

const getRarityAnimationConfig = (rarity: string) => {
  switch (rarity) {
    case "common":
      return {
        particleCount: 15,
        colors: ["#94a3b8", "#cbd5e1", "#e2e8f0"],
        duration: 1.5,
        explosionRadius: 100,
        hasFireworks: false,
        hasConfetti: false,
        hasScreenEffects: false,
        glowIntensity: 0.3,
      }
    case "uncommon":
      return {
        particleCount: 25,
        colors: ["#22c55e", "#4ade80", "#86efac"],
        duration: 2,
        explosionRadius: 120,
        hasFireworks: false,
        hasConfetti: false,
        hasScreenEffects: false,
        glowIntensity: 0.5,
      }
    case "rare":
      return {
        particleCount: 40,
        colors: ["#3b82f6", "#60a5fa", "#93c5fd"],
        duration: 2.5,
        explosionRadius: 150,
        hasFireworks: false,
        hasConfetti: false,
        hasScreenEffects: false,
        glowIntensity: 0.7,
      }
    case "epic":
      return {
        particleCount: 60,
        colors: ["#a855f7", "#c084fc", "#e9d5ff", "#ec4899"],
        duration: 3,
        explosionRadius: 180,
        hasFireworks: true,
        hasConfetti: false,
        hasScreenEffects: true,
        glowIntensity: 0.9,
      }
    case "legendary":
      return {
        particleCount: 500,
        colors: ["#eab308", "#f59e0b", "#ef4444", "#a855f7", "#06b6d4", "#ec4899"],
        duration: 6,
        explosionRadius: 650,
        hasFireworks: true,
        hasConfetti: true,
        hasScreenEffects: true,
        glowIntensity: 2,
      }
    default:
      return {
        particleCount: 15,
        colors: ["#94a3b8"],
        duration: 1.5,
        explosionRadius: 100,
        hasFireworks: false,
        hasConfetti: false,
        hasScreenEffects: false,
        glowIntensity: 0.3,
      }
  }
}

const Firework = ({ delay, colors }: { delay: number; colors: string[] }) => {
  const x = Math.random() * 400 - 200
  const y = Math.random() * 300 - 150
  const color = colors[Math.floor(Math.random() * colors.length)]

  return (
    <motion.div
      className="absolute"
      style={{ left: "50%", top: "50%", x, y }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay }}
    >
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2
        const distance = 60
        return (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full"
            style={{ backgroundColor: color }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos(angle) * distance,
              y: Math.sin(angle) * distance,
              opacity: 0,
              scale: 0,
            }}
            transition={{
              duration: 1,
              ease: "easeOut",
            }}
          />
        )
      })}
    </motion.div>
  )
}

const Confetti = ({ delay, color }: { delay: number; color: string }) => {
  const x = Math.random() * 600 - 300
  const rotation = Math.random() * 360

  return (
    <motion.div
      className="absolute w-3 h-3 rounded-sm"
      style={{
        backgroundColor: color,
        left: "50%",
        top: "-50px",
      }}
      initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
      animate={{
        x,
        y: 600,
        rotate: rotation + 720,
        opacity: [1, 1, 0],
      }}
      transition={{
        duration: 3,
        delay,
        ease: "easeIn",
      }}
    />
  )
}

const ShockWave = ({ delay, color, maxRadius }: { delay: number; color: string; maxRadius: number }) => (
  <motion.div
    className="absolute rounded-full border-4"
    style={{
      borderColor: color,
      left: "50%",
      top: "50%",
      x: "-50%",
      y: "-50%",
    }}
    initial={{ width: 0, height: 0, opacity: 0.8 }}
    animate={{
      width: maxRadius * 2,
      height: maxRadius * 2,
      opacity: 0,
    }}
    transition={{
      duration: 1.5,
      delay,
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
      const { data: lootItems, error: lootError } = await supabase
        .from("loot_items")
        .select("*")

      if (lootError) throw lootError
      if (!lootItems || lootItems.length === 0) throw new Error("No loot items available")
      if (lootError) throw lootError

      // Weighted random selection based on rarity
      const rarityWeights: Record<string, number> = {
        common: 5,
        uncommon: 10,
        rare: 15,
        epic: 15,
        legendary: 55,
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
      if (itemsOfRarity.length === 0) throw new Error(`No items of rarity ${selectedRarity}`)
      const selectedItem = itemsOfRarity[Math.floor(Math.random() * itemsOfRarity.length)]
    if (!selectedItem?.id) throw new Error("Selected item has no ID")



      // Add to user inventory
      const { error: inventoryError } = await supabase.from("user_inventory").insert({
        user_id: userId,
        loot_item_id: selectedItem.id,
        quantity: 1,
      })

      if (inventoryError) throw inventoryError

      const config = getRarityAnimationConfig(selectedRarity)
      setTimeout(() => {
        setReward(selectedItem)
        setTimeout(() => setShowReveal(true), 100)
      }, config.duration * 1000)
    } catch (error) {
      console.error("Error opening loot box:", error)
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
      case "uncommon":
        return "border-green-500/30 text-green-400"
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
        return "shadow-[0_0_30px_rgba(148,163,184,0.4)]"
      case "uncommon":
        return "shadow-[0_0_40px_rgba(34,197,94,0.6)]"
      case "rare":
        return "shadow-[0_0_50px_rgba(59,130,246,0.7)]"
      case "epic":
        return "shadow-[0_0_60px_rgba(168,85,247,0.8)]"
      case "legendary":
        return "shadow-[0_0_100px_rgba(234,179,8,0.95)]"
      default:
        return "shadow-[0_0_30px_rgba(148,163,184,0.4)]"
    }
  }

  const animConfig = reward ? getRarityAnimationConfig(reward.rarity) : null

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-slate-900 border-cyan-500/20 text-slate-100 max-w-md overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-2xl text-cyan-400 flex items-center gap-2">
            <Package className="w-6 h-6" />
            Legendary Loot Box
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            {reward ? "You received a new item!" : "Open the box to reveal your reward"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4 relative">
          {isOpening && animConfig?.hasScreenEffects && (
            <div className="fixed inset-0 pointer-events-none z-50">
              {/* Multiple shock waves */}
              {Array.from({ length: 3 }).map((_, i) => (
                <ShockWave
                  key={`shock-${i}`}
                  delay={i * 0.3}
                  color={animConfig.colors[i % animConfig.colors.length]}
                  maxRadius={300}
                />
              ))}
            </div>
          )}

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

                  {isOpening && (
                    <>
                      {/* Main explosion particles */}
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
                {showReveal && animConfig && (
                  <>
                    {/* Main particle explosion */}
                    {Array.from({ length: animConfig.particleCount }).map((_, i) => {
                      const angle = (i / animConfig.particleCount) * Math.PI * 2
                      const radius = Math.random() * animConfig.explosionRadius + 50
                      const color = animConfig.colors[Math.floor(Math.random() * animConfig.colors.length)]
                      const size = Math.random() * 4 + 2

                      return (
                        <motion.div
                          key={`particle-${i}`}
                          className="absolute rounded-full"
                          style={{
                            backgroundColor: color,
                            width: size,
                            height: size,
                            left: "50%",
                            top: "50%",
                          }}
                          initial={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                          animate={{
                            opacity: 0,
                            scale: 0,
                            x: Math.cos(angle) * radius,
                            y: Math.sin(angle) * radius,
                          }}
                          transition={{
                            duration: animConfig.duration,
                            ease: "easeOut",
                            delay: Math.random() * 0.2,
                          }}
                        />
                      )
                    })}

                    {/* Fireworks for epic/legendary */}
                    {animConfig.hasFireworks &&
                      Array.from({ length: reward.rarity === "legendary" ? 15 : 8 }).map((_, i) => (
                        <Firework key={`firework-${i}`} delay={i * 0.15} colors={animConfig.colors} />
                      ))}

                    {/* Confetti for legendary */}
                    {animConfig.hasConfetti &&
                      Array.from({ length: 50 }).map((_, i) => {
                        const color = animConfig.colors[Math.floor(Math.random() * animConfig.colors.length)]
                        return <Confetti key={`confetti-${i}`} delay={i * 0.02} color={color} />
                      })}

                    {/* Light rays */}
                    {Array.from({ length: reward.rarity === "legendary" ? 16 : 8 }).map((_, i) => {
                      const angle = (i / (reward.rarity === "legendary" ? 16 : 8)) * 360
                      const color = animConfig.colors[i % animConfig.colors.length]
                      return (
                        <motion.div
                          key={`ray-${i}`}
                          className="absolute w-1 h-32 bg-gradient-to-t from-transparent to-transparent"
                          style={{
                            background: `linear-gradient(to top, transparent, ${color}80, transparent)`,
                            top: "50%",
                            left: "50%",
                            transformOrigin: "center bottom",
                            transform: `translate(-50%, -100%) rotate(${angle}deg)`,
                          }}
                          initial={{ opacity: 0, scaleY: 0 }}
                          animate={{
                            opacity: [0, animConfig.glowIntensity, 0],
                            scaleY: [0, 1, 0],
                          }}
                          transition={{
                            duration: 2,
                            ease: "easeOut",
                            delay: i * 0.05,
                          }}
                        />
                      )
                    })}

                    {/* Shock waves */}
                    {animConfig.hasScreenEffects &&
                      Array.from({ length: reward.rarity === "legendary" ? 5 : 3 }).map((_, i) => (
                        <ShockWave
                          key={`local-shock-${i}`}
                          delay={i * 0.2}
                          color={animConfig.colors[i % animConfig.colors.length]}
                          maxRadius={200}
                        />
                      ))}
                  </>
                )}

                {/* Rarity badge */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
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
                    delay: 0.8,
                  }}
                >
                  {animConfig && (
                    <motion.div
                      className="absolute inset-0 rounded-lg border-2"
                      style={{
                        borderColor: animConfig.colors[0],
                      }}
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 3,
                        repeat: Number.POSITIVE_INFINITY,
                        ease: "linear",
                      }}
                    />
                  )}
                  <motion.img
                    src={reward.image_url || "/placeholder.svg"}
                    alt={reward.name}
                    className="w-32 h-32 object-contain relative z-10"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                  />
                  {/* Sparkle effects */}
                  {showReveal &&
                    Array.from({ length: reward.rarity === "legendary" ? 12 : 6 }).map((_, i) => (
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
                          delay: 1 + i * 0.1,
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
                  transition={{ delay: 1.2 }}
                >
                  <h3 className="text-2xl font-bold text-cyan-400">{reward.name}</h3>
                  <p className="text-sm text-slate-400">{reward.description}</p>

                  {/* Estadísticas base */}
                  {reward.stats && Array.isArray(reward.stats) && reward.stats.length > 0 && (
                    <motion.div
                      className="flex flex-col items-center gap-1 text-sm"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1.3 }}
                    >
                      <span className="text-slate-400">Stats:</span>
                      {reward.stats.map((stat: any, index: number) => (
                        <span key={index} className="text-cyan-400 font-bold">
                          +{stat.value} {stat.type}
                        </span>
                      ))}
                    </motion.div>
                  )}

                  {/* Estadísticas bonus */}
                  {reward.bonus_stats && Array.isArray(reward.bonus_stats) && reward.bonus_stats.length > 0 && (
                    <motion.div
                      className="flex flex-col items-center gap-1 text-sm"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1.4 }}
                    >
                      <span className="text-slate-400">Bonus:</span>
                      {reward.bonus_stats.map((bonus: any, index: number) => (
                        <span key={index} className="text-purple-400 font-bold">
                          +{bonus.value} {bonus.type}
                        </span>
                      ))}
                    </motion.div>
                  )}
                </motion.div>
                {/* Claim button */}
                <motion.div
                  className="w-full"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.5 }}
                >
                  <Button
                    onClick={handleClose}
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold"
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
