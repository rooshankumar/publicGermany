# Public Germany Website Page and Design Specification

**Purpose:** Working reference for the upcoming website redesign. This document describes the current React application, visible content, layout, typography, access rules, and user flows. It separates existing implementation details from redesign guidance so that current behavior is not mistaken for an approved new design.

**Snapshot date:** 27 December 2026  
**Project:** Public Germany  
**Primary public identity:** Public Germany, `@publicgermany`  
**Public contact path:** WhatsApp `+91 7320867522`  
**Audience:** Prospective students and parents, signed-in students, editors, and administrators

## 1. How to use this document

- **Current implementation** means the UI or behavior present in the React routes and components at the time of this snapshot.
- **Redesign direction** means the desired shared rule for the larger redesign. Do not silently interpret it as a feature that already exists.
- Shared components affect several pages. A change to `Layout`, mobile navigation, logo, theme, or common buttons can change many pages at once.
- Route access and authorization are defined in `src/App.tsx`. Hiding a link in navigation does not replace the route guard.
- Some page layouts still use the older Shadcn or glass-card styles. The app is not yet a completely uniform public brand system.

## 2. Brand and design system

### Public brand identity

- **Name:** Public Germany, with a space and title case in public-facing content.
- **Social handle:** `@publicgermany`, lowercase, no extra underscore.
- **Public-facing personality:** Kia is the public-facing influencer. The About page says, "Hi juniors, I am Kia."
- **Guidance line:** "Guided personally by Roshan."
- **Logo assets:** `public/logo-circle.png`, `public/verification-tick.png`, and `public/flower.png`.
- **Logo composition:** circular logo mark at left; "Public Germany" and verification image on the first line; `@publicgermany` directly below and left-aligned to the name. The current composition is in `src/components/PgLogo.tsx`.
- **Flower:** used as the theme toggle and as cropped decorative artwork on the home hero and final CTA. The flower rotates once every 60 seconds, linearly and continuously. It stops for reduced-motion preferences.
- **Social destinations:** Instagram, Telegram, and YouTube (`https://www.youtube.com/@publicgermany`). The shared social component places an icon next to each service name.

### Current palette in `src/index.css`

| Token | Current light value | Purpose |
|---|---|---|
| `--pg-bg` | `#FFFFFF` | Main page background |
| `--pg-bg2` | `#F2F2F7` | Soft surfaces and cards |
| `--pg-bg3` | `#F2F2F7` | Secondary controls |
| `--pg-label` | `#1C1C1E` | Main text |
| `--pg-label2` | `#8E8E93` | Supporting text |
| `--pg-label3` | `#AEAEB2` | Fine print and tertiary labels |
| `--pg-accent` | `#FF6A00` | Main public orange accent |
| `--pg-accent-d` | `#D95500` | Hover/darker orange |
| `--pg-sep` | `#D1D1D6` | Separators and borders |
| `--pg-green` | `#3F8558` | Success status |

The public brand brief asks for white, light gray, near-black, gray, faint gray, and one orange accent. Some Shadcn semantic tokens and older components still use other colors. The dark-mode `--pg-accent` is currently reddish rather than orange, and old gradient/glass classes remain in use. These are redesign cleanup items, not evidence that every screen currently follows one palette.

### Typography and hierarchy

- Global body stack currently starts with Inter and falls back to system fonts. The stylesheet does not define a dedicated downloaded Inter font file.
- Global body size is `16px`, line height `1.47`.
- Global headings use weight `700` and tight letter spacing `-0.02em`.
- The public home page uses explicit size classes: hero heading `clamp(32px, 6vw, 52px)`, section headings `clamp(24px, 4vw, 32px)`, feature headings `15.5px`, and body copy generally `13px` to `18px`.
- Public legal pages use a left-aligned, readable column with a `30px` main heading, `24px` section headings, and body paragraphs/lists.
- Admin pages are intentionally compact. Their headings range from `14px` to `30px` depending on route. This inconsistency should be addressed carefully so dense tables remain usable.
- **Redesign direction:** Use sentence-case, concise headlines, generally ending in a full stop. Use clear body copy and subdued fine print. Do not use an em dash in website copy. Use a comma, colon, period, or standard hyphen instead.

