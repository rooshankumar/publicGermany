const GOOGLE_PROFILE_URL = 'https://g.page/r/CeMMmeYIiWS7ECE';
const GOOGLE_REVIEWS_URL = 'https://g.page/r/CeMMmeYIiWS7ECE/review';
const WHATSAPP_URL = 'https://wa.me/917320867522';

const buttonClassName = 'inline-flex min-h-11 items-center justify-center rounded-full border border-pg-sep bg-pg-bg px-4 py-2 text-center text-sm font-semibold text-pg-label transition-colors hover:border-pg-accent hover:text-pg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pg-accent';

export default function GoogleProfileCard() {
  return (
    <section className="rounded-[24px] border border-pg-sep/60 bg-pg-bg2 p-4 sm:p-5">
      <h2 className="text-lg font-semibold text-pg-label">Find Public Germany on Google.</h2>
      <p className="mt-2 text-sm leading-relaxed text-pg-label2">
        We post one basic student doubt every day on Google — CGPA, APS, dMAT, IELTS and visa. Read honest answers, check our reviews, or connect with us directly.
      </p>
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <a
          href={GOOGLE_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClassName}
        >
          See us on Google
        </a>
        <a
          href={GOOGLE_REVIEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClassName}
        >
          Read reviews
        </a>
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClassName}
        >
          WhatsApp us
        </a>
      </div>
      <p className="mt-3 text-xs text-pg-label3">Free profile check. No payment. Mon-Sat, 10 AM-8 PM.</p>
    </section>
  );
}
