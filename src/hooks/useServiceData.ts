import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { formatServiceAdvance, resolveServiceAdvanceAmount } from '@/lib/servicePricing';

export interface PackageFeature {
  id: string;
  feature: string;
  display_order: number;
}

export interface PackageFAQ {
  question: string;
  answer: string;
}

export interface ServicePackageRow {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  price: number;
  advance_amount: number | null;
  badge: string | null;
  icon: string | null;
  display_order: number;
  is_active: boolean;
  features: PackageFeature[];
  priceLabel: string;
  paymentLabel: string;
  highlighted: boolean;
  // Extended fields for the redesigned UI (DB-backed when available, sensible fallbacks otherwise)
  shortDescription: string;
  fullDescription: string;
  paymentSummary: string;
  paymentTerms: string;
  includedFeatures: string[];
  detailedScope: string[];
  exclusions: string[];
  processSteps: string[];
  faqs: PackageFAQ[];
  popular: boolean;
  deferredBalance: boolean;
}

export interface CatalogService {
  id: string;
  name: string;
  slug: string | null;
  description: string | null;
  price_inr: number | null;
  category: string | null;
  icon: string | null;
  display_order: number;
  is_active: boolean;
  kind: string;
  // Extended for the redesigned UI
  shortDescription: string;
  fullDescription: string;
  priceLabel: string;
}

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

const EXCLUSIONS_ADMISSION = [
  'University application fees (paid to each university)',
  'APS certificate fee',
  'TestAS exam fee',
  'dMAT exam fee',
  'IELTS / PTE exam fee',
  'Blocked account setup',
  'Health insurance',
  'Courier / postage charges',
];

const EXCLUSIONS_VISA = [
  'Visa application fee',
  'VFS service fee',
  'IELTS / PTE exam fee',
  'Blocked account setup',
  'Health insurance',
  'Courier / postage charges',
];

const PROCESS_STEPS_ADMISSION = [
  'Profile Evaluation',
  'University Shortlisting',
  'Document Preparation',
  'University Applications',
  'Admission Processing',
];

const PROCESS_STEPS_VISA = [
  'Profile Evaluation',
  'Document Preparation',
  'Visa Application',
  'VFS Appointment',
  'Visa Processing',
];

const FAQS_DEFAULT: PackageFAQ[] = [
  { question: 'When do I pay the remaining amount?', answer: 'Pay After Admission requires a ₹5,000 advance, then ₹55,000 within 7 days of the first admission offer. Pay After Visa requires a ₹5,000 advance, then ₹20,000 within 7 days of visa grant. Standard packages require full payment before their process begins.' },
  { question: 'Are university application fees included?', answer: 'No, university application fees are paid directly by the student to the respective university. Our service fee covers consultation, documentation, and application support only.' },
  { question: 'How many programmes are shortlisted?', answer: 'Admission support typically includes a shortlist of approximately 8 programmes. Shortlisting is different from submitting an application; extra applications or changes after submission may incur additional charges.' },
  { question: 'Can I change my university preferences?', answer: 'Yes, you can update your preferences during the shortlisting phase. Changes after applications are submitted or additional applications may incur additional charges.' },
  { question: 'How long does the process take?', answer: 'The timeline varies by package and individual circumstances. Our team provides a personalized timeline after the initial profile evaluation.' },
  { question: 'What happens if my student visa is refused?', answer: 'For Pay After Visa, if the visa is refused despite complete service delivery, the ₹5,000 advance is retained for work performed and the ₹20,000 outcome balance is not charged, subject to applicable law.' },
];

const FULL_DESCS: Record<string, string> = {
  'pay-after-admission': 'Perfect for students who want complete admission assistance while paying the majority of the service fee only after receiving an admission offer. This package covers everything from profile evaluation to university applications, with minimal upfront commitment.',
  'pay-after-visa': 'Ideal for students who need end-to-end visa support with minimal upfront payment. Pay only a small advance to begin, and the remaining balance after your visa is approved.',
  'standard-admission': 'Complete admission support package for students who prefer to pay upfront before the application process begins. Includes profile evaluation, university shortlisting, document preparation, and application submission.',
  'standard-visa': 'Focused visa application support for students who already have an admission offer or are handling admissions independently. Covers the complete visa process from document preparation to VFS appointment.',
};

const PAYMENT_TERMS: Record<string, string> = {
  'pay-after-admission': '\u2022 {advance} advance payable at onboarding\n\u2022 {balance} due within 7 days of the first university admission offer',
  'pay-after-visa': '\u2022 {advance} advance payable at onboarding\n\u2022 {balance} due within 7 days of visa grant\n\u2022 If visa is refused despite complete service delivery, the advance is retained and no outcome balance is charged',
  'standard-admission': '\u2022 Full payment required before the application process begins\n\u2022 No hidden fees during the process',
  'standard-visa': '\u2022 Full payment required before the visa process begins\n\u2022 No hidden fees during the process',
};

