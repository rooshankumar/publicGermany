import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useServicePackages } from '@/hooks/useServiceData';

interface OfferPopupProps {
  open: boolean;
  onClose: () => void;
}

export default function OfferPopup({ open, onClose }: OfferPopupProps) {
  const { data: packages = [] } = useServicePackages();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative mx-4 w-full max-w-2xl">
        <Card className="overflow-hidden border-border/60 bg-card/95 shadow-2xl">
          <CardHeader className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-warning/10 to-accent/10" />
            <div className="relative flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-primary" />
                <CardTitle className="text-2xl">Study in Germany Service Packages</CardTitle>
              </div>
              <Badge variant="secondary" className="hidden sm:inline-flex">Current pricing</Badge>
            </div>
            <CardDescription className="relative mt-1 text-base">
              Compare admission and visa support with clear package totals and payment milestones.
            </CardDescription>
          </CardHeader>
          <CardContent className="relative pt-0">
            <div className="grid grid-cols-1 gap-3 py-4 sm:grid-cols-2">
              {packages.map((pkg) => (
                <article key={pkg.id} className="rounded-lg border border-border/60 bg-background/80 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold">{pkg.title}</h3>
                    {pkg.badge && <Badge variant="secondary">{pkg.badge}</Badge>}
                  </div>
                  <div className="mt-2 text-lg font-bold">{pkg.priceLabel}</div>
                  <p className="mt-1 text-xs text-muted-foreground">{pkg.paymentSummary}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{pkg.description}</p>
                  <Button asChild size="sm" className="mt-3 w-full">
                    <Link
                      to={`/auth?next=${encodeURIComponent(`/services?package=${pkg.slug}`)}`}
                      onClick={onClose}
                    >
                      Request package <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </article>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <Button asChild variant="outline" onClick={onClose}>
                <Link to="/services">View all services</Link>
              </Button>
              <Button variant="ghost" onClick={onClose}>Not now</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