### Layout, surface, and motion

- Main content often uses a centered max-width container, commonly `1080px` for the landing page and `max-w-3xl` for long legal text.
- Public cards currently range from `14px` to `20px` corners. The brand brief calls for larger key cards with `44px` to `52px` corners. Some key public cards already use `44px`, but many legacy panels do not.
- Buttons in the newer public landing use rounded pill styling (`.pg-btn`). Older pages use Shadcn buttons, borders, and cards.
- Use responsive grids, explicit small-screen spacing, and safe-area offsets for fixed mobile controls.
- The home mobile navigation has an opaque white background to keep text from showing through.
- PWA installation is no longer prompted immediately. The prompt waits 15 seconds when it is eligible to show.
- Respect `prefers-reduced-motion` for the flower animation.

## 3. Shared user flows

### Public lead capture

- Main public profile-check and service-request CTAs should open WhatsApp directly, not send a prospective student to an account wall first.
- The WhatsApp number is `917320867522` in international digits.
- WhatsApp messages start with "Hey Roshn," so students know they are contacting Roshn. The default profile-check prefill is: "Hey Roshn, I want a free profile check for Germany."
- Service and individual-service cards include the selected service name in the prefilled message.
- The submitted profile-check answers, WhatsApp number, and optional email are included in the follow-up message to Roshn.
- A separate `/profile-check` page retains the 12-question form for visitors who want to fill it in online.
- The contact and profile-check forms request a WhatsApp number. The contact profile form also provides optional email.
- Promise shown publicly: free profile check, no payment, reply within 24 hours.
- Required no-guarantee statement: "Nobody can promise an admission or a visa. I plan it properly and do my best."

### Exact profile-check questions

The WhatsApp greeting and web profile form use these questions in this order:

1. Your Bachelor's degree and university name?
2. Your CGPA?
3. Degree duration - 3 years or 4 years?
4. Total credits in your degree?
5. Minimum CGPA needed to pass in your university? Mostly 5, some universities 4.
6. IELTS score? If not done, write "pending".
7. German level? None / A1 / A2 / B1.
8. Which Master's course do you want in Germany?
9. APS done? Yes / No / Applied.
10. Work experience - how many years?
11. Target intake - Summer 2027 or Winter 2027?
12. Any backlogs or study gap?

### Authenticated student services

The app also supports student accounts, personal documents, applications, service requests, payments, review submission, and learning resources. Those operational workflows must remain available during the public marketing redesign.

## 4. Route and access overview

| Route | Access | Page |
|---|---|---|
| `/` | Public when signed out; signed-in users route to role home | Landing page |
| `/about` | Public | About |
| `/contact` | Public | Contact and profile inquiry |
| `/profile-check` | Public | 12-question profile-check form |
| `/services` | Public package catalog when signed out; student service workspace when signed in | Services entry |
| `/languages`, `/languages/:service` | Public | Languages and partner-service information |
| `/blog`, `/blog/:slug` | Public | Blog listing and article |
| `/help` | Public | Help center |
| `/reviews/all` | Public | Public review feed |
| `/privacy`, `/terms`, `/refund-policy` | Public | Legal disclosures |
| `/converter` | Public tool, with authenticated extras | German grade and credit converter |
| `/europass-cv` | Public tool, with authenticated extras | Academic CV generator |
| `/auth`, `/auth/callback`, `/reset-password` | Public auth flows | Sign-in, callback, password reset |
| `/resources` | Currently protected by `ProtectedRoute` | IELTS, German, and additional resources |
| `/tools/grade-converter` | Protected | Grade and ECTS tool |
| Student routes | Signed-in student; admins denied | Dashboard, applications, profile, documents, payments, notifications, reviews, course library |
| `/editor` and editor detail routes | Editor-only, with admin allowed for referral detail | Editor dashboard and student/referral work |
| `/admin/*` | Admin-only except German course management also permits editor | Admin operations |

