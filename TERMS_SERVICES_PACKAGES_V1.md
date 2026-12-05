# Public Germany — Terms, Services, and Packages (Version 1 Baseline)

**Purpose:** Detailed record of the terms, privacy/refund disclosures, service catalog, package scope, prices, and operational behavior represented in the repository. This is a baseline for preparing a later Version 2; it is not itself a replacement for the public legal pages or a legal opinion.

**Repository snapshot reviewed:** December 5, 2026  
**Dates shown by the public legal pages:** November 2026  
**Public website represented in the code:** <https://publicgermany.vercel.app>

> **Important for future revisions:** Some package data is loaded from Supabase at runtime and may be changed by an administrator. This repository does not include a live database export. The price and catalog records below are therefore identified by their source, and conflicts among sources are called out instead of being silently reconciled. Confirm current live values before publishing revised customer-facing terms.

## 1. Operator and public identity

- **Public-facing name:** Public Germany / `publicgermany`.
- **Operator named on the legal pages:** ROSHN GLOBAL, described as a sole proprietorship registered in Patna, Bihar, India.
- **Registration number stated on the site:** Udyam Registration Number `UDYAM-BR-26-0260208`.
- **Contact email:** <publicgermany@outlook.com>.
- **Governing law stated in the Terms of Service:** Laws of India.
- **Dispute forum stated in the Terms of Service:** Subject to applicable law, courts located in Patna, Bihar, India.

The public services page also links to the site's Privacy, Terms, Refund & Cancellation, and Contact pages and shows the operator name, registration number, and Patna location in its footer.

## 2. Platform and service overview

The website provides study-in-Germany information and tools, together with a student portal and paid, personalized support. The legal Terms describe the following as part of the service:

- Free access to checklists, guidance resources, document management, and progress tracking.
- Paid educational support that may include university-admission guidance, application assistance, student-visa documentation support, Statement of Purpose (SOP) preparation, and related higher-education services for Germany.
- Paid personalized counseling and document review.
- Digital service delivery through the portal, email, and/or scheduled video sessions, depending on the service purchased. The service-specific scope and timing are to be provided during the request or purchase process.

The application also exposes a service request workflow, a catalog of individual services, package requests, request-status tracking, and access to delivered files. Requests can carry the selected service/package, a preferred timeline, and customer-provided details. The displayed workflow status values are New, In review, Payment pending, In progress, and Completed.

Other product functionality visible in the repository includes study resources, application/profile tracking, document uploads, CV tools, grade conversion, public educational content, and an authenticated German-course area. The public Terms do not promise that every product feature is always available, and they reserve the right to modify or discontinue parts of the service.

## 3. Version-one Terms of Service — published clauses

The public `/terms` page is titled **Terms of Service** and displays “Updated: November 2026.” It says that accessing or using the website/service means the user agrees to the Terms.

### 3.1 Eligibility, lawful use, and account security

- A user must be at least 18 years old, or have consent from a guardian.
- Users must use the platform lawfully and must not abuse or disrupt the service.
- Users are responsible for keeping their account credentials confidential.

The page does not further specify a process for guardian consent, prohibited conduct examples, account-security controls, or the user's process for reporting a compromised account.

### 3.2 Services and delivery

- Free platform features include checklists, guidance resources, document management, and progress tracking.
- Paid support may cover admissions, applications, visa-documentation support, SOP preparation, counseling, document review, and related Germany higher-education services.
- The operator may modify or discontinue parts of the service.
- Delivery is digital via the portal, email, and/or scheduled video sessions depending on the purchased service.
- The exact scope and timing are to be shared during the request or purchase process; the Terms do not establish one universal turnaround time.

### 3.3 Fees, cancellation, and refunds

- Personalized services have fees that are stated to the customer; payments are described as being processed securely.
- The Terms refer customers to the separate Refund and Cancellation Policy.
- The Terms say fees are generally non-refundable after personalized consultation or customized work has begun, subject to that policy and applicable law.

The detailed refund baseline is recorded in section 6 below.

### 3.4 Intellectual property

