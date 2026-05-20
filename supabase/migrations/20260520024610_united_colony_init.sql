-- United Colony - Initial Schema Migration
-- Tables: user_profiles, posts, post_comments, alerts, marketplace_listings, events, messages, conversations

-- ============================================================
-- 1. TYPES
-- ============================================================
DROP TYPE IF EXISTS public.user_role CASCADE;
CREATE TYPE public.user_role AS ENUM ('resident', 'admin', 'security');

DROP TYPE IF EXISTS public.post_category CASCADE;
CREATE TYPE public.post_category AS ENUM ('alert', 'news', 'lost', 'event', 'report');

DROP TYPE IF EXISTS public.alert_type CASCADE;
CREATE TYPE public.alert_type AS ENUM ('security', 'emergency', 'maintenance', 'info');

DROP TYPE IF EXISTS public.alert_status CASCADE;
CREATE TYPE public.alert_status AS ENUM ('active', 'pending', 'resolved');

DROP TYPE IF EXISTS public.listing_category CASCADE;
CREATE TYPE public.listing_category AS ENUM ('servicios', 'productos', 'inmuebles', 'empleos');

DROP TYPE IF EXISTS public.event_category CASCADE;
CREATE TYPE public.event_category AS ENUM ('reunion', 'actividad', 'mantenimiento', 'festivo');

-- ============================================================
-- 2. CORE TABLES
-- ============================================================

-- User profiles (linked to auth.users via trigger)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT '',
  address TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  role public.user_role DEFAULT 'resident'::public.user_role,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Community posts
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  category public.post_category NOT NULL DEFAULT 'news'::public.post_category,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  location TEXT DEFAULT '',
  urgent BOOLEAN DEFAULT false,
  image_url TEXT DEFAULT '',
  reactions JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Post comments
CREATE TABLE IF NOT EXISTS public.post_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE,
  author_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Alerts
CREATE TABLE IF NOT EXISTS public.alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
  alert_type public.alert_type NOT NULL DEFAULT 'info'::public.alert_type,
  alert_status public.alert_status NOT NULL DEFAULT 'active'::public.alert_status,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  location TEXT DEFAULT '',
  urgent BOOLEAN DEFAULT false,
  updates JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Marketplace listings
CREATE TABLE IF NOT EXISTS public.marketplace_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  category public.listing_category NOT NULL DEFAULT 'servicios'::public.listing_category,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  price TEXT NOT NULL,
  location TEXT DEFAULT '',
  verified BOOLEAN DEFAULT false,
  featured BOOLEAN DEFAULT false,
  emoji TEXT DEFAULT '🏪',
  rating NUMERIC(3,1) DEFAULT 5.0,
  review_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Events
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
  category public.event_category NOT NULL DEFAULT 'actividad'::public.event_category,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  event_date DATE NOT NULL,
  event_time TEXT DEFAULT '',
  location TEXT DEFAULT '',
  attendee_count INTEGER DEFAULT 0,
  important BOOLEAN DEFAULT false,
  emoji TEXT DEFAULT '🗓️',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Conversations (for messaging)
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_one UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  participant_two UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  last_message TEXT DEFAULT '',
  last_message_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Messages
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 3. INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_posts_author_id ON public.posts(author_id);
CREATE INDEX IF NOT EXISTS idx_posts_category ON public.posts(category);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON public.posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_post_comments_post_id ON public.post_comments(post_id);
CREATE INDEX IF NOT EXISTS idx_alerts_type ON public.alerts(alert_type);
CREATE INDEX IF NOT EXISTS idx_alerts_status ON public.alerts(alert_status);
CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON public.alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_marketplace_seller_id ON public.marketplace_listings(seller_id);
CREATE INDEX IF NOT EXISTS idx_marketplace_category ON public.marketplace_listings(category);
CREATE INDEX IF NOT EXISTS idx_events_date ON public.events(event_date);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at);
CREATE INDEX IF NOT EXISTS idx_conversations_p1 ON public.conversations(participant_one);
CREATE INDEX IF NOT EXISTS idx_conversations_p2 ON public.conversations(participant_two);

-- ============================================================
-- 4. FUNCTIONS (BEFORE RLS POLICIES)
-- ============================================================