**Important current gap:** `/resources` is protected even though the public lead plan asks for basic public resources and ungated checklists. The public Services page currently provides email/WhatsApp request links for the Winter 2027 checklist, document checklist, and cost sheet, but the main Resources route still requires sign-in.

## 5. Public pages

### Home: `/`

**Layout and type**

- `Header` is sticky, `52px` high, with a blurred white background, divider, centered `1080px` content, logo at left, desktop navigation in the center, and sign-in/profile-check/theme controls at right.
- Mobile menu is an opaque panel aligned beneath the header. Links stack vertically.
- Hero is centered, with responsive `32px` to `52px` bold heading, `18px` supporting line, pill CTAs, and small `12.5px` fine print.
- Hero content width is limited to `1080px`; headline width is limited to `680px`; summary width is limited to `480px`.
- Hero flower is cropped off the lower-right and rotates slowly. It is decorative and must not intercept taps.
- The name/logo also appears in the center of the hero and again in the footer.

**Current visible content and sections**

1. Headline: "Study in Germany, without the guesswork."
2. Description: one guided path through APS, university applications, and visa.
3. Main action: "Free profile check on WhatsApp." It opens WhatsApp directly.
4. Secondary action: "See how it works."
5. Free/no-payment/24-hour-response line.
6. Proof row: 144+ students, years of experience, since April 2024.
7. Features: APS certification, university fit, visa support, documents, 1:1 consultations, pre-departure.
8. Testimonials: approved reviews in a horizontal snap carousel. Cards show first name when available, rating, text, and a service-type or privacy-safe detail line.
9. Process: four steps from profile to arrival.
10. Partner service cards: IELTS, blocked account/education loan, and German courses.
11. Pricing: admission and visa packages, standard and pay-later pricing, staged payment notes, WhatsApp actions, combined totals, third-party fees, admission definition, refund link, and no-guarantee language.
12. FAQ: grouped tabs for getting started, applications/APS, money/visa, and life in Germany.
13. Final profile-check CTA, social links, policy links, contact information.
14. Sticky mobile WhatsApp action at bottom-right.

**Behavior**

- The partner-service cards link to the corresponding Languages detail pages.
- Package requests open WhatsApp directly and name the selected package.
- The reviews section is omitted when no approved reviews are returned.
- Current live count and review data are loaded from Supabase; the displayed public count is currently fixed at 144+ to avoid inconsistent counts.
- The flower control toggles light/dark mode. Hover/focus text explains the current mode.

### About: `/about`

- Narrow `max-w-3xl` column, left-aligned, with a back-to-home control.
- Main heading is `30px`, section heading `20px`, paragraphs use muted supporting text and relaxed line height.
- Content introduces Kia, explains Roshan's personal guidance since April 2024, student control of their own email and portals, custom CV/SOP support, targeted applications, and the business operator details.
- No Roshan portrait is required. Do not add a face or testimonial image without permission.

### Services: `/services`

**Signed-out public catalog**

- Sticky public header with logo, Home, Sign in, and direct WhatsApp profile-check CTA.
- Main headline is centered, `30px` on smaller screens and `48px` on desktop.
- The package showcase renders cards from the service catalog. Cards display title, price label, payment summary, description, features, details dialog, and a WhatsApp request action.
- Individual services show title, fee, description, and WhatsApp inquiry action.
- Free checklist request block contains WhatsApp and email options.
- Third-party cost panel lists fees outside service charges.
- Study budget, tuition reality, CGPA eligibility, Winter 2027 timeline, FAQs, and footer follow.
- Package, service, and profile-check actions must not create a sign-in wall for a public visitor.

**Signed-in route**

- `ServicesEntry` selects `ServicesNew` when a student is signed in.
- Admins are redirected to `/admin`; editors are redirected to `/editor`.
- Authenticated student workspace behavior is documented below.

### Contact: `/contact`