- The site says its content, logos, and software are proprietary and protected.
- Users may not copy, reproduce, or distribute the materials without permission.
- The page does not describe a license for user-submitted content or define permitted personal-use copying.

### 3.5 Outcomes, disclaimers, and liability

- Guidance is provided, but the operator does not guarantee university admission or visa approval.
- The user uses information at their own risk.
- The page disclaims liability for indirect damages or losses arising from service use.
- No additional liability cap, claims process, or detailed list of excluded damages is specified on the public Terms page.

The older generated service-contract template contains a broader statement that liability is “limited strictly to fee paid,” and says there is no assurance of APS, admission, visa approval, or scholarships. This is a separate, older template and is not the same language as the current public Terms page. See section 8 for this discrepancy.

### 3.6 Suspension, termination, and updates

- The operator may suspend or terminate accounts that violate the Terms or misuse the service.
- Users may terminate their accounts at any time.
- The operator may update the Terms and says changes will be posted on the page with an updated effective date.
- No notice period, account-data export process, or post-termination retention period is specified in this Terms page.

### 3.7 Contact and related policies

Questions about the Terms are directed to <publicgermany@outlook.com>. The page links to the Privacy Policy and Refund and Cancellation Policy and repeats the operator's name, registration number, and location.

## 4. Version-one service packages

### 4.1 How package data is presented

The public `/services` page renders active package rows from Supabase, including the package title, price, description, badge, and feature records. The signed-in catalog uses the same package source and adds standardized descriptions, payment summaries, exclusions, process steps, and FAQs in application code. Only four core package slugs are rendered by that hook:

1. `pay-after-admission`
2. `pay-after-visa`
3. `standard-admission`
4. `standard-visa`

The initial package seed migrations give the following listed totals and stored advances. These are repository seed values, not confirmation of the live database values:

| Package (seed title) | Slug | Seed total | Seed advance | Payment timing described by the UI/code |
|---|---|---:|---:|---|
| Pay After Admission | `pay-after-admission` | ₹60,000 | ₹2,000 | Advance to begin; remaining amount after receiving an admission offer |
| Pay After Visa | `pay-after-visa` | ₹25,000 | ₹2,000 | Advance to begin; remaining amount after visa approval |
| Standard Admission | `standard-admission` | ₹35,000 | None | Full payment before the application process begins |
| Standard Visa Application | `standard-visa` | ₹20,000 | None | Full payment before the visa process begins |

The application formats prices in INR. In the package hook, a Pay After package uses its database `advance_amount` when that field is present; if it is null or missing, `src/lib/servicePricing.ts` falls back to **₹5,000**. Standard packages do not use an advance. The migration seed has ₹2,000 advances, so the displayed advance depends on the live row and could differ from the fallback.

### 4.2 Pay After Admission

**Purpose as described in the UI:** Complete admission assistance with a lower upfront commitment; the remaining service fee is due after the student receives an admission offer.

**Seeded inclusions:**

- Profile evaluation
- University shortlisting
- SOP
- Letter of Recommendation (LOR)
- Europass CV
- University applications
- Complete admission support

**Package process shown in the UI:** Profile Evaluation → University Shortlisting → Document Preparation → University Applications → Admission Processing.

**Payment statement:** The configured advance is payable to begin; the remaining amount is payable only after receiving an admission offer. The code does not define whether “admission offer” means any offer or a specific student's selected offer, nor does it state a due date for the remaining amount.

### 4.3 Pay After Visa

**Purpose as described in the UI:** Visa support with a low upfront payment; the remaining service fee is due after visa approval.

**Seeded inclusions:**

- Visa SOP
- Document verification
- VFS appointment
- Visa guidance

**Package process shown in the UI:** Profile Evaluation → Document Preparation → Visa Application → VFS Appointment → Visa Processing.

**Payment statement:** The configured advance is payable to begin; the remaining amount is payable only after visa approval. The code does not state a balance due date or explain the payment result if a visa decision is delayed or refused.

### 4.4 Standard Admission

**Purpose as described in the UI:** Admission support from profile evaluation through university applications, with full payment before the application process begins.

**Seeded inclusions:**

