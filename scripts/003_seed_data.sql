-- Seed some loot items
INSERT INTO public.loot_items
(name, description, rarity, item_type, stats, bonuses, image_url)
VALUES
(
  'Plasma Blade',
  'A sword infused with plasma energy',
  'rare',
  'weapon',
  '[{"type": "damage", "value": 25}, {"type": "crit_chance", "value": 5}]'::jsonb,
  '[{"type": "damage", "multiplier": 1.2}]'::jsonb,
  '/images/plasma_blade.svg'
),
(
  'Quantum Shield',
  'A shield that phases through attacks',
  'epic',
  'armor',
  '[{"type": "hp", "value": 150}, {"type": "defense", "value": 20}]'::jsonb,
  '[{"type": "hp", "multiplier": 1.1}]'::jsonb,
  '/images/quantum_shield.svg'
),
(
  'Void Boots',
  'Boots that allow faster movement through space',
  'rare',
  'accessory',
  '[{"type": "speed", "value": 15}]'::jsonb,
  '[{"type": "speed", "multiplier": 1.3}]'::jsonb,
  '/images/void_boots.svg'
),
(
  'Nano Repair Kit',
  'Instantly repairs equipment',
  'common',
  'consumable',
  '[]'::jsonb,
  '[{"type": "repair", "multiplier": 1.5}]'::jsonb,
  '/images/nano_repair_kit.svg'
),
(
  'Stellar Gauntlets',
  'Increases critical hit chance',
  'legendary',
  'accessory',
  '[{"type": "crit_chance", "value": 2}]'::jsonb,
  '[{"type": "damage", "multiplier": 1.4}]'::jsonb,
  '/images/stellar_gauntlets.svg'
);


INSERT INTO public.stats_generator 
(stat_name, display_name, description, applicable_to, rarity_weights, base_min, base_max, bonus_min, bonus_max, is_percentage)
VALUES
('damage', 'Daño', 'Aumenta el daño total infligido por ataques.', ARRAY['weapon', 'accessory'], '{"common": 0.7, "rare": 0.2, "epic": 0.08, "legendary": 0.02}'::jsonb, 5, 50, 1.1, 1.8, FALSE),
('hp', 'Vida', 'Aumenta los puntos de vida del jugador.', ARRAY['armor'], '{"common": 0.6, "rare": 0.25, "epic": 0.1, "legendary": 0.05}'::jsonb, 50, 300, 1.05, 1.5, FALSE),
('speed', 'Velocidad', 'Incrementa la probabilidad de realizar un doble ataque.', ARRAY['accessory', 'boots'], '{"common": 0.5, "rare": 0.3, "epic": 0.15, "legendary": 0.05}'::jsonb, 1, 20, 1.02, 1.4, FALSE),
('crit_chance', 'Probabilidad de Crítico', 'Aumenta la probabilidad de causar un golpe crítico.', ARRAY['weapon', 'accessory'], '{"common": 0.5, "rare": 0.3, "epic": 0.15, "legendary": 0.05}'::jsonb, 1, 25, 1.1, 2.0, TRUE),
('crit_damage', 'Daño Crítico', 'Multiplica el daño de los golpes críticos.', ARRAY['weapon', 'accessory'], '{"common": 0.5, "rare": 0.3, "epic": 0.15, "legendary": 0.05}'::jsonb, 10, 50, 1.1, 1.8, FALSE);


-- Seed some bosses
insert into public.bosses (name, description, level, hp, damage, defense, reward_experience, reward_resources, image_url) values
  ('Void Serpent', 'A massive serpent that lurks in the void of space', 1, 500, 30, 10, 100, '{"crystal": 50, "metal": 30, "energy": 20}', '/placeholder.svg?height=200&width=200'),
  ('Plasma Titan', 'A colossal being made of pure plasma energy', 5, 1500, 60, 25, 300, '{"crystal": 150, "metal": 100, "plasma": 50}', '/placeholder.svg?height=200&width=200'),
  ('Dark Matter Entity', 'A mysterious creature from another dimension', 10, 3000, 100, 40, 600, '{"dark_matter": 100, "energy": 200, "plasma": 100}', '/placeholder.svg?height=200&width=200'),
  ('Cosmic Leviathan', 'The ultimate challenge for space warriors', 20, 10000, 200, 80, 2000, '{"crystal": 500, "metal": 500, "energy": 500, "plasma": 500, "dark_matter": 500}', '/placeholder.svg?height=200&width=200');
