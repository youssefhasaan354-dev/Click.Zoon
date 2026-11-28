-- Migration: 20261114220000_add_details_and_lang_to_demo_requests.sql
-- Description: Adds structured details (jsonb) and language (text) columns to public.demo_requests
-- Preserves existing data, preserves all RLS policies and function grants intact.

DO $$
BEGIN
  -- 1. Add 'details' jsonb column if it does not exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'demo_requests'
      AND column_name = 'details'
  ) THEN
    ALTER TABLE public.demo_requests
      ADD COLUMN details jsonb DEFAULT '{}'::jsonb;
  END IF;

  -- 2. Add 'lang' text column if it does not exist with ar/en constraint
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'demo_requests'
      AND column_name = 'lang'
  ) THEN
    ALTER TABLE public.demo_requests
      ADD COLUMN lang text CHECK (lang IS NULL OR lang IN ('ar', 'en'));
  END IF;
END $$;

