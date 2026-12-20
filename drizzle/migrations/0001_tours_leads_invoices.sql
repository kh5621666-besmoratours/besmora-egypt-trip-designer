CREATE TABLE public.tours (
  slug text PRIMARY KEY,
  sort_order integer NOT NULL DEFAULT 0,
  adult_price numeric(10,2) NOT NULL,
  child_price numeric(10,2),
  infant_price numeric(10,2),
  gallery text[] NOT NULL DEFAULT '{}',
  overview text[],
  itinerary jsonb,
  included text[],
  excluded text[],
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.tours TO anon, authenticated;
GRANT ALL ON public.tours TO service_role;
ALTER TABLE public.tours ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read tours" ON public.tours FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.site_settings (
  key text PRIMARY KEY,
  value text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read site settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.site_settings (key, value) VALUES ('bank_details', '');

CREATE SEQUENCE public.invoice_number_seq START 1;
CREATE TABLE public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number text NOT NULL UNIQUE DEFAULT ('BSM-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.invoice_number_seq')::text, 4, '0')),
  created_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'pending',
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  notes text,
  travel_date date,
  adults integer NOT NULL DEFAULT 1,
  children integer NOT NULL DEFAULT 0,
  infants integer NOT NULL DEFAULT 0,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  total numeric(12,2),
  payment_method text NOT NULL DEFAULT 'swift',
  chat_details jsonb NOT NULL DEFAULT '{}'::jsonb,
  language text NOT NULL DEFAULT 'en'
);
CREATE INDEX invoices_created_at_idx ON public.invoices (created_at DESC);
GRANT ALL ON public.invoices TO service_role;
GRANT USAGE ON SEQUENCE public.invoice_number_seq TO service_role;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  source text NOT NULL DEFAULT 'chat',
  name text,
  email text,
  phone text,
  interest text,
  language text,
  follow_up_notes text NOT NULL DEFAULT ''
);
CREATE INDEX leads_updated_at_idx ON public.leads (updated_at DESC);
GRANT ALL ON public.leads TO service_role;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE public.quote_requests IS 'DEPRECATED: replaced by invoices';

INSERT INTO public.tours (slug, sort_order, adult_price, child_price, infant_price, gallery) VALUES
('sharm-el-sheikh-to-cairo-day-trip', 1, 350, 250, 150, ARRAY[
 '/__l5e/assets-v1/3ea4f700-05d0-4734-a05f-9dcae9d77e9d/besmora-giza.jpg',
 '/__l5e/assets-v1/6bd5a5ab-ffe0-440e-b85c-837358674aa5/sphinx.jpg',
 '/__l5e/assets-v1/ae851251-c2fd-4d05-a966-5a236fe2ec0a/museum.jpg',
 '/__l5e/assets-v1/21f8161b-90af-4994-9546-7377b505810e/papyrus.jpg',
 '/__l5e/assets-v1/4cab7474-4a23-4c22-bf63-9fe374bb56f6/spices.jpg',
 '/__l5e/assets-v1/d233ac61-988c-4f5f-baba-0ebe3b90bcc6/besmora-sharm.jpg']),
('hurghada-to-cairo-day-trip', 2, 350, 250, 150, ARRAY[
 '/__l5e/assets-v1/6bd5a5ab-ffe0-440e-b85c-837358674aa5/sphinx.jpg',
 '/__l5e/assets-v1/3ea4f700-05d0-4734-a05f-9dcae9d77e9d/besmora-giza.jpg',
 '/__l5e/assets-v1/ae851251-c2fd-4d05-a966-5a236fe2ec0a/museum.jpg',
 '/__l5e/assets-v1/4cab7474-4a23-4c22-bf63-9fe374bb56f6/spices.jpg',
 '/__l5e/assets-v1/21f8161b-90af-4994-9546-7377b505810e/papyrus.jpg',
 '/__l5e/assets-v1/8efc91b4-9aaa-4415-b2e4-71f94de58fff/besmora-hurghada.jpg']),
