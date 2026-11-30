-- =============================================================================
-- ATELIER HOME — Initial Seed Data for Supabase / PostgreSQL
-- =============================================================================

-- 1. Admin & Demo Customer Profiles
INSERT INTO public.profiles (email, full_name, phone, role, blocked)
VALUES
  ('admin@atelierhome.com', 'Elena Vance', '+52 55 4120 8800', 'ADMIN', FALSE),
  ('cliente@atelierhome.com', 'Mateo Rivera', '+52 55 8392 1400', 'CUSTOMER', FALSE)
ON CONFLICT (email) DO NOTHING;

-- 2. Categories
INSERT INTO public.categories (slug, name_es, name_en, visible, sort_order)
VALUES
  ('all', 'Todo', 'All', TRUE, 0),
  ('living', 'Sala', 'Living Room', TRUE, 1),
  ('dining', 'Comedor', 'Dining', TRUE, 2),
  ('bedroom', 'Recámara', 'Bedroom', TRUE, 3),
  ('office', 'Oficina', 'Home Office', TRUE, 4),
  ('outdoor', 'Exterior', 'Outdoor', TRUE, 5),
  ('lighting', 'Iluminación', 'Lighting', TRUE, 6),
  ('decor', 'Decoración', 'Decor', TRUE, 7)
ON CONFLICT (slug) DO NOTHING;

-- 3. Featured Products
INSERT INTO public.products (
  slug, name_es, name_en, description_es, description_en,
  category_slug, price, compare_at_price,
  height_cm, width_cm, depth_cm,
  materials_es, materials_en,
  rating, review_count, images, is_featured, is_new, active
)
VALUES
  (
    'sofa-modular-valencia-lino',
    'Sofá Modular Valencia Lino',
    'Valencia Linen Modular Sofa',
    'Silueta arquitectónica de perfil bajo tapizada en lino belga lavado a la piedra, con estructura interna de roble macizo.',
    'Low-profile architectural silhouette upholstered in stone-washed Belgian linen with a solid oak frame.',
    'living', 1890, 2290, 76, 245, 102,
    'Lino belga, roble europeo, espuma HR',
    'Belgian linen, European oak, HR foam',
    4.9, 42,
    ARRAY[
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=1000&q=85'
    ],
    TRUE, TRUE, TRUE
  ),
  (
    'mesa-comedor-oslo-roble',
    'Mesa de Comedor Oslo Roble',
    'Oslo Solid Oak Dining Table',
    'Mesa para 8 comensales elaborada en tablones de roble europeo certificado FSC.',
    'Eight-seater dining table crafted from FSC-certified European oak planks.',
    'dining', 1450, 1750, 75, 220, 100,
    'Roble europeo macizo, aceite mate',
    'Solid European oak, matte oil',
    4.9, 37,
    ARRAY[
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1000&q=85'
    ],
    TRUE, FALSE, TRUE
  ),
  (
    'lampara-pie-arco-travertino',
    'Lámpara de Pie Arco Travertino',
    'Travertine Arc Floor Lamp',
    'Base cilíndrica maciza de travertino natural que sostiene un arco esbelto de latón envejecido.',
    'Solid cylindrical travertine base anchoring a slender aged-brass arc.',
    'lighting', 420, 490, 192, 42, 120,
    'Travertino, latón envejecido, lino',
    'Travertine, aged brass, linen',
    4.9, 44,
    ARRAY[
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=85'
    ],
    TRUE, TRUE, TRUE
  )
ON CONFLICT (slug) DO NOTHING;

-- 4. Demo Coupons
INSERT INTO public.coupons (code, discount_percent, description_es, description_en, active)
VALUES
  ('HOGAR10', 10, '10% de bienvenida en toda la tienda', '10% welcome discount storewide', TRUE),
  ('ATELIER15', 15, '15% en colección Otoño/Invierno', '15% off Autumn/Winter collection', TRUE)
ON CONFLICT (code) DO NOTHING;
