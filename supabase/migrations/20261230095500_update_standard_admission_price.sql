UPDATE public.service_packages
SET
  price = 40000,
  updated_at = now()
WHERE slug = 'standard-admission';