- Responsive two-column desktop layout, one column on mobile.
- Left column contains title, short intro, counselling hours, response-time promise, WhatsApp CTA, email, and social links.
- Right column holds the profile-check contact form.
- Contact form uses the same 12 profile questions and requires WhatsApp number; email is optional.
- Main heading is `30px` to `36px`; body and labels use the shared semantic text styles.
- Footer links to terms, privacy, refund policy, and About.

### Profile check: `/profile-check`

- Public, left-aligned form in a centered `max-w-3xl` column.
- Back-to-home link, orange section label, `36px` heading, short free/no-payment/24-hour description, and no-guarantee statement.
- Form displays WhatsApp number and optional email, then the 12 ordered questions.
- Submission records a `contact_submissions` entry and reveals the next step, including a direct WhatsApp action and optional account path.
- Fixed mobile WhatsApp action remains visible at bottom-right.

### Blog listing: `/blog`

- Public sticky header with brand, desktop navigation, sign-in, and WhatsApp profile-check CTA.
- Main content is left aligned in a `max-w-5xl` column, with page padding of roughly `32px` to `40px`.
- Page heading is `30px` on mobile and `36px` from small breakpoint upward.
- Category filter chips update the `category` query parameter.
- Published posts are sorted newest-first and shown as responsive one/two-column cards with category, read time, image (when available), title, excerpt, date, and Read more.
- Shows loading, visible error, and empty-category states.
- Basic card pages currently use a different visual system than the new landing page.

### Blog article: `/blog/:slug`

- Public article layout with shared blog header/navigation.
- Loads a published article by slug, displays category, title, author, published/updated dates, reading time, optional image, Markdown body, and related help/CTA content.
- The article body is the primary reading column; supplementary content and support cards are placed alongside on larger screens.
- "Get Started Free" entry actions were redirected to the direct WhatsApp profile-check flow.

### Help center: `/help`

- Public support page with back-to-home control and cards for help topics/actions.
- Card titles pair icons with short descriptions; link buttons lead to the relevant support route or contact option.
- Current implementation uses the standard Shadcn card/button styles rather than the landing page's custom `.pg-*` styles.

### Public reviews: `/reviews/all`

- Public page with back link to `/#stories`, a `30px` to `36px` title, introductory text, and the shared `ReviewList`.
- Review cards depend on approved review data. The home testimonial area hides itself if none are available.
- Do not invent a university, course, intake, or student result. Add these details only from verified data and permission.

### Languages and partner details: `/languages`, `/languages/:service`

- Public page with sticky header, logo, Home, and sign-in controls.
- Centered headline is `30px` to `48px`, with muted intro text.
- Service keys: `ielts`, `german`, and `blocked-account`.
- IELTS and German detail views use the language catalog; blocked-account view describes partner guidance and service details.
- Back navigation uses browser history when available, otherwise returns to the language landing route.
- Public partner page CTAs should lead to WhatsApp when asking about a course or service.

### Resources: `/resources`

- Current route is protected even though the page itself is resource browsing and should be public for the planned checklists.
- Inside the page, `Layout` provides the authenticated shell. Resource categories are IELTS, German, and Additional.
- Category selector cards are centered and icon-led. Resource cards use title, type badge, short description, tags, and View/Download/Visit actions.
- Three-column maximum resource grid, two columns at tablet widths, one column on narrow mobile.
- Data is read from the Supabase `resources` table.
- **Redesign requirement:** Separate public basic resources from student-only materials. Permit basic checklist/cost-sheet downloads after WhatsApp or email, without full account creation.

### Public tools

#### Grade and credit converter: `/converter`

- Public-facing converter page with grade and credit calculation tools, navigation, theme control, and authenticated dashboard links when signed in.
- Public header includes sign-in and direct WhatsApp profile-check action.
- Main tool page title is compact (approximately `18px` in the current layout); this is smaller than the public landing headline and should be normalized during redesign.
- Grade calculator and ECTS calculator have independent fields and reset actions.

#### Academic CV generator: `/europass-cv`