- Profile evaluation
- University shortlisting
- SOP
- LOR
- Europass CV
- Admission support

**Package process shown in the UI:** Profile Evaluation → University Shortlisting → Document Preparation → University Applications → Admission Processing.

**Payment statement:** Full payment is required before the application process begins. The UI also states “No hidden fees during the process,” but separately excludes third-party and pass-through expenses listed below.

### 4.5 Standard Visa Application

**Purpose as described in the UI:** Visa application support, for students who already have an admission offer or are handling admissions independently. Full payment is required before the visa process begins.

**Seeded inclusions:**

- Visa SOP
- Document review
- VFS assistance
- Visa support

**Package process shown in the UI:** Profile Evaluation → Document Preparation → Visa Application → VFS Appointment → Visa Processing.

### 4.6 Package exclusions and separate expenses

The package detail UI lists the following costs as **not included and paid by the student**:

**Admission-oriented packages**

- University application fees (paid to each university)
- APS certificate fee
- TestAS exam fee
- dMAT exam fee
- IELTS/PTE exam fee
- Blocked account setup
- Health insurance
- Courier/postage charges

**Visa-oriented packages**

- Visa application fee
- VFS service fee
- IELTS/PTE exam fee
- Blocked account setup
- Health insurance
- Courier/postage charges

The signed-in FAQ also lists university application fees, APS, TestAS, IELTS/PTE, visa/VFS fees, blocked account setup, health insurance, and courier charges as costs paid directly by the student. It says the service fee covers consultation, documentation, applications, and process support. For blocked accounts and insurance, the FAQ says the team provides guidance, while actual costs and arrangements are handled directly by the student.

### 4.7 Package FAQs and operating expectations represented in the app

- Pay After packages start with an advance, with the remaining balance due after an admission offer or visa approval; Standard packages require full payment before application or visa processing.
- University application fees are paid directly to the respective universities.
- The app says it “typically” applies to 7–8 universities per student, selected according to profile, preferences, and admission chances. This is a typical estimate, not a package-wide guarantee.
- Preferences may be changed during shortlisting. Changes after applications have been submitted may incur additional fees; another FAQ specifically mentions additional university application fees.
- Timing varies by package and individual circumstances. The app says a personalized timeline is provided after initial profile evaluation. One signed-in FAQ gives a general 4–8 month estimate from evaluation to visa; this is not a guaranteed timeline.
- Pay After advance refunds are governed by the Refund and Cancellation Policy.
- A “Risk-Free” badge is assigned in code to the two Pay After packages, but the Terms and Refund Policy do not provide a separate guarantee or special refund entitlement associated with that badge.

## 5. Individual service catalog

The latest canonical individual-service seed in the repository lists these nine services. Prices are seed values in INR; confirm active catalog values before treating them as current offers.

| Service | Seed price | Seed description / stated scope |
|---|---:|---|
| General Profile Evaluation | ₹1,000 | Detailed evaluation of the academic profile with actionable feedback. |
| APS Help | ₹2,000 | Step-by-step help preparing and submitting an APS application. |
| SOP (University Application) | ₹2,500 | Tailored Statement of Purpose written for the target program. |
| Document Review & Verification | ₹2,500 | Full review and verification of application documents. |
| CV / Europass CV Preparation | ₹3,000 | Professionally formatted CV or Europass CV ready for submissions. |
| LOR Preparation | ₹3,000 | Guided drafting of Letters of Recommendation. |
| SOP (Visa Application) | ₹4,000 | Focused Statement of Purpose for a German student visa. |
| University Shortlisting | ₹5,000 | Curated university shortlist matched to the student's profile. |
| VFS Appointment Booking | ₹5,000 | Booking and confirmation of a VFS visa appointment slot. |

Catalog descriptions and prices are database-backed, and administrators can manage catalog rows. The site also describes a la carte support such as SOP review, university shortlisting, APS support, and document review. The particular service names, prices, and availability may therefore change independently of this document.

## 6. Version-one Refund and Cancellation Policy

The public `/refund-policy` page is titled **Refund and Cancellation Policy** and displays “Effective Date: November 2026.” It applies to paid educational support services purchased through the website.

