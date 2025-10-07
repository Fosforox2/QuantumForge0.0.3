"use client"

import { Gem, Wrench, Zap, Droplet, Atom } from "lucide-react"

interface ResourceDisplayProps {
  resources: {
    crystal: number
    metal: number
    energy: number
    plasma: number
    dark_matter: number
  }
}

export function ResourceDisplay({ resources }: ResourceDisplayProps) {
  const resourceConfig = [
    { name: "Crystal", value: resources?.crystal || 0, icon: Gem, color: "text-cyan-400" },
    { name: "Metal", value: resources?.metal || 0, icon: Wrench, color: "text-slate-400" },
    { name: "Energy", value: resources?.energy || 0, icon: Zap, color: "text-yellow-400" },
    { name: "Plasma", value: resources?.plasma || 0, icon: Droplet, color: "text-purple-400" },
    { name: "Dark Matter", value: resources?.dark_matter || 0, icon: Atom, color: "text-indigo-400" },
  ]

  return (
    <div className="flex flex-wrap gap-6">
      {resourceConfig.map((resource) => {
        const Icon = resource.icon
        return (
          <div key={resource.name} className="flex items-center gap-2">
            <Icon className={`w-5 h-5 ${resource.color}`} />
            <div className="flex items-baseline gap-1">
              <span className="text-sm text-slate-400">{resource.name}:</span>
              <span className={`text-lg font-bold ${resource.color}`}>{resource.value.toLocaleString()}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