- Large, interactive multi-section form and preview tool.
- Sections cover personal information, education, work history, languages, publications, certifications, custom sections, and recommendations.
- Includes import, rich text editing, reordering, validation, photo/signature handling, live preview, and PDF/export actions.
- Tool remains public for basic use; account links should remain limited to sign-in/account functionality, while generic public profile-check CTAs open WhatsApp.
- Keep this editor workflow functional and do not redesign it as a static marketing page.

#### Protected grade and ECTS tool: `/tools/grade-converter`

- Protected route for the separate grade-converter tool.
- Wrapped in `ProtectedRoute`; content should follow the signed-in app shell and keep student data private.

### Legal pages

All legal pages are public, left aligned, and use readable long-form columns. They should remain separate lazy-loaded pages and public routes.

#### Privacy: `/privacy`

- `max-w-3xl`, page padding around `24px`, top/bottom around `48px`.
- Main heading is `30px`; section headings are `24px`, with around `40px` vertical spacing.
- Covers data collection, use, service providers, analytics, choices, security, international transfers, changes, and contact.
- Keep legal language specific. Do not compress away material terms.

#### Terms: `/terms`

- `max-w-3xl`, page padding `24px`, long-form single column.
- Main heading is `30px`; numbered section headings are `24px`.
- Covers eligibility, services, delivery, fees, onboarding, milestones, refunds, user content, outcomes, disclaimers, liability, governing law, and contact.
- Keep terms and fee milestone specificity intact.

#### Refund: `/refund-policy`

- `max-w-3xl`, page padding around `20px` to `24px`, German stripe at the top.
- Main heading is `30px`; section headings `20px`.
- Covers cancellation process, pre-onboarding, 50% post-onboarding rule, pay-after admission and visa, individual services, third-party fees, and operator non-delivery.
- Preserve the full policy. The public service and pricing cards should display a summary and link to this page.

## 6. Authentication routes

### Sign-in and sign-up: `/auth`

- Centered sign-in card with maximum width around `420px`.
- Page background is light gray. Top navigation is sticky and includes brand mark and Home.
- Mode title is `26px`; explanatory text is `14px`; labels `12.5px`; inputs are `44px` high with `15px` type.
- Segmented control switches Sign in and Create account. Forgot mode provides reset request.
- Supports email/password, Google sign-in, error/success feedback, and email verification.
- Once signed in, route goes to admin, editor, or student dashboard according to profile role.
- Keep this route fully functional. Public acquisition CTAs should not force a visitor here before a WhatsApp inquiry.

### OAuth callback: `/auth/callback`

- Handles authentication provider redirect, session processing, and route continuation/error state.
- Keep this route minimal and functional. It is not a public marketing page.

### Password reset: `/reset-password`

- Handles invalid reset links, successful reset state, and new-password submission.
- Uses centered card/form layout with full-width action buttons and status feedback.

## 7. Signed-in student pages

All pages below use the shared authenticated `Layout`, unless otherwise noted. Desktop navigation and mobile bottom navigation are role-aware. The mobile student bar shows Profile, Services, Applications, Documents, and More; badges communicate outstanding items and reset after visiting the related route or receiving updates.

### Student dashboard: `/dashboard`

- Personalized greeting uses first name and a `26px` bold heading.
- Summary line reports profile completion.
- Responsive stat card grid shows Profile, Documents, Applications, Services, and pending payment status.
- Quick actions link to profile, documents, applications, services, grade converter, and resources.
- Journey card summarizes next steps; other dashboard sections contain deadlines, events, contracts, payments, and review prompt state.
- Data loads with a centered spinner and uses query-backed Supabase data.

### Profile: `/profile`

- Profile Settings page; `18px` heading in a compact app layout.
- Form uses sections/cards for personal data and academic, language, work, and related profile details.
- Supports avatar upload, section editing, save/cancel actions, and profile completeness data.
- Preserve user-entered information and autosave/save semantics during visual redesign.

### Applications: `/applications`

- University applications list and management page, compact `18px` heading.
- Supports adding/editing applications, expandable rows, status tracking, and Excel import/export.
- Data belongs to the signed-in student and uses realtime synchronization.
- Application fields include university, programme, dates, fees, requirements, portal links, notes, status, and optionally visible credentials.