const ADMISSION_SCOPE = [
  'Onboarding and document organization: collect and organize educational documents, language certificates, and academic background through the Public Germany portal.',
  'Profile evaluation: review academic background and preferences to guide the application plan.',
  'German-standard Europass CV: prepare a tailored CV, including grouped statutory coursework, the top 4–5 advanced core subjects per group, and clear secondary-school entries; share it for student review before finalization.',
  'Preference review: assess the student’s preferred universities and programmes against their published entry requirements.',
  'Independent programme research: research approximately 8 additional programmes that fit the student’s profile and goals.',
  'Final shortlist: provide approximately 8 shortlisted programmes, ordered from higher to moderate assessed admission prospects. This assessment is not a guarantee of admission.',
  'Application documentation: guide SOP and LOR preparation and organize required application materials.',
  'Portal and deadline management: support university and uni-assist portal workflows and track submission deadlines.',
  'Pre-submission review and account ownership: obtain student review and approval of prepared documents before submission; students retain direct access to and ownership of their university portals and email accounts.',
  'Optional application-fee coordination: students may pay third-party university or uni-assist application fees in INR for EUR settlement; payment evidence and confirmation are shared.',
];

const VISA_SCOPE = [
  'Prepare a visa Statement of Purpose and verify the visa application file, with reference to the applicable Section 16b student-visa requirements.',
  'Provide post-admission financial and housing guidance, including blocked-account setup, education-loan documentation when required, and student-dormitory applications.',
  'Prepare and submit the Consular Services Portal (CSP) application, coordinate its evaluation, and help clarify queries raised by CSP employees.',
  'Book the VFS biometrics appointment and guide the student on appointment readiness.',
  'Provide visa-process guidance through the decision stage; visa issuance is not guaranteed.',
  'Continue arrival guidance after visa stamping until the student safely arrives in Germany; this does not guarantee travel, housing, or third-party arrangements.',
];

const CORE_SLUGS = new Set([
  'pay-after-admission',
  'pay-after-visa',
  'standard-admission',
  'standard-visa',
]);

const PAYMENT_SUMMARY = (
  slug: string,
  advanceAmount: number | null,
  price: number,
  paymentLabel: string,
) => {
  if (slug === 'pay-after-admission') {
    return `${paymentLabel} • ${inr(price - (advanceAmount || 0))} within 7 days of first admission offer`;
  }
  if (slug === 'pay-after-visa') {
    return `${paymentLabel} • ${inr(price - (advanceAmount || 0))} within 7 days of visa grant`;
  }
  return paymentLabel;
};

/** Fetch only the 4 core packages with their features. Cached 5 min. */
export function useServicePackages() {
  return useQuery({
    queryKey: ['service-packages-core'],
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    queryFn: async (): Promise<ServicePackageRow[]> => {
      const { data, error } = await supabase
        .from('service_packages')
        .select('*, package_features(id, feature, display_order)')
        .eq('is_active', true)
        .order('display_order', { ascending: true });
      if (error) throw error;
      return (data || [])
        .filter((row: any) => CORE_SLUGS.has(row.slug))
        .map((row: any) => {
          const features: PackageFeature[] = (row.package_features || [])
            .slice()
            .sort((a: any, b: any) => a.display_order - b.display_order);
          const highlighted = row.slug === 'pay-after-admission' || row.slug === 'pay-after-visa';
          const slug = row.slug || '';
          const advanceAmount = resolveServiceAdvanceAmount(slug);
          const paymentLabel = advanceAmount === null
            ? 'Paid before we begin'
            : formatServiceAdvance(advanceAmount);
          const popular = slug === 'pay-after-admission';
          const balanceAmount = advanceAmount === null ? 0 : row.price - advanceAmount;
          return {
            ...row,
            badge: slug === 'pay-after-admission'
              ? 'Most Popular'
              : slug === 'pay-after-visa'
                ? 'Deferred Balance'
                : row.badge,
            advance_amount: advanceAmount,
            features,
            priceLabel: inr(row.price),
            paymentLabel,
            highlighted,
            shortDescription: row.description || '',
            fullDescription: FULL_DESCS[slug] || row.description || '',
            paymentSummary: PAYMENT_SUMMARY(slug, advanceAmount, row.price, paymentLabel),
            paymentTerms: (PAYMENT_TERMS[slug] || '').replace(
              /\{advance\}/g,
              advanceAmount === null ? '' : inr(advanceAmount),
            ).replace(/\{balance\}/g, inr(balanceAmount)),
            includedFeatures: features.map((f) => f.feature),
            detailedScope: slug.includes('admission') ? ADMISSION_SCOPE : VISA_SCOPE,
            exclusions: slug.includes('admission') ? EXCLUSIONS_ADMISSION : EXCLUSIONS_VISA,
            processSteps: slug.includes('admission') ? PROCESS_STEPS_ADMISSION : PROCESS_STEPS_VISA,
            faqs: FAQS_DEFAULT,
            popular,
            deferredBalance: highlighted,
          } as ServicePackageRow;
        });
    },
  });
}

/** Fetch all active individual services. Cached 5 min. */
export function useServicesCatalog() {
  return useQuery({
    queryKey: ['services-catalog'],
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    queryFn: async (): Promise<CatalogService[]> => {
      const { data, error } = await supabase
        .from('services_catalog')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true });
      if (error) throw error;
      return (data || []).map((s: any) => ({
        ...s,
        shortDescription: s.description || '',
        fullDescription: s.description || '',
        priceLabel: s.price_inr ? inr(s.price_inr) : 'Contact us',
      })) as CatalogService[];
    },
  });
}