-- Auto-create user_profiles when auth user is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, full_name, avatar_url, role, phone, address)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'resident')::public.user_role,
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    COALESCE(NEW.raw_user_meta_data->>'address', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

-- Check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT EXISTS (
  SELECT 1 FROM public.user_profiles
  WHERE id = auth.uid() AND role = 'admin'::public.user_role
)
$$;

-- ============================================================
-- 5. ENABLE RLS
-- ============================================================
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 6. RLS POLICIES
-- ============================================================

-- user_profiles: own row management + public read
DROP POLICY IF EXISTS "users_manage_own_profile" ON public.user_profiles;
CREATE POLICY "users_manage_own_profile"
ON public.user_profiles FOR ALL TO authenticated
USING (id = auth.uid()) WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "users_read_all_profiles" ON public.user_profiles;
CREATE POLICY "users_read_all_profiles"
ON public.user_profiles FOR SELECT TO authenticated
USING (true);

-- posts: all authenticated can read, owners can write
DROP POLICY IF EXISTS "posts_public_read" ON public.posts;
CREATE POLICY "posts_public_read"
ON public.posts FOR SELECT TO authenticated
USING (true);

DROP POLICY IF EXISTS "posts_owner_insert" ON public.posts;
CREATE POLICY "posts_owner_insert"
ON public.posts FOR INSERT TO authenticated
WITH CHECK (author_id = auth.uid());

DROP POLICY IF EXISTS "posts_owner_update" ON public.posts;
CREATE POLICY "posts_owner_update"
ON public.posts FOR UPDATE TO authenticated
USING (author_id = auth.uid()) WITH CHECK (author_id = auth.uid());

DROP POLICY IF EXISTS "posts_owner_delete" ON public.posts;
CREATE POLICY "posts_owner_delete"
ON public.posts FOR DELETE TO authenticated
USING (author_id = auth.uid());

-- post_comments: all authenticated can read, owners can write
DROP POLICY IF EXISTS "comments_public_read" ON public.post_comments;
CREATE POLICY "comments_public_read"
ON public.post_comments FOR SELECT TO authenticated
USING (true);

DROP POLICY IF EXISTS "comments_owner_write" ON public.post_comments;
CREATE POLICY "comments_owner_write"
ON public.post_comments FOR INSERT TO authenticated
WITH CHECK (author_id = auth.uid());

DROP POLICY IF EXISTS "comments_owner_delete" ON public.post_comments;
CREATE POLICY "comments_owner_delete"
ON public.post_comments FOR DELETE TO authenticated
USING (author_id = auth.uid());

-- alerts: all authenticated can read, authenticated can create
DROP POLICY IF EXISTS "alerts_public_read" ON public.alerts;
CREATE POLICY "alerts_public_read"
ON public.alerts FOR SELECT TO authenticated
USING (true);

DROP POLICY IF EXISTS "alerts_authenticated_insert" ON public.alerts;
CREATE POLICY "alerts_authenticated_insert"
ON public.alerts FOR INSERT TO authenticated
WITH CHECK (reporter_id = auth.uid());

DROP POLICY IF EXISTS "alerts_owner_update" ON public.alerts;
CREATE POLICY "alerts_owner_update"
ON public.alerts FOR UPDATE TO authenticated
USING (reporter_id = auth.uid()) WITH CHECK (reporter_id = auth.uid());

-- marketplace_listings: all authenticated can read, owners can write
DROP POLICY IF EXISTS "listings_public_read" ON public.marketplace_listings;
CREATE POLICY "listings_public_read"
ON public.marketplace_listings FOR SELECT TO authenticated
USING (true);

DROP POLICY IF EXISTS "listings_owner_write" ON public.marketplace_listings;
CREATE POLICY "listings_owner_write"
ON public.marketplace_listings FOR ALL TO authenticated
USING (seller_id = auth.uid()) WITH CHECK (seller_id = auth.uid());

-- events: all authenticated can read, authenticated can create
DROP POLICY IF EXISTS "events_public_read" ON public.events;
CREATE POLICY "events_public_read"
ON public.events FOR SELECT TO authenticated
USING (true);

DROP POLICY IF EXISTS "events_authenticated_insert" ON public.events;
CREATE POLICY "events_authenticated_insert"
ON public.events FOR INSERT TO authenticated
WITH CHECK (organizer_id = auth.uid());

DROP POLICY IF EXISTS "events_owner_update" ON public.events;
CREATE POLICY "events_owner_update"
ON public.events FOR UPDATE TO authenticated
USING (organizer_id = auth.uid()) WITH CHECK (organizer_id = auth.uid());

-- conversations: participants can read/write
DROP POLICY IF EXISTS "conversations_participant_access" ON public.conversations;
CREATE POLICY "conversations_participant_access"
ON public.conversations FOR ALL TO authenticated
USING (participant_one = auth.uid() OR participant_two = auth.uid())
WITH CHECK (participant_one = auth.uid() OR participant_two = auth.uid());

-- messages: participants can read, senders can write
DROP POLICY IF EXISTS "messages_participant_read" ON public.messages;
CREATE POLICY "messages_participant_read"
ON public.messages FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.conversations c
    WHERE c.id = conversation_id
    AND (c.participant_one = auth.uid() OR c.participant_two = auth.uid())
  )
);