### Documents: `/documents` and legacy `/aps`

- Main title "My Documents", `18px`.
- Displays required APS document checklist, upload state and statuses, progress, refresh, extra document upload, and notes.
- Realtime updates refresh the document query.
- `/aps` redirects here.
- Sensitive uploaded documents and credentials must remain private.

### Student services workspace: signed-in `/services`

- `ServicesNew` has tabs for browse, FAQ, requests, and delivered work.
- Browse includes package/service catalog, search/filter, pricing, details dialogs, and selection.
- Request dialog captures package/add-ons, preferred timeline, and request notes. It persists to Supabase, sends email notifications, and refreshes the student's request list.
- Requests show status and delivered file links. Realtime changes refresh the request data.
- Do not replace this private workflow with the public WhatsApp flow. The public visitor catalog and signed-in service management are separate experiences.

### Student payments and contracts: `/payments`

- Page title "Payments & Contracts", `18px`.
- Shows payment/contract state and action affordances for student obligations.
- Keep signed contract, payment receipt, and invoice information private to the account.

### Notifications: `/notifications`

- Compact `16px` heading.
- Lists user-specific notifications with read/unread state and navigation to relevant records.
- Notifications are account-specific.

### German course library: `/german-course/library`

- Route `/german-course` redirects to public `/languages`.
- Library route is protected and excludes admin users.
- Has access-request, pending, purchase/access, and library states, and a video/course listing with playback controls.
- Course access and payment state must remain private.

### Student review submission: `/reviews`

- Protected student page for creating/managing the student's review submission.
- Current heading is compact (`16px`); review form is opened from a small control.
- Separate from `/reviews/all`, the public approved-review feed.

### Other student-accessible tools

- `/resources`: currently protected resource browser; see public-resource issue above.
- `/converter`: public tool with signed-in extras.
- `/europass-cv`: public tool with account-aware functionality.
- `/notifications`, `/profile`, and route-linked help maintain student-only state.

## 8. Editor pages

Editors have their own role-aware navigation. `/admin/german-course` permits admins and editors; referral details can be opened by either role.

### Editor dashboard: `/editor`

- Current page component is `src/pages/editor/EditorDashboard.tsx`.
- Role-specific workspace for assigned student/referral work and editor operations. A similarly named admin component also exists at `/admin/editor-dashboard` only if explicitly routed in the future; do not confuse the two.
- Current editor route navigation includes Dashboard, Resources, CV, Grade Converter, German course library, and course management access where allowed.

### Editor student profile: `/editor/students/:studentId`

- Student-specific editor work view, with compact header and profile context.
- Must enforce editor role and preserve student assignment/data access rules.

### Referral details: `/editor/referrals/:id`

- Referral record and activity/task workspace.
- Supports editing fields such as contact/WhatsApp, source, and lead information; adds activity logs and follow-up tasks.
- Route allows admin or editor.
- Keep phone/WhatsApp information private to authorized staff.

### German course management: `/admin/german-course`

- Route is shared with admin and editor roles.
- Manages German course lessons/video content and course access settings.
- Current interface is compact, including course and access sections.

## 9. Admin pages

All listed admin pages require the admin role unless noted. They use the shared `Layout`, admin navigation, and responsive admin mobile bottom bar. The mobile bar has primary Dashboard, Students, Requests, Payments, and More. More contains operational pages, tools, resources, blog, and courses. Request/review counters can show badges.

Admin UIs are data-dense by design. Several headings are only `14px` to `16px`; requests and payments use larger responsive headings. The redesign should standardize page title hierarchy while retaining table density, bulk actions, filters, and status visibility.

