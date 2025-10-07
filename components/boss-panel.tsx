"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Skull, Swords, Heart, Zap, Target, ShieldIcon } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

interface BossPanelProps {
  profile: any
  equipment: any
}

export function BossPanel({ profile: initialProfile, equipment }: BossPanelProps) {
  const [profile, setProfile] = useState(initialProfile)
  const [bosses, setBosses] = useState<any[]>([])
  const [activeBattle, setActiveBattle] = useState<any>(null)
  const [battleLog, setBattleLog] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [animatingAction, setAnimatingAction] = useState<string | null>(null)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    loadBosses()
    checkActiveBattle()
  }, [])

  const loadBosses = async () => {
    const { data } = await supabase.from("bosses").select("*").order("level", { ascending: true })
    setBosses(data || [])
  }

  const checkActiveBattle = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from("boss_battles")
      .select("*, bosses (*)")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .single()

    if (data) {
      setActiveBattle(data)
      setBattleLog(data.battle_log || [])
    }
  }

  const calculatePlayerStats = () => {
    const baseDamage = equipment.sword_damage + profile.stat_damage
    const baseHP = equipment.armor_hp + profile.stat_hp + 100
    const critChance = Math.min(50, 10 + profile.stat_crit_chance) // Max 50%
    const dodgeChance = Math.min(30, 5 + profile.stat_speed / 2) // Max 30%

    return {
      damage: baseDamage,
      hp: baseHP,
      critChance,
      dodgeChance,
    }
  }

  const startBattle = async (boss: any) => {
    setIsLoading(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const playerStats = calculatePlayerStats()

      const { data, error } = await supabase
        .from("boss_battles")
        .insert({
          user_id: user.id,
          boss_id: boss.id,
          player_hp: playerStats.hp,
          boss_hp: boss.hp,
          turn_number: 1,
          battle_log: [],
        })
        .select("*, bosses (*)")
        .single()

      if (error) throw error

      setActiveBattle(data)
      setBattleLog([])
    } catch (error) {
      console.error("[v0] Error starting battle:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const performAction = async (actionType: "attack" | "defend") => {
    if (!activeBattle) return

    setIsLoading(true)
    setAnimatingAction(actionType)

    try {
      const playerStats = calculatePlayerStats()
      let newPlayerHP = activeBattle.player_hp
      let newBossHP = activeBattle.boss_hp
      const newLog = [...battleLog]

      // Player turn
      if (actionType === "attack") {
        const hitRoll = Math.random() * 100
        const critRoll = Math.random() * 100

        if (hitRoll > 10) {
          // 90% hit chance
          const isCrit = critRoll < playerStats.critChance
          const damage = isCrit ? Math.floor(playerStats.damage * 2) : playerStats.damage

          newBossHP = Math.max(0, newBossHP - damage)
          newLog.push({
            turn: activeBattle.turn_number,
            actor: "player",
            action: isCrit ? "critical" : "attack",
            damage,
            result: isCrit ? "Critical Hit!" : "Hit!",
          })
        } else {
          newLog.push({
            turn: activeBattle.turn_number,
            actor: "player",
            action: "miss",
            damage: 0,
            result: "Miss!",
          })
        }
      } else {
        // Defend reduces next damage by 50%
        newLog.push({
          turn: activeBattle.turn_number,
          actor: "player",
          action: "defend",
          damage: 0,
          result: "Defending!",
        })
      }

      // Check if boss is defeated
      if (newBossHP <= 0) {
        await endBattle("player", newLog)
        return
      }

      // Boss turn
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const bossHitRoll = Math.random() * 100
      const dodgeRoll = Math.random() * 100

      if (bossHitRoll > 15 && dodgeRoll > playerStats.dodgeChance) {
        // Boss hits
        const bossDamage =
          actionType === "defend"
            ? Math.floor(activeBattle.bosses.damage * 0.5)
            : activeBattle.bosses.damage - Math.floor(activeBattle.bosses.defense * 0.1)

        newPlayerHP = Math.max(0, newPlayerHP - bossDamage)
        newLog.push({
          turn: activeBattle.turn_number,
          actor: "boss",
          action: "attack",
          damage: bossDamage,
          result: "Boss attacks!",
        })
      } else {
        newLog.push({
          turn: activeBattle.turn_number,
          actor: "boss",
          action: "miss",
          damage: 0,
          result: "Boss missed!",
        })
      }

      // Check if player is defeated
      if (newPlayerHP <= 0) {
        await endBattle("boss", newLog)
        return
      }

      // Update battle
      const { error } = await supabase
        .from("boss_battles")
        .update({
          player_hp: newPlayerHP,
          boss_hp: newBossHP,
          turn_number: activeBattle.turn_number + 1,
          battle_log: newLog,
        })
        .eq("id", activeBattle.id)

      if (error) throw error

      setActiveBattle({
        ...activeBattle,
        player_hp: newPlayerHP,
        boss_hp: newBossHP,
        turn_number: activeBattle.turn_number + 1,
      })
      setBattleLog(newLog)
    } catch (error) {
      console.error("[v0] Error performing action:", error)
    } finally {
      setIsLoading(false)
      setTimeout(() => setAnimatingAction(null), 500)
    }
  }

  const endBattle = async (winner: "player" | "boss", finalLog: any[]) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      // Update battle
      await supabase
        .from("boss_battles")
        .update({
          is_active: false,
          winner,
          battle_log: finalLog,
        })
        .eq("id", activeBattle.id)

      if (winner === "player") {
        // Award experience and resources
        const rewards = activeBattle.bosses.reward_resources
        const expGained = activeBattle.bosses.reward_experience

        // Update resources
        const { data: currentResources } = await supabase.from("resources").select("*").eq("user_id", user.id).single()

        if (currentResources) {
          await supabase
            .from("resources")
            .update({
              crystal: currentResources.crystal + (rewards.crystal || 0),
              metal: currentResources.metal + (rewards.metal || 0),
              energy: currentResources.energy + (rewards.energy || 0),
              plasma: currentResources.plasma + (rewards.plasma || 0),
              dark_matter: currentResources.dark_matter + (rewards.dark_matter || 0),
            })
            .eq("user_id", user.id)
        }

        // Update profile with experience
        const newExp = profile.experience + expGained
        const newLevel = Math.floor(newExp / 1000) + 1
        const statPointsGained = newLevel - profile.level

        await supabase
          .from("profiles")
          .update({
            experience: newExp,
            level: newLevel,
            stat_points: profile.stat_points + statPointsGained,
          })
          .eq("id", user.id)

        finalLog.push({
          turn: activeBattle.turn_number + 1,
          actor: "system",
          action: "victory",
          result: `Victory! Gained ${expGained} XP and resources!`,
        })
      } else {
        finalLog.push({
          turn: activeBattle.turn_number + 1,
          actor: "system",
          action: "defeat",
          result: "Defeat! Train harder and try again.",
        })
      }

      setBattleLog(finalLog)
      setTimeout(() => {
        setActiveBattle(null)
        setBattleLog([])
        router.refresh()
      }, 3000)
    } catch (error) {
      console.error("[v0] Error ending battle:", error)
    }
  }

  const playerStats = calculatePlayerStats()

  return (
    <div className="space-y-6">
      {!activeBattle ? (
        <>
          <Card className="border-cyan-500/20 bg-slate-900/60 backdrop-blur-xl">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
                  <Skull className="w-6 h-6 text-red-400" />
                </div>
                <div>
                  <CardTitle className="text-red-400">Boss Battles</CardTitle>
                  <CardDescription className="text-slate-400">Challenge powerful cosmic entities</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Your Damage:</span>
                  <span className="text-red-400 font-bold">{playerStats.damage}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Your HP:</span>
                  <span className="text-blue-400 font-bold">{playerStats.hp}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Crit Chance:</span>
                  <span className="text-yellow-400 font-bold">{playerStats.critChance}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Dodge Chance:</span>
                  <span className="text-green-400 font-bold">{playerStats.dodgeChance}%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            {bosses.map((boss) => (
              <Card key={boss.id} className="border-red-500/20 bg-slate-900/60 backdrop-blur-xl">
                <CardContent className="pt-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-red-400">{boss.name}</h3>
                      <Badge variant="outline" className="border-red-500/30 text-red-400 mt-1">
                        Level {boss.level}
                      </Badge>
                    </div>
                    <div className="w-20 h-20 bg-red-500/10 rounded-lg flex items-center justify-center">
                      <Skull className="w-10 h-10 text-red-400" />
                    </div>
                  </div>

                  <p className="text-sm text-slate-400">{boss.description}</p>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Heart className="w-4 h-4 text-red-400" />
                      <span className="text-slate-400">HP: {boss.hp}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Swords className="w-4 h-4 text-red-400" />
                      <span className="text-slate-400">DMG: {boss.damage}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldIcon className="w-4 h-4 text-blue-400" />
                      <span className="text-slate-400">DEF: {boss.defense}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-yellow-400" />
                      <span className="text-slate-400">XP: {boss.reward_experience}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-medium text-slate-300">Rewards</h4>
                    <div className="grid grid-cols-2 gap-1 text-xs text-slate-400">
                      {boss.reward_resources.crystal && <div>Crystal: +{boss.reward_resources.crystal}</div>}
                      {boss.reward_resources.metal && <div>Metal: +{boss.reward_resources.metal}</div>}
                      {boss.reward_resources.energy && <div>Energy: +{boss.reward_resources.energy}</div>}
                      {boss.reward_resources.plasma && <div>Plasma: +{boss.reward_resources.plasma}</div>}
                      {boss.reward_resources.dark_matter && (
                        <div>Dark Matter: +{boss.reward_resources.dark_matter}</div>
                      )}
                    </div>
                  </div>

                  <Button
                    onClick={() => startBattle(boss)}
                    disabled={isLoading || profile.level < boss.level}
                    className="w-full bg-red-600 hover:bg-red-500 disabled:opacity-50"
                  >
                    {profile.level < boss.level ? `Requires Level ${boss.level}` : "Challenge Boss"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      ) : (
        <Card className="border-red-500/20 bg-slate-900/60 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-red-400 text-center text-2xl">Battle: {activeBattle.bosses.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Battle Arena */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Player */}
              <div className="space-y-3">
                <div className="text-center">
                  <h3 className="text-lg font-bold text-cyan-400">You</h3>
                  <Badge variant="outline" className="border-cyan-500/30 text-cyan-400">
                    Level {profile.level}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">HP</span>
                    <span className="text-cyan-400 font-bold">
                      {activeBattle.player_hp} / {playerStats.hp}
                    </span>
                  </div>
                  <Progress value={(activeBattle.player_hp / playerStats.hp) * 100} className="h-3 bg-slate-800" />
                </div>
              </div>

              {/* Boss */}
              <div className="space-y-3">
                <div className="text-center">
                  <h3 className="text-lg font-bold text-red-400">{activeBattle.bosses.name}</h3>
                  <Badge variant="outline" className="border-red-500/30 text-red-400">
                    Level {activeBattle.bosses.level}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">HP</span>
                    <span className="text-red-400 font-bold">
                      {activeBattle.boss_hp} / {activeBattle.bosses.hp}
                    </span>
                  </div>
                  <Progress
                    value={(activeBattle.boss_hp / activeBattle.bosses.hp) * 100}
                    className="h-3 bg-slate-800"
                  />
                </div>
              </div>
            </div>

            {/* Battle Log */}
            <Card className="border-cyan-500/20 bg-slate-800/40">
              <CardContent className="pt-4">
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {battleLog.length === 0 ? (
                    <p className="text-center text-slate-400 text-sm">Battle begins...</p>
                  ) : (
                    battleLog.map((log, index) => (
                      <div
                        key={index}
                        className={cn(
                          "text-sm p-2 rounded",
                          log.actor === "player" && "bg-cyan-500/10 text-cyan-400",
                          log.actor === "boss" && "bg-red-500/10 text-red-400",
                          log.actor === "system" && "bg-yellow-500/10 text-yellow-400",
                        )}
                      >
                        <span className="font-bold">
                          {log.actor === "player" ? "You" : log.actor === "boss" ? activeBattle.bosses.name : ""}
                        </span>{" "}
                        {log.result}
                        {log.damage > 0 && <span className="ml-2 font-bold">-{log.damage} HP</span>}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-4">
              <Button
                onClick={() => performAction("attack")}
                disabled={isLoading}
                className={cn(
                  "bg-red-600 hover:bg-red-500 h-16 text-lg",
                  animatingAction === "attack" && "animate-pulse",
                )}
              >
                <Target className="mr-2 h-5 w-5" />
                Attack
              </Button>
              <Button
                onClick={() => performAction("defend")}
                disabled={isLoading}
                className={cn(
                  "bg-blue-600 hover:bg-blue-500 h-16 text-lg",
                  animatingAction === "defend" && "animate-pulse",
                )}
              >
                <ShieldIcon className="mr-2 h-5 w-5" />
                Defend
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
