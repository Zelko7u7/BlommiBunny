-- Expand presentation only; existing values and stock are preserved.
-- Back up the target database first. Safe to apply again; never narrows a column.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
DO $$
DECLARE
  field_type TEXT;
  field_limit INTEGER;
BEGIN
  SELECT data_type,character_maximum_length INTO field_type,field_limit
  FROM information_schema.columns
  WHERE table_schema='public' AND table_name='product' AND column_name='presentation';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Missing public.product.presentation; review the target database.';
  END IF;
  IF field_type NOT IN ('character varying','text') THEN
    RAISE EXCEPTION 'Unexpected presentation type: %',field_type;
  END IF;
  IF field_limit IS NOT NULL AND field_limit<150 THEN
    ALTER TABLE public.product ALTER COLUMN presentation TYPE VARCHAR(150);
  END IF;
END $$;
COMMIT;
