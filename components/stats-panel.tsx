"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { InventoryItem, EquippedItems } from "@/lib/types"
import { equipItem, unequipItem } from "@/lib/actions/game"
import { useRouter } from "next/navigation"
import { Sword, Shield, Check, X } from "lucide-react"
import Image from "next/image"

interface InventoryTabProps {
  inventory: InventoryItem[]
  equipped: EquippedItems | null
}

export function InventoryTab({ inventory, equipped }: InventoryTabProps) {
  const [equipping, setEquipping] = useState<string | null>(null)
  const [unequipping, setUnequipping] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const router = useRouter()

  const handleEquip = async (itemId: string, itemType: "weapon" | "armor") => {
    setEquipping(itemId)
    setMessage(null)
    const result = await equipItem(itemId, itemType)
    if (result.error) {
      setMessage({ type: "error", text: result.error })
    } else {
      setMessage({ type: "success", text: "¡Item equipado!" })
    }
    setEquipping(null)
    router.refresh()
  }

  const handleUnequip = async (itemType: "weapon" | "armor") => {
    setUnequipping(itemType)
    setMessage(null)
    const result = await unequipItem(itemType)
    if (result.error) {
      setMessage({ type: "error", text: result.error })
    } else {
      setMessage({ type: "success", text: "¡Item desequipado!" })
    }
    setUnequipping(null)
    router.refresh()
  }

  const weapons = inventory.filter((inv) => inv.item.type === "weapon")
  const armors = inventory.filter((inv) => inv.item.type === "armor")

  const isEquipped = (itemId: string, type: "weapon" | "armor") => {
    if (type === "weapon") {
      return equipped?.equipped_weapon_id === itemId
    }
    return equipped?.equipped_armor_id === itemId
  }

  const isInvisibleEquipped = (type: "weapon" | "armor") => {
    if (type === "weapon") {
      return equipped?.equipped_weapon_id === "00000000-0000-0000-0000-000000000001"
    }
    return equipped?.equipped_armor_id === "00000000-0000-0000-0000-000000000002"
  }

  const renderItemCard = (inv: InventoryItem) => {
    const item = inv.item
    const equipped = isEquipped(item.id, item.type)
    const stats = item.stats

    return (
      <Card
        key={inv.id}
        className={`bg-slate-800/50 border-slate-700 backdrop-blur transition-all ${
          equipped ? "ring-2 ring-amber-500" : ""
        }`}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg text-amber-400 flex items-center gap-2">
                {item.type === "weapon" ? <Sword className="h-4 w-4" /> : <Shield className="h-4 w-4" />}
                {item.name}
              </CardTitle>
              <Badge variant="secondary" className="mt-1 w-fit text-xs">
                {item.type === "weapon" ? "Arma" : "Armadura"}
              </Badge>
            </div>
            {equipped && (
              <Badge className="bg-amber-500 text-white">
                <Check className="h-3 w-3 mr-1" />
                Equipado
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-center">
            <div className="relative w-20 h-20 bg-slate-900/50 rounded-lg border-2 border-slate-600 flex items-center justify-center">
              <Image
                src={item.image_url || "/placeholder.svg"}
                alt={item.name}
                width={64}
                height={64}
                className="object-contain"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1 text-xs">
            {stats.damage !== undefined && (
              <div className="flex justify-between bg-slate-900/30 p-1.5 rounded">
                <span className="text-slate-400">Daño:</span>
                <span className="text-red-400 font-semibold">{stats.damage}</span>
              </div>
            )}
            {stats.critChance !== undefined && (
              <div className="flex justify-between bg-slate-900/30 p-1.5 rounded">
                <span className="text-slate-400">Crítico:</span>
                <span className="text-orange-400 font-semibold">{stats.critChance}%</span>
              </div>
            )}
            {stats.poisonChance !== undefined && stats.poisonChance > 0 && (
              <div className="flex justify-between bg-slate-900/30 p-1.5 rounded">
                <span className="text-slate-400">Veneno:</span>
                <span className="text-green-400 font-semibold">{stats.poisonChance}%</span>
              </div>
            )}
            {stats.defense !== undefined && (
              <div className="flex justify-between bg-slate-900/30 p-1.5 rounded">
                <span className="text-slate-400">Defensa:</span>
                <span className="text-blue-400 font-semibold">{stats.defense}</span>
              </div>
            )}
            {stats.health !== undefined && (
              <div className="flex justify-between bg-slate-900/30 p-1.5 rounded">
                <span className="text-slate-400">Vida:</span>
                <span className="text-green-400 font-semibold">+{stats.health}</span>
              </div>
            )}
            {stats.resistance !== undefined && stats.resistance > 0 && (
              <div className="flex justify-between bg-slate-900/30 p-1.5 rounded">
                <span className="text-slate-400">Resist:</span>
                <span className="text-purple-400 font-semibold">{stats.resistance}%</span>
              </div>
            )}
            {stats.magicResist !== undefined && stats.magicResist > 0 && (
              <div className="flex justify-between bg-slate-900/30 p-1.5 rounded">
                <span className="text-slate-400">Res. Mag:</span>
                <span className="text-purple-400 font-semibold">{stats.magicResist}%</span>
              </div>
            )}
          </div>

          {!equipped && (
            <Button
              onClick={() => handleEquip(item.id, item.type)}
              disabled={equipping === item.id}
              className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-sm"
              size="sm"
            >
              {equipping === item.id ? "Equipando..." : "Equipar"}
            </Button>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {message && (
        <div
          className={`p-4 rounded-lg ${
            message.type === "success"
              ? "bg-green-900/30 border border-green-700 text-green-300"
              : "bg-red-900/30 border border-red-700 text-red-300"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Equipped Items Section */}
      <Card className="bg-gradient-to-br from-amber-900/30 to-orange-900/30 border-amber-700">
        <CardHeader>
          <CardTitle className="text-2xl text-amber-300">Items Equipados</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {/* Equipped Weapon Slot */}
            <div className="bg-slate-900/50 rounded-lg p-4 border-2 border-amber-600">
              <h3 className="text-sm font-semibold text-amber-400 mb-3 flex items-center gap-2">
                <Sword className="h-4 w-4" />
                Arma Equipada
              </h3>
              {equipped?.weapon && !isInvisibleEquipped("weapon") ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="relative w-16 h-16 bg-slate-800 rounded border-2 border-amber-500 flex items-center justify-center">
                      <Image
                        src={equipped.weapon.image_url || "/placeholder.svg"}
                        alt={equipped.weapon.name}
                        width={48}
                        height={48}
                        className="object-contain"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-amber-300">{equipped.weapon.name}</p>
                      <p className="text-xs text-slate-400">
                        Daño: {equipped.weapon.stats.damage} | Crítico: {equipped.weapon.stats.critChance}%
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleUnequip("weapon")}
                    disabled={unequipping === "weapon"}
                    variant="outline"
                    size="sm"
                    className="w-full mt-2 border-red-700 text-red-400 hover:bg-red-900/30"
                  >
                    {unequipping === "weapon" ? (
                      "Desequipando..."
                    ) : (
                      <span className="flex items-center gap-1">
                        <X className="h-3 w-3" />
                        Desequipar
                      </span>
                    )}
                  </Button>
                </div>
              ) : (
                <p className="text-slate-500 text-sm">Sin arma equipada</p>
              )}
            </div>

            {/* Equipped Armor Slot */}
            <div className="bg-slate-900/50 rounded-lg p-4 border-2 border-blue-600">
              <h3 className="text-sm font-semibold text-blue-400 mb-3 flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Armadura Equipada
              </h3>
              {equipped?.armor && !isInvisibleEquipped("armor") ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="relative w-16 h-16 bg-slate-800 rounded border-2 border-blue-500 flex items-center justify-center">
                      <Image
                        src={equipped.armor.image_url || "/placeholder.svg"}
                        alt={equipped.armor.name}
                        width={48}
                        height={48}
                        className="object-contain"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-blue-300">{equipped.armor.name}</p>
                      <p className="text-xs text-slate-400">
                        Defensa: {equipped.armor.stats.defense} | Vida: +{equipped.armor.stats.health}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleUnequip("armor")}
                    disabled={unequipping === "armor"}
                    variant="outline"
                    size="sm"
                    className="w-full mt-2 border-red-700 text-red-400 hover:bg-red-900/30"
                  >
                    {unequipping === "armor" ? (
                      "Desequipando..."
                    ) : (
                      <span className="flex items-center gap-1">
                        <X className="h-3 w-3" />
                        Desequipar
                      </span>
                    )}
                  </Button>
                </div>
              ) : (
                <p className="text-slate-500 text-sm">Sin armadura equipada</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weapons Inventory */}
      <div>
        <h2 className="text-2xl font-bold text-amber-400 mb-4 flex items-center gap-2">
          <Sword className="h-6 w-6" />
          Armas ({weapons.length})
        </h2>
        {weapons.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">{weapons.map(renderItemCard)}</div>
        ) : (
          <Card className="bg-slate-800/30 border-slate-700">
            <CardContent className="py-8 text-center text-slate-500">No tienes armas en tu inventario</CardContent>
          </Card>
        )}
      </div>

      {/* Armors Inventory */}
      <div>
        <h2 className="text-2xl font-bold text-blue-400 mb-4 flex items-center gap-2">
          <Shield className="h-6 w-6" />
          Armaduras ({armors.length})
        </h2>
        {armors.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">{armors.map(renderItemCard)}</div>
        ) : (
          <Card className="bg-slate-800/30 border-slate-700">
            <CardContent className="py-8 text-center text-slate-500">No tienes armaduras en tu inventario</CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
