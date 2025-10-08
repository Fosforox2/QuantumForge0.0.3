"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Rocket, ArrowUp, Clock, CheckCircle2, Gift } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface SpaceshipPanelProps {
  spaceship: any
  resources: any
}

export function SpaceshipPanel({ spaceship: initialSpaceship, resources: initialResources }: SpaceshipPanelProps) {
  const [spaceship, setSpaceship] = useState(initialSpaceship)
  const [resources, setResources] = useState(initialResources)
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null)
  const [isMissionComplete, setIsMissionComplete] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  const refreshSpaceshipData = async () => {
    try {
      const { data, error } = await supabase
        .from("spaceships")
        .select("*")
        .eq("user_id", initialSpaceship.user_id)
        .single()

      if (error) throw error

      if (data) {
        console.log("[v0] Refreshed spaceship data:", data)
        setSpaceship(data)
        return data
      }
    } catch (error) {
      console.error("[v0] Error refreshing spaceship data:", error)
    }
    return null
  }

  useEffect(() => {
    const fetchFreshData = async () => {
      try {
        const [spaceshipResult, resourcesResult] = await Promise.all([
          supabase.from("spaceships").select("*").eq("user_id", initialSpaceship.user_id).single(),
          supabase.from("resources").select("*").eq("user_id", initialSpaceship.user_id).single(),
        ])

        if (spaceshipResult.data) {
          console.log("[v0] Fresh spaceship data:", spaceshipResult.data)
          setSpaceship(spaceshipResult.data)
        }
        if (resourcesResult.data) {
          setResources(resourcesResult.data)
        }
      } catch (error) {
        console.error("[v0] Error fetching fresh data:", error)
      }
    }

    fetchFreshData()
  }, [initialSpaceship.user_id, supabase])

  // Calculate mission stats based on ship level
  const getMissionStats = (level: number) => {
    const baseDuration = 20 // 20 seconds base
    const baseReward = 250

    return {
      duration: Math.max(5, baseDuration - level * 5), // Faster missions at higher levels
      rewards: {
        crystal: baseReward * level,
        metal: baseReward * level,
        energy: Math.floor(baseReward * level * 0.8),
        plasma: Math.floor(baseReward * level * 0.5),
        dark_matter: Math.floor(baseReward * level * 0.3),
      },
    }
  }

  const stats = getMissionStats(spaceship?.level || 1)
  const upgradeCost = {
    crystal: 50 * spaceship?.level,
    metal: 50 * spaceship?.level,
    energy: 30 * spaceship?.level,
  }

  useEffect(() => {
    const checkMissionStatus = async () => {
      if (spaceship?.is_on_mission && spaceship?.mission_end_time) {
        const endTime = new Date(spaceship.mission_end_time).getTime()
        const now = Date.now()
        const remaining = Math.max(0, endTime - now)

        console.log("[v0] Mission check - End time:", new Date(endTime), "Now:", new Date(now), "Remaining:", remaining)

        setTimeRemaining(remaining)

        if (remaining <= 0 && !isMissionComplete) {
          console.log("[v0] Mission complete! Setting isMissionComplete to true")
          setIsMissionComplete(true)
        } else if (remaining > 0 && isMissionComplete) {
          setIsMissionComplete(false)
        }
      } else {
        setTimeRemaining(null)
        setIsMissionComplete(false)
      }
    }

    // Check immediately on mount
    checkMissionStatus()

    // Then check every second
    const interval = setInterval(checkMissionStatus, 1000)

    return () => clearInterval(interval)
  }, [spaceship, isMissionComplete])

  const startMission = async () => {
    setIsLoading(true)
    try {
      const now = new Date()
      const endTime = new Date(now.getTime() + stats.duration * 1000)

      console.log("[v0] Starting mission - Duration:", stats.duration, "End time:", endTime)

      const { error } = await supabase
        .from("spaceships")
        .update({
          is_on_mission: true,
          mission_start_time: now.toISOString(),
          mission_end_time: endTime.toISOString(),
        })
        .eq("user_id", spaceship.user_id)

      if (error) throw error

      setSpaceship({
        ...spaceship,
        is_on_mission: true,
        mission_start_time: now.toISOString(),
        mission_end_time: endTime.toISOString(),
      })
      setIsMissionComplete(false)
    } catch (error) {
      console.error("[v0] Error starting mission:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const claimRewards = async () => {
    setIsLoading(true)
    try {
      console.log("[v0] Claiming rewards:", stats.rewards)

      // Add resources
      const { error: resourceError } = await supabase
        .from("resources")
        .update({
          crystal: resources.crystal + stats.rewards.crystal,
          metal: resources.metal + stats.rewards.metal,
          energy: resources.energy + stats.rewards.energy,
          plasma: resources.plasma + stats.rewards.plasma,
          dark_matter: resources.dark_matter + stats.rewards.dark_matter,
        })
        .eq("user_id", spaceship.user_id)

      if (resourceError) throw resourceError

      // Update spaceship status
      const { error: shipError } = await supabase
        .from("spaceships")
        .update({
          is_on_mission: false,
          mission_start_time: null,
          mission_end_time: null,
        })
        .eq("user_id", spaceship.user_id)

      if (shipError) throw shipError

      const newResources = {
        ...resources,
        crystal: resources.crystal + stats.rewards.crystal,
        metal: resources.metal + stats.rewards.metal,
        energy: resources.energy + stats.rewards.energy,
        plasma: resources.plasma + stats.rewards.plasma,
        dark_matter: resources.dark_matter + stats.rewards.dark_matter,
      }

      setSpaceship({
        ...spaceship,
        is_on_mission: false,
        mission_start_time: null,
        mission_end_time: null,
      })
      setResources(newResources)
      setIsMissionComplete(false)
      setTimeRemaining(null)

      console.log("[v0] Rewards claimed successfully! New resources:", newResources)
      router.refresh()

    } catch (error) {
      console.error("[v0] Error claiming rewards:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const upgradeShip = async () => {
    if (
      resources.crystal < upgradeCost.crystal ||
      resources.metal < upgradeCost.metal ||
      resources.energy < upgradeCost.energy
    ) {
      return
    }

    setIsLoading(true)
    try {
      // Deduct resources
      const { error: resourceError } = await supabase
        .from("resources")
        .update({
          crystal: resources.crystal - upgradeCost.crystal,
          metal: resources.metal - upgradeCost.metal,
          energy: resources.energy - upgradeCost.energy,
        })
        .eq("user_id", spaceship.user_id)

      if (resourceError) throw resourceError

      // Upgrade ship
      const { error: shipError } = await supabase
        .from("spaceships")
        .update({
          level: spaceship.level + 1,
        })
        .eq("user_id", spaceship.user_id)

      if (shipError) throw shipError

      router.refresh()
    } catch (error) {
      console.error("[v0] Error upgrading ship:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  const canUpgrade =
    resources.crystal >= upgradeCost.crystal &&
    resources.metal >= upgradeCost.metal &&
    resources.energy >= upgradeCost.energy

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Spaceship Status */}
      <Card className="border-cyan-500/20 bg-slate-900/60 backdrop-blur-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                <Rocket className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <CardTitle className="text-cyan-400">Your Spaceship</CardTitle>
                <CardDescription className="text-slate-400">Level {spaceship?.level}</CardDescription>
              </div>
            </div>
            <Badge variant="outline" className="border-cyan-500/30 text-cyan-400">
              Active
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Mission Status */}
          {isMissionComplete ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-green-400">
                <Gift className="w-4 h-4" />
                Mission complete! Rewards ready to claim
              </div>
              <Button
                onClick={claimRewards}
                disabled={isLoading}
                className="w-full bg-green-600 hover:bg-green-500 animate-pulse"
              >
                <Gift className="mr-2 h-4 w-4" />
                Claim Rewards
              </Button>
              <div className="grid grid-cols-2 gap-2 text-xs p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                <div className="flex justify-between">
                  <span className="text-slate-400">Crystal:</span>
                  <span className="text-cyan-400">+{stats.rewards.crystal}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Metal:</span>
                  <span className="text-slate-400">+{stats.rewards.metal}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Energy:</span>
                  <span className="text-yellow-400">+{stats.rewards.energy}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Plasma:</span>
                  <span className="text-purple-400">+{stats.rewards.plasma}</span>
                </div>
                <div className="flex justify-between col-span-2">
                  <span className="text-slate-400">Dark Matter:</span>
                  <span className="text-indigo-400">+{stats.rewards.dark_matter}</span>
                </div>
              </div>
            </div>
          ) : spaceship?.is_on_mission ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Mission in progress</span>
                <span className="text-cyan-400 font-mono">{timeRemaining !== null && formatTime(timeRemaining)}</span>
              </div>
              <Progress
                value={
                  timeRemaining !== null ? ((stats.duration * 1000 - timeRemaining) / (stats.duration * 1000)) * 100 : 0
                }
              />
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <Clock className="w-4 h-4" />
                Collecting resources...
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-green-400">
                <CheckCircle2 className="w-4 h-4" />
                Ready for mission
              </div>
              <Button onClick={startMission} disabled={isLoading} className="w-full bg-cyan-600 hover:bg-cyan-500">
                <Rocket className="mr-2 h-4 w-4" />
                Start Mission ({stats.duration}s)
              </Button>
            </div>
          )}

          {/* Mission Rewards */}
          {!isMissionComplete && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-slate-300">Mission Rewards</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>Crystal:</span>
                  <span className="text-cyan-400">+{stats.rewards.crystal}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Metal:</span>
                  <span className="text-slate-400">+{stats.rewards.metal}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Energy:</span>
                  <span className="text-yellow-400">+{stats.rewards.energy}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Plasma:</span>
                  <span className="text-purple-400">+{stats.rewards.plasma}</span>
                </div>
                <div className="flex justify-between text-sm col-span-2">
                  <span className="text-slate-400">Dark Matter:</span>
                  <span className="text-indigo-400">+{stats.rewards.dark_matter}</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upgrade Ship */}
      <Card className="border-cyan-500/20 bg-slate-900/60 backdrop-blur-xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center">
              <ArrowUp className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <CardTitle className="text-cyan-400">Upgrade Ship</CardTitle>
              <CardDescription className="text-slate-400">Improve collection efficiency</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Current Level:</span>
              <span className="text-cyan-400 font-bold">{spaceship?.level}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Next Level:</span>
              <span className="text-cyan-400 font-bold">{spaceship?.level + 1}</span>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-medium text-slate-300">Upgrade Cost</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Crystal:</span>
                <span className={resources.crystal >= upgradeCost.crystal ? "text-cyan-400" : "text-red-400"}>
                  {upgradeCost.crystal}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Metal:</span>
                <span className={resources.metal >= upgradeCost.metal ? "text-slate-400" : "text-red-400"}>
                  {upgradeCost.metal}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Energy:</span>
                <span className={resources.energy >= upgradeCost.energy ? "text-yellow-400" : "text-red-400"}>
                  {upgradeCost.energy}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-medium text-slate-300">Benefits</h4>
            <ul className="space-y-1 text-sm text-slate-400">
              <li>• Faster mission completion</li>
              <li>• More resources per mission</li>
              <li>• Unlock rare resource types</li>
            </ul>
          </div>

          <Button
            onClick={upgradeShip}
            disabled={!canUpgrade || isLoading || spaceship?.is_on_mission}
            className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50"
          >
            <ArrowUp className="mr-2 h-4 w-4" />
            Upgrade to Level {spaceship?.level + 1}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
