-- Add billing_key and customer_key columns to public.subscription table
ALTER TABLE public.subscription ADD COLUMN IF NOT EXISTS billing_key text;
ALTER TABLE public.subscription ADD COLUMN IF NOT EXISTS customer_key text;
