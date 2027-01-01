export const WHATSAPP_PREFILL =
  'I want a free profile check for Germany.';

export const WHATSAPP_GROUP_INVITE =
  'https://chat.whatsapp.com/HK3gSiuMuzNJtuQLgD24nx?s=cl&p=a&ilr=1';

export const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/publicgermany';

const personalizeMessage = (text: string) => {
  const message = text.trim();
  if (/^hey\s+roshn\b/i.test(message)) return message;

  const body = message.replace(/^hi\b[,\s!]*/i, '');
  return body ? `Hey Roshn, ${body}` : 'Hey Roshn';
};

export const getWhatsAppUrl = (text = WHATSAPP_PREFILL) => {
  const number =
    ((import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.replace(/\D/g, '')) ||
    '917320867522';
  const base = number ? `https://wa.me/${number}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(personalizeMessage(text))}`;
};