| Route | Page | Primary job and key behavior |
|---|---|---|
| `/admin` | Admin Dashboard | Operations overview and activity metrics. |
| `/admin/requests` | Request Management | Search/filter service requests, review queue, respond and update request state. |
| `/admin/requests/:studentId` | Student Requests | Request records for a selected student. |
| `/admin/students` | Student Management | Student list/search/status and management actions. |
| `/admin/students/:studentId` | Student Profile | Full student record, applications, documents, payments, notes, and actions. |
| `/admin/applications` | Redirect | Legacy route redirects to `/admin`. |
| `/admin/shortlists` | Student Shortlists | Create and manage university/programme shortlists. |
| `/admin/payments` | Payments | Payment oversight and student payment records. |
| `/admin/payments/:studentId` | Student Payments | Payment details for a selected student. |
| `/admin/student-profile` | Student Profile workspace | Admin student profile view/management route. |
| `/admin/exports` | Data Export Center | Export application/student or operational data. |
| `/admin/universities` | Universities | University catalogue, add/edit, and import preview. |
| `/admin/reviews` | Reviews Moderation | Approve or manage submitted student reviews. |
| `/admin/resources` | Resources | Upload and manage resource materials. |
| `/admin/blog` | Blog Management | Create/edit/publish blog posts and scheduling/status fields. |
| `/admin/german-course` | German Course | Admin/editor course content and access management. |
| `/admin/contracts` | Contracts | Create, preview, send, and manage student service agreements. |
| `/admin/contract-history` | Contract History | Search and review historic/draft contracts; edit draft contract. |
| `/admin/editors` | Manage Editors | Add editors, assign students, and manage editor access. |
| `/admin/editors/:editorId` | Editor Profile | View/manage an editor's profile and related activity. |
| `/admin/email-logs` | Email Logs component | Email delivery/operations log component exists; route should only be treated as reachable if registered in the current router. |
| `/admin/applications` | Legacy redirect | Explicitly redirects to dashboard, not an applications management page. |
| `/admin/payments` via `/admin/PaymentStudents` | Payment student list | Separate routed component for browsing payment students. |

**Route inventory caution:** File existence does not guarantee a direct URL. The current `App.tsx` route table is authoritative. `pages/admin/EditorDashboard.tsx`, `pages/admin/Students.tsx`, `pages/admin/Applications.tsx`, and `pages/admin/EmailLogs.tsx` exist in the source tree, but are not all explicitly registered as direct routes in the current route table. Keep the route map accurate when redesign implementation begins.

## 10. Redirects and utility routes

| URL | Behavior |
|---|---|
| `/academic-cv-generator` | Redirects to `/europass-cv` |
| `/grade-converter` | Redirects to `/converter` |
| `/german-course` | Redirects to `/languages` |
| `/aps` | Redirects to `/documents` |
| `/admin/applications` | Redirects to `/admin` |
| Unknown route | Shows `NotFound` |

## 11. Shared components and cross-page behavior

| Component | Responsibility |
|---|---|
| `PgLogo` / `PgLogoMark` | Supplied circle logo, Public Germany name, verification tick, and left-aligned handle. |
| `FlowerThemeToggle` | Accessible light/dark toggle; hover/focus tooltip explains state; flower spins slowly. |
| `WhatsAppButton` | Shared direct WhatsApp link and prefill; optional fixed mobile placement and optional service-specific message. |
| `SocialLinks` | Icon + name for Instagram, Telegram, and YouTube. |
| `Layout` | Authenticated shell, role-based desktop navigation, notifications, counts, theme, and mobile navigation. |
| `StudentMobileBottomNav` | Student mobile primary routes and realtime status badges. |
| `AdminMobileBottomNav` | Admin mobile primary routes, More sheet, and pending request/review badges. |
| `PackagesShowcase` | Data-backed packages, package details dialog, price/features, and request callback. |
| `ContactForm` / `ProfileCheckForm` | Profile inquiry capture using WhatsApp number and the standard ordered question set. |
| `LandingFAQ` / home FAQ | Public support and questions; keep claims accurate and plain-language. |
| `ServicePackageDetails` | Full selected package terms and service details, used in dialogs and private services. |

## 12. Proposed page design checklist for the redesign

Apply these rules per page rather than replacing every component indiscriminately:

1. **Header:** same circular logo, exact name, blue supplied verification image, and `@publicgermany` left-aligned below the name. Flower at the public header's top-right.
2. **Public conversion:** primary profile-check and request-service actions go to the requested WhatsApp number with context-aware text. Do not route a public lead to sign-in as the first step.
3. **Content:** preserve page-specific information and existing legal specificity. Simplify wording only without changing meaning.
4. **Type scale:** use one consistent hierarchy: display headline, page heading, section heading, card heading, body, labels, fine print. Avoid current per-page arbitrary sizes where practical.
5. **Alignment:** center landing hero and section introductions; left-align article text, forms, dashboard content, table labels, help text, and legal text. Center only intentional CTA or empty states.
6. **Cards:** light gray surfaces and generous radius for major public cards; smaller radius for dense admin table/filter panels. Do not force 44px corners on every compact admin widget.
7. **Mobile:** no horizontal overflow; maintain visible primary CTA; fixed WhatsApp control must not cover form fields, buttons, or bottom navigation; use safe-area spacing.
8. **Behavior:** retain auth gates, role rules, downloads, uploads, realtime data, autosave, payment, contract, and admin actions unless the task specifically changes them.
9. **Trust:** show only substantiated stats, properly attributed reviews, and redacted proof with consent. Never add guaranteed outcomes, fake urgency, invented reviews, or unverified claims.
10. **Accessibility:** visible keyboard focus, accessible labels for icon-only controls, reduced motion support, sufficient contrast, and useful loading/error/empty states.
11. **SEO:** each public page has a unique title and description. Keep legal pages public and lazy-loaded.
12. **Copy:** plain language, warm first-person tone where appropriate, no hype. Avoid the em dash character in public-facing copy.

## 13. Known redesign and verification issues

- `/resources` is still protected despite the public resource-download requirement.
- The app mixes the newer `.pg-*` design with older Shadcn, gradient, and glass styling.
- Light mode is orange, but dark-mode public accent remains red. Define whether dark mode should stay brand-orange or deliberately shift.
- Several routes still use old logo artwork rather than the supplied public logo component. Normalize public headers during redesign.
- Some admin source files are not directly mounted in the router. Verify whether they are obsolete, nested in another component, or need a route before documenting them as accessible.
- Student and admin mobile bars are fixed overlays; verify page bottom padding to prevent overlap.
- Public package pages and authenticated package requests are intentionally different. Keep the public WhatsApp route separate from the authenticated Supabase service-request workflow.
- Reviews currently do not guarantee university/course/intake attribution. Populate those fields only with verified data.
- The public total cost and third-party figures have a reference date. Re-check the amounts before publishing updates.
- The public custom domain and branded email are separate business decisions. Do not change contact addresses without approval.

## 14. Source map

- Route and role rules: `src/App.tsx`
- Global palette, typography, controls: `src/index.css`, `tailwind.config.ts`
- Public home page: `src/pages/Index.tsx`
- Public services and pricing: `src/pages/PublicServices.tsx`, `src/components/PackagesShowcase.tsx`, `src/lib/servicePricing.ts`
- Lead capture and WhatsApp: `src/pages/ProfileCheck.tsx`, `src/components/ProfileCheckForm.tsx`, `src/components/ContactForm.tsx`, `src/components/WhatsAppButton.tsx`, `src/lib/publicLinks.ts`
- Brand and socials: `src/components/PgLogo.tsx`, `src/components/FlowerThemeToggle.tsx`, `src/components/SocialLinks.tsx`
- Authenticated chrome/navigation: `src/components/Layout.tsx`, `src/components/StudentMobileBottomNav.tsx`, `src/components/AdminMobileBottomNav.tsx`, `src/components/MobileNavigation.tsx`
- Student pages: `src/pages/Dashboard.tsx`, `src/pages/Profile.tsx`, `src/pages/Applications.tsx`, `src/pages/Documents.tsx`, `src/pages/ServicesNew.tsx`, `src/pages/StudentPayments.tsx`, `src/pages/Notifications.tsx`, `src/pages/Reviews.tsx`, `src/pages/GermanCourse.tsx`
- Admin/editor pages: `src/pages/admin/`, `src/pages/editor/`

