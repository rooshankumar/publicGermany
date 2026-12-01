# Website Changes — Last 10 Days

**Reporting window:** November 21, 2026 at 10:54 UTC through December 1, 2026 at 10:54 UTC  
**Repository reviewed:** `rooshankumar/publicGermany`

This report covers the changes recorded in Git during the reporting window, including website content, public routes, shared navigation, build/runtime fixes, and internal planning-document edits. It describes the content and functionality added or revised; it is not a verbatim copy of every page.

## Summary

The main website work in this period focused on making contact and legal/business information available on public pages:

- Added a standalone Contact page with the business identity, contact channels, and contact form.
- Added a public Refund and Cancellation Policy route and linked it from page footers and legal pages.
- Expanded and corrected the Privacy Policy, Terms of Service, and Refund Policy.
- Updated public footers to show business registration details and contact/social links.
- Standardized the service-package advance payment at ₹5,000 and clarified payment timing.
- Improved preview authentication behavior when browser storage is blocked.
- Fixed the sitemap pre-runner and its environment URL parsing, and fixed an import-order runtime error that caused the app to render a white page.

## Detailed changes

### November 22 — Public contact and policy pages

**New page: Contact** (`src/pages/Contact.tsx`)

- Added a public `/contact` page with a “Back to home” link and responsive contact/form layout.
- Lists the legal business name (**ROSHN GLOBAL**), trade name (**Public Germany**), business type (sole proprietorship), Udyam registration number (**UDYAM-BR-26-0260208**), and registered location (**Patna, Bihar, India**).
- Provides `publicgermany@outlook.com`, Instagram (`instagram.com/publicgermany/`), and Telegram (`t.me/publicgermany`) links.
- Includes the existing `ContactForm` component.
- Footer links lead to Terms, Privacy, and Refund & Cancellation pages.

**New page and public route: Refund and Cancellation Policy** (`src/pages/RefundPolicy.tsx`, `src/App.tsx`)

- Added the lazy-loaded `/refund-policy` route so the disclosure can be opened without signing in.
- Introduced the policy page, identifying ROSHN GLOBAL and the business registration/location and stating that it covers paid educational support services purchased through the website.
- The full policy terms were completed on November 24; see the policy section below.

**Privacy Policy** (`src/pages/Privacy.tsx`)

- Added/organized disclosures identifying Public Germany as the trade name of ROSHN GLOBAL, including the sole proprietorship, Patna location, and Udyam registration number.
- Describes information collected: account/profile and study/application details, uploaded documents and service requests, contact messages and transaction information, and browser storage used for sessions and preferences.
- Describes use of information for operating accounts and services, responding to users, service/account/deadline messages, platform security and troubleshooting, performance, and legal/accounting/dispute obligations.
- Identifies service providers and embedded content, and states that personal information is not sold.
- Covers analytics, user requests and browser-storage choices, security, international transfers, policy changes, and a privacy contact email.
- A November 24 refinement made the provider and analytics disclosures more specific; details are below.

**Terms of Service** (`src/pages/Terms.tsx`)

- Updated the terms to identify the operator and its registration/location.
- Covers account eligibility (18+ or guardian consent), lawful use and account credentials, free and paid services, digital delivery, payment/refund references, intellectual property, admissions/visa disclaimers, termination, governing law/jurisdiction, changes, and contact details.
- Added direct links to the Privacy Policy and Refund and Cancellation Policy.

**Public page and footer navigation**

- `src/components/LandingFooter.tsx`: changed Contact to the `/contact` page; added Refund & Cancellation, Instagram, and Telegram links; replaced the previous general-purpose footer notice with operator, registration, and email details.
- `src/pages/Index.tsx`: added Terms, Refunds, Instagram, and Telegram links to the homepage footer; added operator, registration, location, and email information.
- `src/pages/PublicServices.tsx`: expanded the public-services footer with operator/registration/location details and links to Privacy, Terms, Refund & Cancellation, Contact, email, Instagram, and Telegram.

**Dependencies**

- Added `@lovable.dev/vite-plugin-dev-server-bridge` and `@lovable.dev/vite-plugin-hmr-gate` as development dependencies and updated `bun.lock`.

### November 24 — Legal disclosure refinements

**Privacy Policy**

