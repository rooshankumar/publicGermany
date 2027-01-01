import { FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { getLeadAttribution } from '@/lib/leadCapture';

export const ContactForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!consent) return;

    setIsSubmitting(true);
    const { error } = await supabase.from('contact_submissions').insert([{
      name: name.trim(),
      email: email.trim(),
      whatsapp: whatsapp.trim() || null,
      inquiry_type: 'contact',
      subject: subject.trim() || 'General inquiry',
      message: message.trim(),
      status: 'New',
      ...getLeadAttribution(),
    }]);
    setIsSubmitting(false);

    if (error) {
      toast({
        title: 'Could not send your message',
        description: 'Please try again or email publicgermany@outlook.com.',
        variant: 'destructive',
      });
      return;
    }

    setSubmitted(true);
    toast({ title: 'Message sent', description: 'We will reply within 24 hours.' });
  };

  if (submitted) {
    return (
      <div role="status" className="space-y-2 rounded-[44px] border border-pg-sep bg-pg-bg p-6 sm:p-8">
        <h2 className="text-xl font-bold">Thanks for reaching out.</h2>
        <p className="text-sm text-pg-label2">Your message is sent. We will reply within 24 hours.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-[44px] border border-pg-sep bg-pg-bg p-5 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">Your name *</Label>
          <Input
            id="contact-name"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">Email *</Label>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-whatsapp">WhatsApp (optional)</Label>
          <Input
            id="contact-whatsapp"
            type="tel"
            autoComplete="tel"
            value={whatsapp}
            onChange={(event) => setWhatsapp(event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-subject">Subject (optional)</Label>
          <Input
            id="contact-subject"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-message">Message *</Label>
        <Textarea
          id="contact-message"
          rows={5}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
        />
      </div>
      <label className="flex items-start gap-3 text-sm text-pg-label2">
        <Checkbox
          checked={consent}
          onCheckedChange={(checked) => setConsent(checked === true)}
          className="mt-0.5"
          aria-label="Consent to be contacted about this message"
        />
        <span>I agree to be contacted about this message.</span>
      </label>
      <Button
        type="submit"
        disabled={isSubmitting || !consent}
        className="w-full bg-[#FF6A00] hover:bg-[#D95500]"
      >
        {isSubmitting ? 'Sending...' : 'Send message'}
      </Button>
    </form>
  );
};
