
-- Add attachments column to demands table
ALTER TABLE public.demands ADD COLUMN IF NOT EXISTS attachments jsonb NOT NULL DEFAULT '[]'::jsonb;

-- Create storage bucket for demand attachments
INSERT INTO storage.buckets (id, name, public)
VALUES ('demand-attachments', 'demand-attachments', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public access to read files
CREATE POLICY "Public read demand attachments"
ON storage.objects FOR SELECT
USING (bucket_id = 'demand-attachments');

-- Allow public upload
CREATE POLICY "Public upload demand attachments"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'demand-attachments');

-- Allow public delete
CREATE POLICY "Public delete demand attachments"
ON storage.objects FOR DELETE
USING (bucket_id = 'demand-attachments');