### 6.1 How to request cancellation

The customer should email <publicgermany@outlook.com> as soon as possible and include:

- Their name
- The purchased service
- The payment or order reference

Requests made **before personalized consultation or customized work begins** may be eligible for cancellation and refund. The operator says it will confirm the outcome by email. The page does not state a guaranteed decision timeframe or define “work begins.”

### 6.2 Refund eligibility and timing

- Fees are generally non-refundable once personalized consultation or customized work has begun, subject to applicable law.
- If the operator cannot deliver the purchased service, the customer may contact the operator for review and any appropriate refund.
- Approved refunds are processed to the original payment method within **5–7 business days**. A bank or payment provider may take additional time to post the funds.
- Refund requests for Pay After advances are subject to this same policy.

The page gives the contact email and links to the Terms and Privacy pages. It does not publish a pro-rata refund schedule, cancellation fee, partial-delivery policy, chargeback procedure, or a more specific remedy for operator non-delivery.

## 7. Version-one Privacy Policy

The public `/privacy` page displays “Effective Date: November 2026.” It identifies ROSHN GLOBAL as “we” and explains how information is handled when visitors use the website and services.

### 7.1 Information categories named by the policy

- **Account and study information:** Name, email, profile and academic details, application and shortlist information, uploaded documents, and service requests.
- **Messages and transactions:** Contact-form submissions and messages, plus payment amount, status, and reference information needed to administer a service.
- **Browser storage:** Storage for account/session state, theme and interface preferences, and temporary site notices. A functional cookie may remember the navigation-panel setting.
- **Payment safety instruction:** Users are told not to send card details, passwords, or UPI PINs in messages.

### 7.2 Purposes of use

Information may be used to:

- Operate accounts and provide study guidance and requested services.
- Manage applications, documents, and service requests.
- Respond to questions and send service, account, and deadline-related messages.
- Maintain platform security, troubleshoot issues, and understand site performance.
- Meet legal, accounting, and dispute-resolution obligations.

### 7.3 Providers and sharing described in the page

- **Supabase:** Account, profile, application, service-request, and uploaded-file data for sign-in and application functionality.
- **EmailJS:** Contact-form name, email, inquiry type, and message to send the inquiry and confirmation. The contact submission is also stored in Supabase.
- **Brevo:** Recipient email addresses and message content to deliver service and account email.
- **Vercel Analytics:** Page-view and performance information for website analytics.
- **Lovable analytics:** Visitor measurements described below. The page links to Lovable's privacy policy.
- **YouTube / Google Drive:** Some course content may be embedded. Opening an embedded video or document causes those providers to receive browser information under their own privacy notices.
- The policy says personal information is not sold. It may be shared with service providers needed to operate the site, people helping deliver a service, or authorities when legally required.

### 7.4 Visitor analytics disclosures

The Privacy page says:

- Click tracking is enabled and clicks on buttons and links are recorded for every visitor.
- The app does not send custom analytics events.
- Page visits, referral source, country, browser, operating system, device type, time on page, page speed, and errors are recorded for every visitor.
- Lovable analytics uses no cookies, stores nothing on the visitor's device, does not keep IP addresses, and does not identify visitors.
- Detailed analytics data is kept for 90 days; daily summaries are kept for one year.
- There is no consent banner connected to that analytics.
- Vercel Analytics separately receives page-view and performance information.

### 7.5 Choices, security, and transfers

- Users may request access to, correction of, or deletion of personal information by contacting the operator. Some records may be retained when required by law or for legitimate service and accounting purposes.
- Browser storage can be managed in browser settings; blocking essential storage may affect sign-in or preferences.
- The policy notes that privacy rules differ by country and suggests checking rules relevant to where visitors are located.
- The operator says access controls and security measures are used, but no online service can guarantee absolute security.
- Providers may process information in countries other than India; their own privacy and security terms also apply.
- Policy changes are to be posted on the page with an updated effective date.
- Privacy questions are directed to <publicgermany@outlook.com>.

## 8. Source conflicts and items requiring confirmation before Version 2