('cairo-to-alexandria-day-trip', 3, 500, NULL, NULL, ARRAY[
 '/__l5e/assets-v1/967116d6-9297-415b-85c0-1349cf9d7bac/besmora-alexandria.jpg',
 '/__l5e/assets-v1/04b728c8-bb92-4504-a97c-454b832f663f/library.jpg',
 '/__l5e/assets-v1/12dc391c-fd07-4bb7-aaae-0a1a84d5806b/corniche.jpg',
 '/__l5e/assets-v1/28ca2340-48af-4b11-b7f8-8e51ea65594b/roman.jpg',
 '/__l5e/assets-v1/7d74951f-2791-4b0a-8bc5-5a47905232b3/seafood.jpg',
 '/__l5e/assets-v1/170c6508-7a16-4f4e-9dbf-3723ac3549b2/cairo.jpg']),
('cairo-to-fayoum-oasis-day-trip', 4, 600, NULL, NULL, ARRAY[
 '/__l5e/assets-v1/71dc89a3-7f82-40c7-894c-674f7610ec99/besmora-fayoum.jpg',
 '/__l5e/assets-v1/23512611-1915-4faa-8a0b-7ad0e324c6a6/magiclake.jpg',
 '/__l5e/assets-v1/0460e40a-4b8a-438d-8457-abdfa10df660/whales.jpg',
 '/__l5e/assets-v1/151da3bf-b70d-4b76-a112-4cc79473af39/safari.jpg',
 '/__l5e/assets-v1/049b8d76-bbd7-43d0-bb02-565e3c9384a9/qarun.jpg',
 '/__l5e/assets-v1/9b7340b0-c029-4207-a0d7-d06e3d850473/tunis.jpg']),
('nile-cruise-4-days', 5, 1600, NULL, NULL, ARRAY[
 '/__l5e/assets-v1/22b7e2ce-4937-47a6-bfff-c9303e985266/besmora-nile.jpg',
 '/__l5e/assets-v1/01bbc1d2-606c-4ac3-9d4a-e3134afd2771/deck.jpg',
 '/__l5e/assets-v1/6698a4e5-583f-4b96-9d1c-f0beec71febf/philae.jpg',
 '/__l5e/assets-v1/f56ca8a6-3011-4167-b7c2-d396c5eba8a9/komombo.jpg',
 '/__l5e/assets-v1/e460f81a-2819-4900-836e-56ed01bf8d79/luxor.jpg',
 '/__l5e/assets-v1/885631b6-3a2b-44e0-ae61-f7fbb8573435/hatshepsut.jpg']),
('7-day-classic-egypt', 6, 3950, NULL, NULL, ARRAY[
 '/__l5e/assets-v1/3ea4f700-05d0-4734-a05f-9dcae9d77e9d/besmora-giza.jpg',
 '/__l5e/assets-v1/ae851251-c2fd-4d05-a966-5a236fe2ec0a/museum.jpg',
 '/__l5e/assets-v1/4c7f7656-ccc3-435b-ab20-96b5a4c298fa/citadel.jpg',
 '/__l5e/assets-v1/44eebfbd-83fa-4aab-9b3a-ae6933b570c6/bazaar.jpg',
 '/__l5e/assets-v1/22b7e2ce-4937-47a6-bfff-c9303e985266/besmora-nile.jpg',
 '/__l5e/assets-v1/a5fffcf2-4416-4708-92f9-ac5030baf337/besmora-temple.jpg']),
('10-day-grand-egypt-odyssey', 7, 4950, NULL, NULL, ARRAY[
 '/__l5e/assets-v1/d720dbd2-3c6b-49d9-81c1-2bb219d3ea21/besmora-abusimbel.jpg',
 '/__l5e/assets-v1/3ea4f700-05d0-4734-a05f-9dcae9d77e9d/besmora-giza.jpg',
 '/__l5e/assets-v1/e460f81a-2819-4900-836e-56ed01bf8d79/luxor.jpg',
 '/__l5e/assets-v1/6698a4e5-583f-4b96-9d1c-f0beec71febf/philae.jpg',
 '/__l5e/assets-v1/23512611-1915-4faa-8a0b-7ad0e324c6a6/magiclake.jpg',
 '/__l5e/assets-v1/967116d6-9297-415b-85c0-1349cf9d7bac/besmora-alexandria.jpg']);