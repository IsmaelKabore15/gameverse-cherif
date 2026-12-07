ALTER TABLE public.products ADD COLUMN IF NOT EXISTS original_image text, ADD COLUMN IF NOT EXISTS optimized_image text;
COMMENT ON COLUMN public.products.original_image IS 'Original product photo retained for reversible studio edits.';
COMMENT ON COLUMN public.products.optimized_image IS 'Owner-approved locally segmented photo, stored separately from original.';