- Clarified that contact submissions are processed by EmailJS and also stored in Supabase.
- Separated Vercel Analytics and Lovable analytics descriptions and linked Lovable’s privacy policy.
- Clarified that opening embedded YouTube videos or Google Drive documents sends browser information to those providers under their own privacy notices.
- Specified that button/link clicks and page visits, referrer, country, browser, operating system, device type, time on page, page speed, and errors are recorded; the app sends no custom analytics events.
- Disclosed that Lovable analytics uses no cookies, stores no data on the visitor’s device, does not retain IP addresses or identify visitors, retains detailed data for 90 days and daily summaries for one year, and is not connected to a consent banner. Vercel Analytics is described separately.
- Corrected the contact paragraph/markup at the end of the page.

**Refund and Cancellation Policy**

- Completed cancellation instructions: email the business with the customer’s name, purchased service, and payment/order reference; requests before personalized consultation or customized work begins may qualify, with the result confirmed by email.
- Added eligibility terms: fees are generally non-refundable once personalized consultation or customized work has begun, subject to applicable law; users can contact the business if it cannot deliver the purchased service.
- Stated that approved refunds go to the original payment method within 5–7 business days, with additional processing time possible at the bank/payment provider.
- Added contact/operator information and links to Terms and Privacy.

### December 1 — Build and blank-page fixes

**Service package pricing and payment copy** (`src/hooks/useServiceData.ts`, `src/lib/servicePricing.ts`, `src/lib/servicePricing.test.ts`, `src/pages/ServicesNew.tsx`)

- Set a default service-package advance of **₹5,000** when the database has no `advance_amount`; format the amount using Indian number grouping.
- Updated package payment labels, summaries, and terms to use the configured/default advance.
- Clarified the payment schedule in the service FAQ: all packages start with a ₹5,000 advance; Pay After packages collect the balance after the admission offer or visa approval, while Standard packages collect the balance before application or visa processing begins.
- Added focused tests for the default amount and its display format.

**Preview authentication and generated Supabase types** (`src/integrations/supabase/previewAuthStorage.ts`, `src/integrations/supabase/types.ts`)

- Made preview authentication storage tolerate browser storage being blocked or unavailable. It now avoids failing during storage access and continues using the preview-session broker where available; without storage, Supabase can use its in-memory session behavior.
- Updated generated Supabase database types, including computed-field declarations and non-null JSON value types.

**Development service worker** (`vite.config.ts`)

- Disabled PWA service-worker registration in Vite development mode to avoid stale development service workers.

**Sitemap runner and environment parsing** (`package.json`, `package-lock.json`, `scripts/generate-sitemap.ts`)

- Replaced `bunx tsx` with the project-local `tsx` command for the `predev` and `prebuild` hooks, and added `tsx` as a development dependency. This avoids requiring Bun just to run the sitemap script.
- Normalized environment variable values by trimming whitespace and removing matching surrounding single or double quotes.
- Removed trailing slashes from the Supabase URL before appending the REST path. This fixes invalid URLs when the configured URL includes quotes or a trailing slash.
- Sitemap generation completed with 65 entries, including 53 published blog entries, during verification.

**Blank page / React initialization error** (`src/App.tsx`)

- Moved the React import containing `lazy` before the lazy route declarations.
- This fixes `ReferenceError: Cannot access 'lazy' before initialization`, which prevented the app from rendering and left the page white.

## Internal repository changes

Three November 24 commits changed only `.lovable/plan.md` (removing, recreating, and revising the temporary plan). The policy-page fix commit also moved that plan into `.lovable/plan/`; these were planning-document edits and did not change website functionality or page content.

## Verification

- `npm run build` completed successfully after the December 1 fixes.
- The sitemap prebuild step succeeded and generated 65 entries.
- The local browser page rendered after the `lazy` import-order fix.
- Workspace diagnostics reported no errors.

## Commit references

- `b807222` — **Fixed policies and contact page** (November 22)
- `ac0752e`, `b2829c2`, `2cfad99` — internal planning-document changes (November 24)
- `002800f` — **Fixed incomplete policy pages** (November 24)
- `3cd8334` — **Work in progress** (December 1; preview auth storage and generated Supabase types)
- `645ccd9` — **Fixed advance to ₹5,000** (December 1; service pricing and payment wording)
- `fadddef` — **ok** (December 1; sitemap runner, environment parsing, and runtime import-order fix)

