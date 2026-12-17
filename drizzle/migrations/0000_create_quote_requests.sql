CREATE TABLE public.quote_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  notes text,
  destination text NOT NULL,
  addons text[] NOT NULL DEFAULT '{}',
  travel_date date,
  adults integer NOT NULL DEFAULT 2,
  children integer NOT NULL DEFAULT 0,
  chat_details jsonb NOT NULL DEFAULT '{}'::jsonb,
  language text NOT NULL DEFAULT 'en'
);
CREATE INDEX quote_requests_created_at_idx ON public.quote_requests (created_at DESC);
GRANT ALL ON public.quote_requests TO service_role;
ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;