INSERT INTO public.resources (
  title,
  description,
  category,
  type,
  view_url,
  download_url,
  tags,
  is_new
)
SELECT
  'Germany Study Cost Breakdown',
  'A dated cost overview from exams and applications to blocked account, visa, travel and first-month setup.',
  'Additional',
  'PDF',
  '/Germany-Study-Cost-Breakdown.pdf',
  '/Germany-Study-Cost-Breakdown.pdf',
  ARRAY['cost', 'winter-2027'],
  true
WHERE NOT EXISTS (
  SELECT 1 FROM public.resources WHERE title = 'Germany Study Cost Breakdown'
);

INSERT INTO public.resources (
  title,
  description,
  category,
  type,
  view_url,
  download_url,
  tags,
  is_new
)
SELECT
  'Public Germany Packing Guide',
  'Documents, money, medicines, baggage rules and a practical checklist for travel to Germany.',
  'Additional',
  'PDF',
  '/Public-Germany-Packing-Guide.pdf',
  '/Public-Germany-Packing-Guide.pdf',
  ARRAY['packing', 'travel'],
  true
WHERE NOT EXISTS (
  SELECT 1 FROM public.resources WHERE title = 'Public Germany Packing Guide'
);
