-- Create custom type for menu item status
CREATE TYPE menu_item_status AS ENUM ('draft', 'pending_3d', 'live', 'hidden', 'sold_out');

-- Create restaurants table
CREATE TABLE restaurants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  theme_color TEXT,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create menu_items table
CREATE TABLE menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10, 2) NOT NULL,
  category TEXT,
  status menu_item_status NOT NULL DEFAULT 'draft',
  photo_url TEXT,
  model_url TEXT,
  view_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

-- TODO (Phase 1): Define strict RLS policies for owner access and public access
-- Placeholder policies for now to ensure RLS is not forgotten

-- Restaurants policies
CREATE POLICY "Public profiles are viewable by everyone."
  ON restaurants FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own restaurant."
  ON restaurants FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update own restaurant."
  ON restaurants FOR UPDATE
  USING (auth.uid() = owner_id);

-- Menu items policies
CREATE POLICY "Public items are viewable by everyone."
  ON menu_items FOR SELECT
  USING (status = 'live');

CREATE POLICY "Users can manage their own menu items."
  ON menu_items FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM restaurants
      WHERE restaurants.id = menu_items.restaurant_id
      AND restaurants.owner_id = auth.uid()
    )
  );