These are material discrepancies in the repository and should be resolved against the live service configuration and actual customer contracts before writing a new customer-facing version.

1. **Pay After advance:** Package seed migrations store ₹2,000 for both Pay After packages; the shared application fallback is ₹5,000 when the database amount is absent. Live rows determine the amount currently rendered.
2. **Package total/labels:** The canonical core-package seed migration lists Pay After Admission ₹60,000, Pay After Visa ₹25,000, Standard Admission ₹35,000, and Standard Visa Application ₹20,000. The public services page's SEO description instead says Visa Application Only ₹20,000, Admission Package ₹30,000, Admission + Visa ₹50,000, and Pay After Admission ₹60,000. Those SEO figures/names do not match all four core package rows.
3. **Earlier catalog values:** An earlier migration describes an Admission Package at ₹30,000, a Visa Package at ₹50,000, Pay After Admission at ₹60,000, and a separate Visa-support fee of ₹20,000. Those are historical service-catalog records, distinct from the later four-package seed.
4. **Legacy contract template:** The generated service-contract template has a different historical price table: profile evaluation ₹1,000; APS Assistance ₹2,000; SOP first draft ₹2,500; additional SOP ₹2,000; CV ₹3,000; LOR samples ₹3,000; university shortlisting ₹5,000; Visa SOP ₹5,000; Visa Application Only ₹10,000; Admission Package ₹25,000–₹30,000; Visa Package ₹40,000. It also says “Independent Freelancer,” refers to 50+ students, states client documents must be provided within 48 hours, promises a 10% referral discount, and uses an older no-refund-after-work-started/no-refund-after-delivery formulation. These claims are not all present in the current public legal pages and should not be assumed current.
5. **Application volume:** App FAQs say typically 7–8 university applications; a legacy contract table says University Shortlisting covers 10+ universities. Clarify what is a shortlist versus a submitted application and whether limits apply.
6. **Meaning of “Risk-Free”:** UI badge only; current legal text does not define an additional guarantee.
7. **Scope and completion:** The public Terms say exact scope and timing are shared during purchase/request, but no standard deliverables, revision limits, response times, service period, or definition of completion are consistently stated for each package.
8. **Privacy implementation and notice:** The Privacy page makes detailed claims about all-visitor click analytics, provider behavior, retention, and absence of a consent banner. Verify each claim against the current analytics configuration and applicable privacy requirements before carrying it forward.
9. **Legal applicability:** The published Terms select Indian law and Patna courts subject to applicable law, while customers and service providers may be in other jurisdictions. Have qualified counsel review the next version, including consumer, privacy, digital-service, cancellation, and cross-border requirements.

## 9. Repository sources for this baseline

- Public terms: [`src/pages/Terms.tsx`](./src/pages/Terms.tsx)
- Public refund policy: [`src/pages/RefundPolicy.tsx`](./src/pages/RefundPolicy.tsx)
- Public privacy policy: [`src/pages/Privacy.tsx`](./src/pages/Privacy.tsx)
- Public package page: [`src/pages/PublicServices.tsx`](./src/pages/PublicServices.tsx)
- Signed-in service catalog, package details, and FAQs: [`src/pages/ServicesNew.tsx`](./src/pages/ServicesNew.tsx)
- Package/catalog query and UI fallback text: [`src/hooks/useServiceData.ts`](./src/hooks/useServiceData.ts)
- Advance fallback and formatting: [`src/lib/servicePricing.ts`](./src/lib/servicePricing.ts)
- Package and individual-service seed data: [`supabase/migrations/20260706035710_52320abf-2482-4dc1-b1f2-f9e717f1a162.sql`](./supabase/migrations/20260706035710_52320abf-2482-4dc1-b1f2-f9e717f1a162.sql)
- Earlier service-catalog values and descriptions: [`supabase/migrations/20260418041841_0a3206a1-c5a3-4c28-be38-aa2a4049f065.sql`](./supabase/migrations/20260418041841_0a3206a1-c5a3-4c28-be38-aa2a4049f065.sql)
- Legacy generated service agreement/package table: [`src/lib/contractGenerator.ts`](./src/lib/contractGenerator.ts)

