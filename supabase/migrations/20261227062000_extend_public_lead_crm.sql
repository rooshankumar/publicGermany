ALTER TABLE public.contact_submissions
  ADD COLUMN IF NOT EXISTS whatsapp TEXT,
  ADD COLUMN IF NOT EXISTS lead_source TEXT,
  ADD COLUMN IF NOT EXISTS utm_source TEXT,
  ADD COLUMN IF NOT EXISTS utm_medium TEXT,
  ADD COLUMN IF NOT EXISTS utm_campaign TEXT,
  ADD COLUMN IF NOT EXISTS referral_name TEXT,
  ADD COLUMN IF NOT EXISTS next_followup_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS profile_check_answers JSONB,
  ADD COLUMN IF NOT EXISTS duplicate_key TEXT;

UPDATE public.contact_submissions
SET lead_source = 'Website',
    next_followup_at = created_at + INTERVAL '24 hours'
WHERE lead_source IS NULL;

CREATE INDEX IF NOT EXISTS idx_contact_submissions_status
  ON public.contact_submissions(status);

CREATE INDEX IF NOT EXISTS idx_contact_submissions_source
  ON public.contact_submissions(lead_source);

CREATE INDEX IF NOT EXISTS idx_contact_submissions_followup
  ON public.contact_submissions(next_followup_at);

CREATE UNIQUE INDEX IF NOT EXISTS idx_contact_submissions_duplicate_key
  ON public.contact_submissions(duplicate_key)
  WHERE duplicate_key IS NOT NULL;

DROP POLICY IF EXISTS "Admins can update contact submissions" ON public.contact_submissions;
CREATE POLICY "Admins can update contact submissions"
ON public.contact_submissions
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.user_id = auth.uid() AND profiles.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.user_id = auth.uid() AND profiles.role = 'admin'
  )
);
