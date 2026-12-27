import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ReviewList } from '@/components/ReviewList';
import { useEffect } from 'react';

export default function ReviewsFeedPage() {
  useEffect(() => {
    document.title = 'Student reviews | Public Germany';
  }, []);
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Link
          to="/#stories"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to homepage
        </Link>
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">Testimonials</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">All student reviews</h1>
          <p className="mt-2 text-muted-foreground">
            Browse experiences shared by students we have helped.
          </p>
        </header>
        <ReviewList limit={0} showTitle={false} />
      </div>
    </main>
  );
}
