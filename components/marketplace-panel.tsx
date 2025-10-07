"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ShoppingCart, Package, TrendingUp, X } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

export function MarketplacePanel() {
  const [activeTab, setActiveTab] = useState("browse")
  const [listings, setListings] = useState<any[]>([])
  const [myInventory, setMyInventory] = useState<any[]>([])
  const [myListings, setMyListings] = useState<any[]>([])
  const [resources, setResources] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      // Load marketplace listings
      const { data: listingsData } = await supabase
        .from("marketplace_listings")
        .select(
          `
          *,
          loot_items (*),
          profiles!marketplace_listings_seller_id_fkey (username)
        `,
        )
        .eq("is_active", true)
        .neq("seller_id", user.id)

      setListings(listingsData || [])

      // Load user inventory
      const { data: inventoryData } = await supabase
        .from("user_inventory")
        .select("*, loot_items (*)")
        .eq("user_id", user.id)
        .eq("is_equipped", false)

      setMyInventory(inventoryData || [])

      // Load user's listings
      const { data: myListingsData } = await supabase
        .from("marketplace_listings")
        .select("*, loot_items (*)")
        .eq("seller_id", user.id)
        .eq("is_active", true)

      setMyListings(myListingsData || [])

      // Load resources
      const { data: resourcesData } = await supabase.from("resources").select("*").eq("user_id", user.id).single()

      setResources(resourcesData)
    } catch (error) {
      console.error("[v0] Error loading marketplace data:", error)
    }
  }

  const buyItem = async (listing: any) => {
    if (!resources || resources.crystal < listing.price) return

    setIsLoading(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      // Deduct crystal from buyer
      const { error: buyerError } = await supabase
        .from("resources")
        .update({
          crystal: resources.crystal - listing.price,
        })
        .eq("user_id", user.id)

      if (buyerError) throw buyerError

      // Add crystal to seller
      const { data: sellerResources } = await supabase
        .from("resources")
        .select("crystal")
        .eq("user_id", listing.seller_id)
        .single()

      if (sellerResources) {
        await supabase
          .from("resources")
          .update({
            crystal: sellerResources.crystal + listing.price,
          })
          .eq("user_id", listing.seller_id)
      }

      // Add item to buyer's inventory
      const { error: inventoryError } = await supabase.from("user_inventory").insert({
        user_id: user.id,
        loot_item_id: listing.loot_item_id,
        quantity: listing.quantity,
      })

      if (inventoryError) throw inventoryError

      // Mark listing as inactive
      const { error: listingError } = await supabase
        .from("marketplace_listings")
        .update({ is_active: false })
        .eq("id", listing.id)

      if (listingError) throw listingError

      // Reload data
      await loadData()
      router.refresh()
    } catch (error) {
      console.error("[v0] Error buying item:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const listItem = async (inventoryItem: any, price: number) => {
    if (price <= 0) return

    setIsLoading(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      // Create listing
      const { error: listingError } = await supabase.from("marketplace_listings").insert({
        seller_id: user.id,
        loot_item_id: inventoryItem.loot_item_id,
        price: price,
        quantity: inventoryItem.quantity,
      })

      if (listingError) throw listingError

      // Remove from inventory
      const { error: inventoryError } = await supabase.from("user_inventory").delete().eq("id", inventoryItem.id)

      if (inventoryError) throw inventoryError

      // Reload data
      await loadData()
    } catch (error) {
      console.error("[v0] Error listing item:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const cancelListing = async (listingId: string, lootItemId: string, quantity: number) => {
    setIsLoading(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      // Mark listing as inactive
      const { error: listingError } = await supabase
        .from("marketplace_listings")
        .update({ is_active: false })
        .eq("id", listingId)

      if (listingError) throw listingError

      // Return item to inventory
      const { error: inventoryError } = await supabase.from("user_inventory").insert({
        user_id: user.id,
        loot_item_id: lootItemId,
        quantity: quantity,
      })

      if (inventoryError) throw inventoryError

      // Reload data
      await loadData()
    } catch (error) {
      console.error("[v0] Error canceling listing:", error)
    } finally {
      setIsLoading(false)
    }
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
    <div className="space-y-6">
      <Card className="border-cyan-500/20 bg-slate-900/60 backdrop-blur-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                <ShoppingCart className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <CardTitle className="text-cyan-400">Marketplace</CardTitle>
                <CardDescription className="text-slate-400">Trade items with other players</CardDescription>
              </div>
            </div>
            {resources && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-400">Your Crystal:</span>
                <span className="text-lg font-bold text-cyan-400">{resources.crystal.toLocaleString()}</span>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="bg-slate-800/60 border border-cyan-500/20">
              <TabsTrigger value="browse" className="data-[state=active]:bg-cyan-600 data-[state=active]:text-white">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Browse
              </TabsTrigger>
              <TabsTrigger value="sell" className="data-[state=active]:bg-cyan-600 data-[state=active]:text-white">
                <TrendingUp className="w-4 h-4 mr-2" />
                Sell Items
              </TabsTrigger>
              <TabsTrigger
                value="my-listings"
                className="data-[state=active]:bg-cyan-600 data-[state=active]:text-white"
              >
                <Package className="w-4 h-4 mr-2" />
                My Listings
              </TabsTrigger>
            </TabsList>

            {/* Browse Tab */}
            <TabsContent value="browse" className="space-y-4 mt-6">
              {listings.length === 0 ? (
                <div className="text-center py-12 text-slate-400">No items available in the marketplace</div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {listings.map((listing) => (
                    <Card key={listing.id} className="border-cyan-500/20 bg-slate-800/40">
                      <CardContent className="pt-6 space-y-3">
                        <div className="flex items-start justify-between">
                          <Badge variant="outline" className={getRarityColor(listing.loot_items.rarity)}>
                            {listing.loot_items.rarity}
                          </Badge>
                          <span className="text-xs text-slate-500">by {listing.profiles?.username}</span>
                        </div>
                        <div className="w-full h-24 bg-slate-900 rounded flex items-center justify-center">
                          <img
                            src={listing.loot_items.image_url || "/placeholder.svg"}
                            alt={listing.loot_items.name}
                            className="w-20 h-20 object-contain"
                          />
                        </div>
                        <div>
                          <h4 className="font-bold text-cyan-400">{listing.loot_items.name}</h4>
                          <p className="text-xs text-slate-400 line-clamp-2">{listing.loot_items.description}</p>
                        </div>
                        {listing.loot_items.stat_bonus_type && (
                          <div className="text-xs text-slate-400">
                            Bonus: <span className="text-cyan-400">+{listing.loot_items.stat_bonus_value}</span>{" "}
                            {listing.loot_items.stat_bonus_type}
                          </div>
                        )}
                        <div className="flex items-center justify-between pt-2 border-t border-cyan-500/20">
                          <div className="flex items-baseline gap-1">
                            <span className="text-lg font-bold text-cyan-400">{listing.price}</span>
                            <span className="text-xs text-slate-400">Crystal</span>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => buyItem(listing)}
                            disabled={isLoading || !resources || resources.crystal < listing.price}
                            className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50"
                          >
                            Buy
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Sell Tab */}
            <TabsContent value="sell" className="space-y-4 mt-6">
              {myInventory.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  No items in your inventory to sell. Open loot boxes to get items!
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {myInventory.map((item) => (
                    <SellItemCard
                      key={item.id}
                      item={item}
                      onList={listItem}
                      isLoading={isLoading}
                      getRarityColor={getRarityColor}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            {/* My Listings Tab */}
            <TabsContent value="my-listings" className="space-y-4 mt-6">
              {myListings.length === 0 ? (
                <div className="text-center py-12 text-slate-400">You have no active listings</div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {myListings.map((listing) => (
                    <Card key={listing.id} className="border-cyan-500/20 bg-slate-800/40">
                      <CardContent className="pt-6 space-y-3">
                        <div className="flex items-start justify-between">
                          <Badge variant="outline" className={getRarityColor(listing.loot_items.rarity)}>
                            {listing.loot_items.rarity}
                          </Badge>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => cancelListing(listing.id, listing.loot_item_id, listing.quantity)}
                            disabled={isLoading}
                            className="h-6 w-6 p-0 text-slate-400 hover:text-red-400"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="w-full h-24 bg-slate-900 rounded flex items-center justify-center">
                          <img
                            src={listing.loot_items.image_url || "/placeholder.svg"}
                            alt={listing.loot_items.name}
                            className="w-20 h-20 object-contain"
                          />
                        </div>
                        <div>
                          <h4 className="font-bold text-cyan-400">{listing.loot_items.name}</h4>
                          <p className="text-xs text-slate-400 line-clamp-2">{listing.loot_items.description}</p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-cyan-500/20">
                          <div className="flex items-baseline gap-1">
                            <span className="text-lg font-bold text-cyan-400">{listing.price}</span>
                            <span className="text-xs text-slate-400">Crystal</span>
                          </div>
                          <Badge variant="outline" className="border-green-500/30 text-green-400">
                            Listed
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

function SellItemCard({ item, onList, isLoading, getRarityColor }: any) {
  const [price, setPrice] = useState("")

  const handleList = () => {
    const priceNum = Number.parseInt(price)
    if (priceNum > 0) {
      onList(item, priceNum)
      setPrice("")
    }
  }

  return (
    <Card className="border-cyan-500/20 bg-slate-800/40">
      <CardContent className="pt-6 space-y-3">
        <Badge variant="outline" className={getRarityColor(item.loot_items.rarity)}>
          {item.loot_items.rarity}
        </Badge>
        <div className="w-full h-24 bg-slate-900 rounded flex items-center justify-center">
          <img
            src={item.loot_items.image_url || "/placeholder.svg"}
            alt={item.loot_items.name}
            className="w-20 h-20 object-contain"
          />
        </div>
        <div>
          <h4 className="font-bold text-cyan-400">{item.loot_items.name}</h4>
          <p className="text-xs text-slate-400 line-clamp-2">{item.loot_items.description}</p>
        </div>
        {item.loot_items.stat_bonus_type && (
          <div className="text-xs text-slate-400">
            Bonus: <span className="text-cyan-400">+{item.loot_items.stat_bonus_value}</span>{" "}
            {item.loot_items.stat_bonus_type}
          </div>
        )}
        <div className="space-y-2 pt-2 border-t border-cyan-500/20">
          <Label htmlFor={`price-${item.id}`} className="text-xs text-slate-400">
            Set Price (Crystal)
          </Label>
          <div className="flex gap-2">
            <Input
              id={`price-${item.id}`}
              type="number"
              placeholder="100"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="bg-slate-900 border-cyan-500/30 text-slate-100"
            />
            <Button
              size="sm"
              onClick={handleList}
              disabled={isLoading || !price || Number.parseInt(price) <= 0}
              className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50"
            >
              List
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
