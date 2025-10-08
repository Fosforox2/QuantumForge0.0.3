-- Seed some loot items
insert into public.loot_items (name, description, rarity, item_type, stats, bonuses, image_url) values
  (
    'Plasma Blade', 
    'A sword infused with plasma energy', 
    'rare', 
    'weapon', 
    '[{"type": "damage", "value": 25}]'::jsonb,
    '[]'::jsonb,
    '/placeholder.svg?height=100&width=100'
  ),
  (
    'Quantum Shield', 
    'A shield that phases through attacks', 
    'epic', 
    'armor', 
    '[{"type": "hp", "value": 150}]'::jsonb,
    '[]'::jsonb,
    '/placeholder.svg?height=100&width=100'
  ),
  (
    'Void Boots', 
    'Boots that allow faster movement through space', 
    'rare', 
    'accessory', 
    '[{"type": "speed", "value": 15}]'::jsonb,
    '[]'::jsonb,
    '/placeholder.svg?height=100&width=100'
  ),
  (
    'Nano Repair Kit', 
    'Instantly repairs equipment', 
    'common', 
    'consumable', 
    '[]'::jsonb,
    '[]'::jsonb,
    '/placeholder.svg?height=100&width=100'
  ),
  (
    'Stellar Gauntlets', 
    'Increases critical hit chance', 
    'legendary', 
    'accessory', 
    '[{"type": "crit_chance", "value": 20}]'::jsonb,
    '[]'::jsonb,
    '/placeholder.svg?height=100&width=100'
  ),
  (
    'Cosmic Armor', 
    'Armor forged from cosmic dust', 
    'epic', 
    'armor', 
    '[{"type": "hp", "value": 200}]'::jsonb,
    '[]'::jsonb,
    '/placeholder.svg?height=100&width=100'
  ),
  (
    'Energy Amplifier', 
    'Boosts all damage output', 
    'legendary', 
    'accessory', 
    '[{"type": "damage", "value": 50}]'::jsonb,
    '[]'::jsonb,
    '/placeholder.svg?height=100&width=100'
  ),
  (
    'Stealth Cloak', 
    'Increases evasion chance', 
    'rare', 
    'accessory', 
    '[{"type": "speed", "value": 10}]'::jsonb,
    '[]'::jsonb,
    '/placeholder.svg?height=100&width=100'
  );

-- Seed some bosses
insert into public.bosses (name, description, level, hp, damage, defense, reward_experience, reward_resources, image_url) values
  ('Void Serpent', 'A massive serpent that lurks in the void of space', 1, 500, 30, 10, 100, '{"crystal": 50, "metal": 30, "energy": 20}', '/placeholder.svg?height=200&width=200'),
  ('Plasma Titan', 'A colossal being made of pure plasma energy', 5, 1500, 60, 25, 300, '{"crystal": 150, "metal": 100, "plasma": 50}', '/placeholder.svg?height=200&width=200'),
  ('Dark Matter Entity', 'A mysterious creature from another dimension', 10, 3000, 100, 40, 600, '{"dark_matter": 100, "energy": 200, "plasma": 100}', '/placeholder.svg?height=200&width=200'),
  ('Cosmic Leviathan', 'The ultimate challenge for space warriors', 20, 10000, 200, 80, 2000, '{"crystal": 500, "metal": 500, "energy": 500, "plasma": 500, "dark_matter": 500}', '/placeholder.svg?height=200&width=200');
