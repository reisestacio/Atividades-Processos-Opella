
-- Create demands table
CREATE TABLE public.demands (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  client TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'todo',
  priority TEXT NOT NULL DEFAULT 'medium',
  type TEXT NOT NULL DEFAULT 'other',
  due_date TEXT NOT NULL DEFAULT '',
  estimated_date TEXT,
  assignee TEXT,
  archived BOOLEAN NOT NULL DEFAULT false,
  comments JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create settings table (key-value with JSONB)
CREATE TABLE public.settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- Enable RLS
ALTER TABLE public.demands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- Public access policies for demands
CREATE POLICY "Public read demands" ON public.demands FOR SELECT USING (true);
CREATE POLICY "Public insert demands" ON public.demands FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update demands" ON public.demands FOR UPDATE USING (true);
CREATE POLICY "Public delete demands" ON public.demands FOR DELETE USING (true);

-- Public access policies for settings
CREATE POLICY "Public read settings" ON public.settings FOR SELECT USING (true);
CREATE POLICY "Public insert settings" ON public.settings FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update settings" ON public.settings FOR UPDATE USING (true);
CREATE POLICY "Public delete settings" ON public.settings FOR DELETE USING (true);

-- Seed initial settings
INSERT INTO public.settings (key, value) VALUES
  ('clients', '["Café Aroma", "TechFlow", "Imobiliária Prime", "FitLife"]'::jsonb),
  ('types', '[{"key":"social_media","label":"Social Media"},{"key":"design","label":"Design"},{"key":"video","label":"Vídeo"},{"key":"copywriting","label":"Copywriting"},{"key":"strategy","label":"Estratégia"},{"key":"ads","label":"Anúncios"},{"key":"other","label":"Outro"}]'::jsonb),
  ('members', '["Ana", "Carlos", "Lucas"]'::jsonb),
  ('priorities', '[{"key":"high","label":"Alta"},{"key":"medium","label":"Média"},{"key":"low","label":"Baixa"}]'::jsonb);

-- Seed initial demands
INSERT INTO public.demands (title, description, client, status, priority, type, due_date, assignee, created_at) VALUES
  ('Criar posts para Instagram', 'Produzir 10 posts para o feed do Instagram com foco em engajamento', 'Café Aroma', 'todo', 'high', 'social_media', '2026-03-05', 'Ana', '2026-02-25'),
  ('Redesign do logo', 'Atualizar identidade visual com novo logo e paleta de cores', 'TechFlow', 'in_progress', 'medium', 'design', '2026-03-10', 'Carlos', '2026-02-20'),
  ('Campanha Google Ads', 'Configurar e otimizar campanha de search para geração de leads', 'Imobiliária Prime', 'in_progress', 'high', 'ads', '2026-03-01', 'Lucas', '2026-02-18'),
  ('Vídeo institucional', 'Roteiro e edição do vídeo de apresentação da empresa', 'Café Aroma', 'todo', 'low', 'video', '2026-03-15', NULL, '2026-02-26'),
  ('Newsletter mensal', 'Texto e design do email marketing de março', 'FitLife', 'done', 'medium', 'copywriting', '2026-02-28', 'Ana', '2026-02-15');

-- Update trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_demands_updated_at
  BEFORE UPDATE ON public.demands
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
