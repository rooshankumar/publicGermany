import { useEffect } from 'react';
import PublicHeader from '@/components/PublicHeader';
import PublicFooter from '@/components/PublicFooter';

export default function AboutPage() {
  useEffect(() => {
    document.title = 'About | Public Germany';
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'About Public Germany, Kia and guided Germany university planning by Roshan since April 2024.');
  }, []);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicHeader />
      <main>
      <div className="mx-auto max-w-3xl px-6 py-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">About us</p>
        <h1 className="mt-2 text-3xl font-bold">Public Germany</h1>
        <p className="mt-4 text-muted-foreground">
          Hi juniors, I am Kia. Public Germany helps students plan applications to public universities in Germany.
        </p>
        <p className="mt-4 leading-relaxed">
          Guided personally by Roshan since April 2024. Students keep their own email and university portal control.
          Guidance includes custom CV and SOP work and 7–10 targeted applications where the agreed package requires it.
        </p>

        <section className="mt-10 border-t border-border pt-6" aria-labelledby="business-details">
          <h2 id="business-details" className="text-xl font-semibold">Business details</h2>
          <p className="mt-3 leading-relaxed">
            Public Germany is operated by ROSHN GLOBAL, a sole proprietorship. Udyam Registration:
            {' '}UDYAM-BR-26-0260208. Based in Patna, Bihar, India.
          </p>
        </section>
      </div>
      </main>
      <PublicFooter />
    </div>
  );
}
