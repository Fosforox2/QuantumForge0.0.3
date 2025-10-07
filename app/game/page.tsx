import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { GameDashboard } from "@/components/game-dashboard"

export default async function GamePage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Fetch user data
  const [profileData, spaceshipData, resourcesData, equipmentData] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", data.user.id).single(),
    supabase.from("spaceships").select("*").eq("user_id", data.user.id).single(),
    supabase.from("resources").select("*").eq("user_id", data.user.id).single(),
    supabase.from("equipment").select("*").eq("user_id", data.user.id).single(),
  ])

  return (
    <GameDashboard
      user={data.user}
      profile={profileData.data}
      spaceship={spaceshipData.data}
      resources={resourcesData.data}
      equipment={equipmentData.data}
    />
  )
}
