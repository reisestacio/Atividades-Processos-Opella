ALTER TABLE public.demands RENAME COLUMN estimated_hours TO estimated_minutes;
ALTER TABLE public.demands ALTER COLUMN estimated_minutes TYPE integer USING estimated_minutes::integer;