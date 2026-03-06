ALTER TABLE public.demands RENAME COLUMN estimated_date TO estimated_hours;
ALTER TABLE public.demands ALTER COLUMN estimated_hours TYPE numeric USING NULL;
