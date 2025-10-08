-- Add new columns for multiple stats and bonuses to loot_items table
ALTER TABLE public.loot_items 
ADD COLUMN IF NOT EXISTS stats JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS bonuses JSONB DEFAULT '[]'::jsonb;

-- Update existing items to migrate old stat_bonus to new stats format
UPDATE public.loot_items
SET stats = jsonb_build_array(
  jsonb_build_object(
    'type', stat_bonus_type,
    'value', stat_bonus_value
  )
)
WHERE stat_bonus_type IS NOT NULL;

-- The old columns (stat_bonus_type, stat_bonus_value) are kept for backwards compatibility
-- but new items should use the stats and bonuses JSONB columns

COMMENT ON COLUMN public.loot_items.stats IS 'Array of stat objects: [{"type": "damage", "value": 15}, {"type": "critical_chance", "value": 0.5}]';
COMMENT ON COLUMN public.loot_items.bonuses IS 'Array of bonus multipliers: [{"type": "damage", "multiplier": 1.4}, {"type": "critical_damage", "multiplier": 1.2}]';
