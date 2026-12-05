UPDATE public.service_packages
SET
  title = CASE slug
    WHEN 'pay-after-admission' THEN 'Pay After Admission'
    WHEN 'pay-after-visa' THEN 'Pay After Visa'
    WHEN 'standard-admission' THEN 'Standard Admission'
    WHEN 'standard-visa' THEN 'Standard Visa Application'
  END,
  price = CASE slug
    WHEN 'pay-after-admission' THEN 60000
    WHEN 'pay-after-visa' THEN 25000
    WHEN 'standard-admission' THEN 35000
    WHEN 'standard-visa' THEN 20000
  END,
  advance_amount = CASE
    WHEN slug IN ('pay-after-admission', 'pay-after-visa') THEN 5000
    ELSE 0
  END,
  badge = CASE slug
    WHEN 'pay-after-admission' THEN 'Most Popular'
    WHEN 'pay-after-visa' THEN 'Deferred Balance'
    ELSE NULL
  END,
  is_active = true,
  updated_at = now()
WHERE slug IN (
  'pay-after-admission',
  'pay-after-visa',
  'standard-admission',
  'standard-visa'
);

UPDATE public.service_packages
SET is_active = false, updated_at = now()
WHERE slug = 'standard-visa-application';

UPDATE public.services_catalog
SET
  name = 'General Profile Evaluation',
  description = 'Detailed evaluation of your academic profile with actionable feedback.',
  price_inr = 1000,
  is_active = true,
  updated_at = now()
WHERE slug = 'general-profile-evaluation';

UPDATE public.services_catalog
SET
  name = 'APS Help',
  description = 'Step-by-step help preparing and submitting your APS application.',
  price_inr = 2000,
  is_active = true,
  updated_at = now()
WHERE slug = 'aps-help';

UPDATE public.services_catalog
SET
  name = 'SOP (University Application)',
  description = 'Tailored Statement of Purpose written for your target program.',
  price_inr = 2500,
  is_active = true,
  updated_at = now()
WHERE slug = 'sop-university';

UPDATE public.services_catalog
SET
  name = 'Document Review & Verification',
  description = 'Full review and verification of your application documents.',
  price_inr = 2500,
  is_active = true,
  updated_at = now()
WHERE slug = 'document-review';

UPDATE public.services_catalog
SET
  name = 'CV / Europass CV Preparation',
  description = 'Professionally formatted CV or Europass CV ready for submissions.',
  price_inr = 3000,
  is_active = true,
  updated_at = now()
WHERE slug = 'cv-preparation';

UPDATE public.services_catalog
SET
  name = 'LOR Preparation',
  description = 'Guided drafting of strong Letters of Recommendation.',
  price_inr = 3000,
  is_active = true,
  updated_at = now()
WHERE slug = 'lor-preparation';

UPDATE public.services_catalog
SET
  name = 'SOP (Visa Application)',
  description = 'Focused Statement of Purpose for your German student visa.',
  price_inr = 4000,
  is_active = true,
  updated_at = now()
WHERE slug = 'sop-visa';

UPDATE public.services_catalog
SET
  name = 'University Shortlisting',
  description = 'Curated shortlist of universities matched to your profile.',
  price_inr = 5000,
  is_active = true,
  updated_at = now()
WHERE slug = 'university-shortlisting';

UPDATE public.services_catalog
SET
  name = 'VFS Appointment Booking',
  description = 'We book and confirm your VFS visa appointment slot.',
  price_inr = 5000,
  is_active = true,
  updated_at = now()
WHERE slug = 'vfs-booking';

UPDATE public.services_catalog
SET is_active = false, updated_at = now()
WHERE kind = 'package'
  AND lower(name) IN (
    'admission package',
    'visa package',
    'visa application only',
    'admission + visa',
    'pay after admission'
  );
