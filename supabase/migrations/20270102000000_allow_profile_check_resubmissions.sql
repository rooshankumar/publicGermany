CREATE OR REPLACE FUNCTION public.submit_profile_check(p_submission JSONB)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_whatsapp TEXT;
  v_duplicate_key TEXT;
  v_phone_digits TEXT;
  v_id UUID;
BEGIN
  IF p_submission IS NULL OR pg_catalog.jsonb_typeof(p_submission) <> 'object' THEN
    RAISE EXCEPTION 'Invalid profile check submission';
  END IF;

  IF p_submission ->> 'inquiry_type' IS DISTINCT FROM 'free_profile_check' THEN
    RAISE EXCEPTION 'Invalid profile check submission';
  END IF;

  v_whatsapp := p_submission ->> 'whatsapp';
  v_duplicate_key := p_submission ->> 'duplicate_key';
  v_phone_digits := pg_catalog.regexp_replace(COALESCE(v_whatsapp, ''), '\D', '', 'g');

  IF v_whatsapp LIKE '+91%' THEN
    v_phone_digits := pg_catalog.substr(v_phone_digits, 3);
  END IF;

  IF p_submission ->> 'email' IS NULL
     OR pg_catalog.btrim(p_submission ->> 'email') = ''
     OR v_phone_digits = ''
     OR v_duplicate_key IS DISTINCT FROM 'profile-check:' || v_phone_digits THEN
    RAISE EXCEPTION 'Invalid profile check contact details';
  END IF;

  INSERT INTO public.contact_submissions AS saved (
    name,
    email,
    inquiry_type,
    subject,
    message,
    whatsapp,
    status,
    duplicate_key,
    next_followup_at,
    profile_check_answers,
    lead_source,
    utm_source,
    utm_medium,
    utm_campaign,
    referral_name
  )
  VALUES (
    'Free profile check',
    p_submission ->> 'email',
    'free_profile_check',
    'Free profile check',
    p_submission ->> 'message',
    v_whatsapp,
    'New',
    v_duplicate_key,
    COALESCE(
      (p_submission ->> 'next_followup_at')::TIMESTAMPTZ,
      pg_catalog.now() + INTERVAL '24 hours'
    ),
    NULLIF(p_submission -> 'profile_check_answers', 'null'::JSONB),
    p_submission ->> 'lead_source',
    p_submission ->> 'utm_source',
    p_submission ->> 'utm_medium',
    p_submission ->> 'utm_campaign',
    p_submission ->> 'referral_name'
  )
  ON CONFLICT (duplicate_key) WHERE duplicate_key IS NOT NULL
  DO UPDATE SET
    name = EXCLUDED.name,
    email = EXCLUDED.email,
    subject = EXCLUDED.subject,
    message = EXCLUDED.message,
    whatsapp = EXCLUDED.whatsapp,
    status = EXCLUDED.status,
    next_followup_at = EXCLUDED.next_followup_at,
    profile_check_answers = EXCLUDED.profile_check_answers,
    lead_source = EXCLUDED.lead_source,
    utm_source = EXCLUDED.utm_source,
    utm_medium = EXCLUDED.utm_medium,
    utm_campaign = EXCLUDED.utm_campaign,
    referral_name = EXCLUDED.referral_name
  WHERE saved.inquiry_type = 'free_profile_check'
    AND pg_catalog.lower(pg_catalog.btrim(saved.email)) = pg_catalog.lower(pg_catalog.btrim(EXCLUDED.email))
    AND pg_catalog.regexp_replace(saved.whatsapp, '\D', '', 'g')
      = pg_catalog.regexp_replace(EXCLUDED.whatsapp, '\D', '', 'g')
  RETURNING id INTO v_id;

  IF v_id IS NULL THEN
    RAISE EXCEPTION 'A profile check with this WhatsApp number already exists with different contact details';
  END IF;

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_profile_check(JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_profile_check(JSONB) TO anon, authenticated;
