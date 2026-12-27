import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ProfileCheckForm from '@/components/ProfileCheckForm';
import { WhatsAppButton } from '@/components/WhatsAppButton';

export default function ProfileCheck() {
  useEffect(() => {
    document.title = 'Free Profile Check | Public Germany';
    const meta = document.querySelector('meta[name="description"]');
    meta?.setAttribute('content', 'Answer 12 easy questions for a free Germany profile check. No payment and reply within 24 hours.');
  }, []);

  return (
    <main className="min-h-screen bg-pg-bg px-5 py-8 text-pg-label">
      <div className="mx-auto max-w-3xl">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-pg-label2"><ArrowLeft className="h-4 w-4" />Back to home</Link>
        <header className="mb-8 mt-6">
          <p className="text-sm font-semibold text-[#FF6A00]">Free profile check</p>
          <h1 className="mt-2 text-4xl font-bold leading-tight">Answer 12 questions. I’ll check your next step.</h1>
          <p className="mt-3 text-pg-label2">Free profile check, no payment, reply within 24 hours.</p>
          <p className="mt-3 max-w-2xl text-sm text-pg-label2">Nobody can promise an admission or a visa. I plan it properly and do my best.</p>
        </header>
        <ProfileCheckForm />
      </div>
      <WhatsAppButton fixed />
    </main>
  );
}
