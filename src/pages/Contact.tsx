import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone } from 'lucide-react';
import { ContactForm } from '@/components/ContactForm';
import GoogleProfileCard from '@/components/GoogleProfileCard';
import { useEffect } from 'react';
import SocialLinks from '@/components/SocialLinks';
import PublicHeader from '@/components/PublicHeader';
import PublicFooter from '@/components/PublicFooter';

const Contact: React.FC = () => {
  useEffect(() => {
    document.title = 'Contact | Public Germany';
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'Contact Public Germany with questions about admissions, visa documents, or our services. Reply within 24 hours.');
  }, []);
  return (
  <div className="min-h-screen bg-pg-bg text-pg-label">
    <PublicHeader />

    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        <section>
          <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Public Germany</p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Contact us</h1>
          <p className="mt-3 text-muted-foreground">
            Questions about admissions, student visa documentation, or our services? Write to us or use the contact form.
          </p>
          <div className="mt-5 rounded-[24px] bg-pg-bg2 p-4 text-sm text-pg-label2">
            <p className="font-semibold text-pg-label">Counselling hours</p>
            <p className="mt-1">Monday–Saturday, 10:00 AM–8:00 PM IST</p>
            <p className="mt-1">Sunday closed.</p>
            <p className="mt-2">Reply within 24 hours.</p>
          </div>
          <Link
            to="/profile-check"
            className="mt-5 inline-flex items-center justify-center rounded-full bg-[#FF6A00] px-5 py-3 font-semibold text-white shadow-lg transition-transform hover:-translate-y-0.5"
          >
            Start free profile check
          </Link>

          <div className="mt-5">
            <GoogleProfileCard />
          </div>

          <div className="mt-6 flex flex-col items-start gap-3 text-sm">
            <a href="tel:+917320867522" className="inline-flex items-center gap-2 text-primary hover:underline">
              <Phone className="h-4 w-4" />+91 7320867522
            </a>
            <a href="mailto:publicgermany@outlook.com" className="inline-flex items-center gap-2 text-primary hover:underline">
              <Mail className="h-4 w-4" />publicgermany@outlook.com
            </a>
            <SocialLinks className="flex-col items-start gap-3 text-sm text-primary" />
          </div>
        </section>

        <section aria-label="Send a message">
          <ContactForm />
        </section>
      </div>

    </main>
    <PublicFooter />
  </div>
  );
};

export default Contact;