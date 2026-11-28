-- Rollback: 20261114220000_add_details_and_lang_to_demo_requests.sql
-- Description: Reverts the addition of details and lang columns on public.demo_requests

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'demo_requests'
      AND column_name = 'details'
  ) THEN
    ALTER TABLE public.demo_requests DROP COLUMN details;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'demo_requests'
      AND column_name = 'lang'
  ) THEN
    ALTER TABLE public.demo_requests DROP COLUMN lang;
  END IF;
END $$;