DROP POLICY IF EXISTS "messages_sender_insert" ON public.messages;
CREATE POLICY "messages_sender_insert"
ON public.messages FOR INSERT TO authenticated
WITH CHECK (sender_id = auth.uid());

-- ============================================================
-- 7. TRIGGERS
-- ============================================================
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

DROP TRIGGER IF EXISTS update_posts_updated_at ON public.posts;
CREATE TRIGGER update_posts_updated_at
  BEFORE UPDATE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_alerts_updated_at ON public.alerts;
CREATE TRIGGER update_alerts_updated_at
  BEFORE UPDATE ON public.alerts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_marketplace_updated_at ON public.marketplace_listings;
CREATE TRIGGER update_marketplace_updated_at
  BEFORE UPDATE ON public.marketplace_listings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_events_updated_at ON public.events;
CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- 8. MOCK DATA
-- ============================================================
DO $$
DECLARE
  alexis_uuid UUID := gen_random_uuid();
  isabella_uuid UUID := gen_random_uuid();
  carlos_uuid UUID := gen_random_uuid();
  security_uuid UUID := gen_random_uuid();
  patricia_uuid UUID := gen_random_uuid();
  maria_uuid UUID := gen_random_uuid();
  post1_uuid UUID := gen_random_uuid();
  post2_uuid UUID := gen_random_uuid();
  post3_uuid UUID := gen_random_uuid();
  post4_uuid UUID := gen_random_uuid();
  post5_uuid UUID := gen_random_uuid();
  conv1_uuid UUID := gen_random_uuid();
