export type LeadSource =
  | 'Website'
  | 'Instagram reel'
  | 'Instagram bio'
  | 'Reddit'
  | 'Telegram'
  | 'YouTube'
  | 'Referral'
  | 'Partner'
  | 'Google'
  | 'WhatsApp';

export type LeadStatus =
  | 'New'
  | 'Replied'
  | 'Profile checked'
  | 'Call done'
  | 'Interested'
  | 'Advance paid'
  | 'Joined'
  | 'Lost'
  | 'Not eligible';

export interface LeadAttribution {
  lead_source: LeadSource;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  referral_name: string | null;
}

const normalizeSource = (value: string | null): LeadSource => {
  const normalized = value?.trim().toLowerCase();
  if (!normalized) return 'Website';
  if (normalized.includes('instagram')) return 'Instagram reel';
  if (normalized === 'reddit') return 'Reddit';
  if (normalized === 'telegram') return 'Telegram';
  if (normalized === 'youtube') return 'YouTube';
  if (normalized === 'google') return 'Google';
  if (normalized === 'referral') return 'Referral';
  if (normalized === 'partner') return 'Partner';
  if (normalized === 'whatsapp') return 'WhatsApp';
  return 'Website';
};

export const getLeadAttribution = (): LeadAttribution => {
  if (typeof window === 'undefined') {
    return {
      lead_source: 'Website',
      utm_source: null,
      utm_medium: null,
      utm_campaign: null,
      referral_name: null,
    };
  }

  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get('utm_source');
  const utmMedium = params.get('utm_medium');
  const utmCampaign = params.get('utm_campaign');
  const referralName = params.get('ref') || params.get('partner') || null;

  if (utmSource || utmMedium || utmCampaign || referralName) {
    sessionStorage.setItem('pg_lead_attribution', JSON.stringify({
      utm_source: utmSource,
      utm_medium: utmMedium,
      utm_campaign: utmCampaign,
      referral_name: referralName,
    }));
  }

  let stored: { utm_source?: string | null; utm_medium?: string | null; utm_campaign?: string | null; referral_name?: string | null } = {};
  try {
    stored = JSON.parse(sessionStorage.getItem('pg_lead_attribution') || '{}');
  } catch {
    stored = {};
  }

  const finalUtmSource = utmSource || stored.utm_source || null;
  const finalUtmMedium = utmMedium || stored.utm_medium || null;
  const finalUtmCampaign = utmCampaign || stored.utm_campaign || null;
  const finalReferral = referralName || stored.referral_name || null;

  return {
    lead_source: normalizeSource(finalUtmSource),
    utm_source: finalUtmSource,
    utm_medium: finalUtmMedium,
    utm_campaign: finalUtmCampaign,
    referral_name: finalReferral,
  };
};