BEGIN
  -- Create auth users (trigger creates user_profiles automatically)
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
    is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
    recovery_token, recovery_sent_at, email_change_token_new, email_change,
    email_change_sent_at, email_change_token_current, email_change_confirm_status,
    reauthentication_token, reauthentication_sent_at, phone, phone_change,
    phone_change_token, phone_change_sent_at
  ) VALUES
    (alexis_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
     'alexis@unitedcolony.mx', crypt('Admin2026!', gen_salt('bf', 10)), now(), now(), now(),
     jsonb_build_object('full_name', 'Alexis Campos', 'role', 'admin', 'phone', '664-100-0001', 'address', 'Av. Constituyentes 1, Sector Norte'),
     jsonb_build_object('provider', 'email', 'providers', ARRAY['email']::TEXT[]),
     false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
    (isabella_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
     'isabella@unitedcolony.mx', crypt('Admin2026!', gen_salt('bf', 10)), now(), now(), now(),
     jsonb_build_object('full_name', 'Isabella Morales', 'role', 'admin', 'phone', '664-100-0002', 'address', 'Calle 3 Norte 45, Sector Norte'),
     jsonb_build_object('provider', 'email', 'providers', ARRAY['email']::TEXT[]),
     false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
    (carlos_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
     'carlos.mendoza@gmail.com', crypt('Vecino2026!', gen_salt('bf', 10)), now(), now(), now(),
     jsonb_build_object('full_name', 'Carlos Mendoza', 'role', 'resident', 'phone', '664-891-2345', 'address', 'Calle 8 Sur 12, Sector Sur'),
     jsonb_build_object('provider', 'email', 'providers', ARRAY['email']::TEXT[]),
     false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
    (security_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
     'seguridad@unitedcolony.mx', crypt('Segur2026!', gen_salt('bf', 10)), now(), now(), now(),
     jsonb_build_object('full_name', 'Seguridad Norte', 'role', 'security', 'phone', '664-100-0099', 'address', 'Caseta de Seguridad, Entrada Principal'),
     jsonb_build_object('provider', 'email', 'providers', ARRAY['email']::TEXT[]),
     false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
    (patricia_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
     'patricia.leal@gmail.com', crypt('Vecino2026!', gen_salt('bf', 10)), now(), now(), now(),
     jsonb_build_object('full_name', 'Patricia Leal', 'role', 'resident', 'phone', '664-555-0010', 'address', 'Calle 6 Poniente 78, Sector Poniente'),
     jsonb_build_object('provider', 'email', 'providers', ARRAY['email']::TEXT[]),
     false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
    (maria_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
     'maria.fernandez@gmail.com', crypt('Vecino2026!', gen_salt('bf', 10)), now(), now(), now(),
     jsonb_build_object('full_name', 'Maria Fernandez', 'role', 'resident', 'phone', '664-555-0020', 'address', 'Calle 4 Oriente 33, Sector Oriente'),
     jsonb_build_object('provider', 'email', 'providers', ARRAY['email']::TEXT[]),
     false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null)
  ON CONFLICT (id) DO NOTHING;

  -- Posts
  INSERT INTO public.posts (id, author_id, category, title, content, location, urgent, reactions, created_at)
  VALUES
    (post1_uuid, alexis_uuid, 'alert'::public.post_category,
     'Alerta: Sospechoso en Calle 5',
     'Se reporta individuo desconocido merodeando en Calle 5 Oriente entre Av. Constituyentes y Calle 3. Viste sudadera gris con capucha. Si lo ven, favor de reportar al numero de vigilancia o activar el SOS.',
     'Calle 5 Oriente, Sector Norte', true,
     '[{"emoji":"⚠️","count":18},{"emoji":"👀","count":7}]'::jsonb,
     now() - interval '12 minutes'),
    (post2_uuid, isabella_uuid, 'event'::public.post_category,
     'Reunion Vecinal — 25 de Mayo',
     'Estimados vecinos, los invitamos a la reunion mensual de la colonia este sabado 25 de mayo a las 10:00 AM en el area verde central. Temas: mejoras a la iluminacion, reporte de incidentes del mes y eleccion de nuevos representantes de manzana.',
     'Area Verde Central, Otay Constituyentes', false,
     '[{"emoji":"✅","count":34},{"emoji":"🙌","count":12},{"emoji":"❓","count":3}]'::jsonb,
     now() - interval '2 hours'),
    (post3_uuid, carlos_uuid, 'lost'::public.post_category,
     'Perro perdido — Labrador cafe',
     'Se perdio nuestro perro Canelo, labrador color cafe, collar azul con chapa. Desaparecio ayer martes en la tarde cerca del parque. Responde a su nombre. Recompensa. Por favor comunicarse al 664-891-2345.',
     'Parque Central, Sector Sur', false,
     '[{"emoji":"🙏","count":22},{"emoji":"❤️","count":15}]'::jsonb,
     now() - interval '4 hours'),
    (post4_uuid, security_uuid, 'report'::public.post_category,
     'Bache peligroso en Av. Constituyentes',
     'Se reporta bache de aproximadamente 40cm de diametro en Av. Constituyentes esquina con Calle 2. Ya se levanto el reporte #MC-2026-089 ante el municipio. Se colocaron conos preventivos.',
     'Av. Constituyentes esq. Calle 2', false,
     '[{"emoji":"👍","count":28},{"emoji":"😤","count":9}]'::jsonb,
     now() - interval '6 hours'),
    (post5_uuid, maria_uuid, 'news'::public.post_category,
     'Corte de agua programado — Miercoles 21',
     'Recibimos notificacion de CESPT que el proximo miercoles 21 de mayo habra corte de agua de 8:00 AM a 4:00 PM por mantenimiento en la red principal. Afecta principalmente a las manzanas 3, 4 y 5 del sector poniente.',
     'Sector Poniente, Manzanas 3-5', false,
     '[{"emoji":"😮","count":45},{"emoji":"👍","count":31},{"emoji":"😤","count":7}]'::jsonb,
     now() - interval '8 hours')
  ON CONFLICT (id) DO NOTHING;

  -- Post comments
  INSERT INTO public.post_comments (post_id, author_id, content, created_at)
  VALUES
    (post1_uuid, security_uuid, 'Unidad en camino al sector. Estamos al tanto.', now() - interval '5 minutes'),
    (post2_uuid, patricia_uuid, 'Contamos con mi asistencia!', now() - interval '1 hour'),
    (post3_uuid, carlos_uuid, 'Gracias por el aviso!', now() - interval '3 hours'),
    (post4_uuid, carlos_uuid, 'Ese bache ya tiene 2 semanas. Gracias por reportarlo.', now() - interval '5 hours')
  ON CONFLICT (id) DO NOTHING;

  -- Alerts
  INSERT INTO public.alerts (reporter_id, alert_type, alert_status, title, description, location, urgent, updates, created_at)
  VALUES
    (alexis_uuid, 'security'::public.alert_type, 'active'::public.alert_status,
     'Sospechoso en Calle 5 Oriente',
     'Individuo desconocido merodeando en Calle 5 Oriente entre Av. Constituyentes y Calle 3. Viste sudadera gris con capucha.',
     'Calle 5 Oriente, Sector Norte', true,
     '["Unidad de seguridad en camino al sector","Vecinos alertados en zona"]'::jsonb,
     now() - interval '12 minutes'),
    (alexis_uuid, 'security'::public.alert_type, 'active'::public.alert_status,
     'Vehiculo sospechoso sin placas',
     'Camioneta blanca sin placas estacionada desde ayer noche en Calle 9. Si reconocen el vehiculo o ven actividad inusual, favor de reportar de inmediato.',
     'Calle 9 Poniente, Sector Sur', true,
     '["Policia municipal notificada","Vigilancia monitoreando la zona"]'::jsonb,
     now() - interval '10 hours'),
    (maria_uuid, 'emergency'::public.alert_type, 'resolved'::public.alert_status,
     'Fuga de agua en Sector Poniente',
     'Se reporto fuga de agua en la tuberia principal del Sector Poniente. CESPT atendio el reporte en menos de 2 horas.',
     'Sector Poniente, Calle 4', false,
     '["CESPT atendio el reporte","Tuberia reparada exitosamente","Servicio restaurado al 100%"]'::jsonb,
     now() - interval '1 day'),
    (security_uuid, 'maintenance'::public.alert_type, 'pending'::public.alert_status,
     'Bache peligroso en Av. Constituyentes',
     'Bache de aproximadamente 40cm de diametro en Av. Constituyentes esquina con Calle 2. Se colocaron conos preventivos.',
     'Av. Constituyentes esq. Calle 2', false,
     '["Reporte municipal levantado","Conos preventivos colocados"]'::jsonb,
     now() - interval '6 hours'),
    (maria_uuid, 'info'::public.alert_type, 'active'::public.alert_status,
     'Corte de agua programado — Miercoles 21',
     'CESPT realizara mantenimiento en la red principal. Corte de agua de 8:00 AM a 4:00 PM. Afecta manzanas 3, 4 y 5 del sector poniente.',
     'Sector Poniente, Manzanas 3-5', false,
     '[]'::jsonb,
     now() - interval '8 hours')
  ON CONFLICT (id) DO NOTHING;

  -- Marketplace listings
  INSERT INTO public.marketplace_listings (seller_id, category, title, description, price, location, verified, featured, emoji, rating, review_count, created_at)
  VALUES
    (carlos_uuid, 'servicios'::public.listing_category,
     'Plomeria y reparaciones del hogar',
     'Servicio profesional de plomeria, instalaciones y reparaciones. Atencion rapida y garantizada. Vecino de la colonia.',
     'Desde $200', 'Otay Constituyentes', true, true, '🔧', 4.9, 28, now() - interval '5 days'),
    (patricia_uuid, 'productos'::public.listing_category,
     'Tamales caseros — pedidos semanales',
     'Tamales de rajas, pollo y dulce. Pedidos minimo 1 docena. Entrega a domicilio dentro de la colonia los viernes.',
     '$25 c/u', 'Sector Poniente', true, false, '🫔', 5.0, 45, now() - interval '3 days'),
    (maria_uuid, 'servicios'::public.listing_category,
     'Clases de ingles para ninos y adultos',
     'Clases personalizadas en casa o en linea. Todos los niveles. Horarios flexibles. Maestra certificada con 8 anos de experiencia.',
     '$150/hora', 'Sector Norte', true, false, '📚', 4.8, 19, now() - interval '7 days'),
    (carlos_uuid, 'inmuebles'::public.listing_category,
     'Cochera en renta',
     'Cochera techada disponible para renta mensual. Acceso 24h, seguridad en la zona. Ideal para auto o moto.',
     '$800/mes', 'Sector Central', true, false, '🚗', 4.5, 6, now() - interval '10 days')
  ON CONFLICT (id) DO NOTHING;

  -- Events
  INSERT INTO public.events (organizer_id, category, title, description, event_date, event_time, location, attendee_count, important, emoji, created_at)
  VALUES
    (maria_uuid, 'mantenimiento'::public.event_category,
     'Corte de agua programado',
     'CESPT realizara mantenimiento en la red principal. Afecta manzanas 3, 4 y 5.',
     '2026-05-21', '08:00 - 16:00', 'Sector Poniente', 0, true, '🔧', now() - interval '1 day'),
    (isabella_uuid, 'reunion'::public.event_category,
     'Reunion Vecinal Mensual',
     'Reunion mensual de la colonia. Temas: iluminacion, incidentes del mes y eleccion de representantes.',
     '2026-05-25', '10:00 AM', 'Area Verde Central', 34, true, '🗓️', now() - interval '2 days'),
    (patricia_uuid, 'actividad'::public.event_category,
     'Jornada de Limpieza Comunitaria',
     'Jornada de limpieza comunitaria. Traigan guantes y bolsas de basura.',
     '2026-05-26', '07:00 - 12:00', 'Entrada Principal', 26, false, '🌱', now() - interval '3 days'),
    (isabella_uuid, 'festivo'::public.event_category,
     'Dia del Nino — Festejo Comunitario',
     'Festejo del Dia del Nino con juegos, pinatas y convivio para toda la familia.',
     '2026-05-31', '04:00 PM', 'Parque Central', 89, true, '🎉', now() - interval '4 days'),
    (isabella_uuid, 'festivo'::public.event_category,
     'Cine al Aire Libre',
     'Noche de cine familiar al aire libre. Traigan sillas y cobijas. Entrada libre.',
     '2026-05-22', '07:00 PM', 'Area Verde Central', 55, false, '🎬', now() - interval '5 days')
  ON CONFLICT (id) DO NOTHING;

  -- Conversation between alexis and isabella
  INSERT INTO public.conversations (id, participant_one, participant_two, last_message, last_message_at)
  VALUES (conv1_uuid, alexis_uuid, isabella_uuid, 'Recuerda la reunion del sabado', now() - interval '5 minutes')
  ON CONFLICT (id) DO NOTHING;

  -- Messages in that conversation
  INSERT INTO public.messages (conversation_id, sender_id, content, created_at)
  VALUES
    (conv1_uuid, isabella_uuid, 'Hola Alexis, como estas?', now() - interval '30 minutes'),
    (conv1_uuid, alexis_uuid, 'Todo bien Isabella, y tu?', now() - interval '25 minutes'),
    (conv1_uuid, isabella_uuid, 'Muy bien gracias. Queria recordarte la reunion del sabado 25 a las 10am en el area verde.', now() - interval '20 minutes'),
    (conv1_uuid, alexis_uuid, 'Si, ya lo tengo anotado. Cuantos vecinos han confirmado?', now() - interval '15 minutes'),
    (conv1_uuid, isabella_uuid, 'Hasta ahora 34 confirmados. Va a estar muy concurrida', now() - interval '10 minutes'),
    (conv1_uuid, isabella_uuid, 'Recuerda la reunion del sabado', now() - interval '5 minutes')
  ON CONFLICT (id) DO NOTHING;

EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Mock data insertion failed: %', SQLERRM;
END $$;
