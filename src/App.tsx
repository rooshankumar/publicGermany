import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Analytics } from "@vercel/analytics/react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth, AuthProvider } from "@/hooks/useAuth";
import React, { Suspense, lazy, useEffect } from "react";
import AppShellFallback from "./components/AppShellFallback";
import { supabase } from "@/integrations/supabase/client";
import { getLeadAttribution } from "@/lib/leadCapture";
const Index = lazy(() => import("./pages/Index"));
const About = lazy(() => import("./pages/About"));
const Auth = lazy(() => import("./pages/Auth"));
const AuthCallback = lazy(() => import("./components/AuthCallback"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Converter = lazy(() => import("./pages/Converter"));
const Applications = lazy(() => import("./pages/Applications"));
const GradeConverter = lazy(() => import("./pages/tools/grade-converter"));
const Services = lazy(() => import("./pages/ServicesEntry"));
const Resources = lazy(() => import("./pages/Resources"));
const Contact = lazy(() => import("./pages/Contact"));
const Help = lazy(() => import("./pages/Help"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const Profile = lazy(() => import("./pages/Profile"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const Requests = lazy(() => import("./pages/admin/Requests"));
const RequestStudents = lazy(() => import("./pages/admin/RequestStudents"));
const StudentRequests = lazy(() => import("./pages/admin/StudentRequests"));
const Students = lazy(() => import("./pages/admin/Students"));
const StudentsList = lazy(() => import("./pages/admin/StudentsList"));
const AdminShortlists = lazy(() => import("./pages/admin/Shortlists"));
const Payments = lazy(() => import("./pages/admin/Payments"));
const PaymentStudents = lazy(() => import("./pages/admin/PaymentStudents"));
const StudentPayments = lazy(() => import("./pages/admin/StudentPayments"));
const StudentProfile = lazy(() => import("./pages/admin/StudentProfile"));
const Exports = lazy(() => import("./pages/admin/Exports"));
const Universities = lazy(() => import("./pages/admin/Universities"));
const AdminReviews = lazy(() => import("./pages/admin/Reviews"));
const AdminResources = lazy(() => import("./pages/admin/Resources"));
const AdminContracts = lazy(() => import("./pages/admin/Contracts"));
const AdminBlog = lazy(() => import("./pages/admin/Blog"));
const AdminContractHistory = lazy(() => import("./pages/admin/ContractHistory"));
const GermanCourseAdmin = lazy(() => import("./pages/admin/GermanCourse"));
const AdminEditors = lazy(() => import("./pages/admin/Editors"));
const GermanCourse = lazy(() => import("./pages/GermanCourse"));
const Languages = lazy(() => import("./pages/Languages"));
const StudentPaymentsPage = lazy(() => import("./pages/StudentPayments"));
const ProtectedRoute = lazy(() => import("./components/ProtectedRoute"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Documents = lazy(() => import("./pages/Documents"));
const Reviews = lazy(() => import("./pages/Reviews"));
const ReviewsFeed = lazy(() => import("./pages/ReviewsFeed"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const RefundPolicy = lazy(() => import("./pages/RefundPolicy"));
const AcademicCVGenerator = lazy(() => import("./pages/AcademicCVGenerator"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Notifications = lazy(() => import("./pages/Notifications"));
const EditorDashboard = lazy(() => import("./pages/editor/EditorDashboard"));
const EditorStudentProfile = lazy(() => import("./pages/editor/EditorStudentProfile"));
const ReferralDetails = lazy(() => import("./pages/editor/ReferralDetails"));
const AdminEditorProfile = lazy(() => import("./pages/admin/EditorProfile"));
const ProfileCheck = lazy(() => import("./pages/ProfileCheck"));
const AdminLeads = lazy(() => import("./pages/admin/Leads"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 10, // 10 minutes
      refetchOnWindowFocus: false,
      retry: 1,
    },
    mutations: {
      retry: 1,
    },
  },
});

const AppRoutes = () => {
  const { user, loading, profile } = useAuth();

  useEffect(() => {
    const handleWhatsAppClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest('a[href*="wa.me"]') : null;
      if (!(target instanceof HTMLAnchorElement)) return;
      const attribution = getLeadAttribution();
      const dedupeKey = `whatsapp-click:${attribution.lead_source}:${attribution.utm_campaign || 'default'}`;
      const lastClick = Number(localStorage.getItem(dedupeKey) || '0');
      if (Date.now() - lastClick < 30 * 60 * 1000) return;
      localStorage.setItem(dedupeKey, Date.now().toString());
      void (supabase as any).from('contact_submissions').insert([{
        name: 'WhatsApp lead',
        email: 'whatsapp-click@publicgermany.local',
        subject: 'WhatsApp click',
        inquiry_type: 'whatsapp_click',
        message: `WhatsApp chat opened from ${window.location.pathname}`,
        status: 'New',
        lead_source: attribution.lead_source,
        utm_source: attribution.utm_source,
        utm_medium: attribution.utm_medium,
        utm_campaign: attribution.utm_campaign,
        referral_name: attribution.referral_name,
        next_followup_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      }]);
    };
    document.addEventListener('click', handleWhatsAppClick);
    return () => document.removeEventListener('click', handleWhatsAppClick);
  }, []);

      // Preload most-used routes after auth state is known to avoid cold-start delays
  useEffect(() => {
    if (loading) return;
    
    const preloadPublic = () => {
      import('./pages/Index');
      import('./pages/Contact');
      import('./pages/Help');
    };

    const preloadStudent = () => {
      import('./pages/Dashboard');
      import('./pages/Applications');
      import('./pages/ServicesNew');
      import('./pages/Documents');
      import('./pages/Profile');
    };

    const preloadAdmin = () => {
      import('./pages/admin/AdminDashboard');
      import('./pages/admin/StudentsList');
      import('./pages/admin/StudentProfile');
      import('./pages/admin/RequestStudents');
    };

    // Skip on slow / data-saver connections
    const conn = (navigator as any).connection;
    if (conn?.saveData || /2g/.test(conn?.effectiveType || '')) return;

    const run = () => {
      if (user) {
        if (profile?.role === 'admin') preloadAdmin();
        else if (profile?.role !== 'editor') preloadStudent();
      } else {
        preloadPublic();
      }
    };
    // Wait until the current page has fully settled before fetching others
    const t = window.setTimeout(() => {
      if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 5000 });
      else run();
    }, 3000);
    return () => window.clearTimeout(t);
  }, [loading, user, profile?.role]);

  // Only block on auth for routes that depend on it; public pages render immediately.
  const authDependentPaths = ['/', '/auth'];
  if (loading && authDependentPaths.includes(window.location.pathname)) {
    return <AppShellFallback />;
  }

  return (
    <Suspense fallback={
      // App Shell fallback: show layout chrome immediately, while page content lazily loads
      <AppShellFallback />
    }>
      <Routes>
        <Route path="/auth" element={!user ? <Auth /> : <Navigate to={profile?.role === 'admin' ? '/admin' : profile?.role === 'editor' ? '/editor' : '/dashboard'} replace />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/about" element={<About />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />
        <Route path="/converter" element={<Converter />} />
        <Route path="/europass-cv" element={<AcademicCVGenerator />} />
        <Route path="/academic-cv-generator" element={<Navigate to="/europass-cv" replace />} />
        {/* Redirect old /grade-converter to new /converter */}
        <Route path="/grade-converter" element={<Navigate to="/converter" replace />} />
        <Route path="/tools/grade-converter" element={
          <ProtectedRoute>
            <GradeConverter />
          </ProtectedRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute disallowRole="admin">
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/applications" element={
          <ProtectedRoute disallowRole="admin">
            <Applications />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute disallowRole="admin">
            <Profile />
          </ProtectedRoute>
        } />
        <Route path="/services" element={<Services />} />
        <Route path="/languages" element={<Languages />} />
        <Route path="/languages/:service" element={<Languages />} />
        <Route path="/german-course" element={<Navigate to="/languages" replace />} />
        <Route path="/german-course/library" element={
          <ProtectedRoute disallowRole="admin">
            <GermanCourse />
          </ProtectedRoute>
        } />
        <Route path="/resources" element={<Resources />} />
        {/* Make Contact public so it's accessible from the home page */}
        <Route path="/contact" element={<Contact />} />
        <Route path="/profile-check" element={<ProfileCheck />} />
        {/* Public Blog and Help Center */}
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/help" element={<Help />} />
        <Route path="/admin" element={
          <ProtectedRoute requiredRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin/leads" element={
          <ProtectedRoute requiredRole="admin">
            <AdminLeads />
          </ProtectedRoute>
        } />
        <Route path="/admin/requests" element={
          <ProtectedRoute requiredRole="admin">
            <RequestStudents />
          </ProtectedRoute>
        } />
        <Route path="/admin/requests/:studentId" element={
          <ProtectedRoute requiredRole="admin">
            <StudentRequests />
          </ProtectedRoute>
        } />
        <Route path="/admin/students" element={
          <ProtectedRoute requiredRole="admin">
            <StudentsList />
          </ProtectedRoute>
        } />
        <Route path="/admin/students/:studentId" element={
          <ProtectedRoute requiredRole="admin">
            <StudentProfile />
          </ProtectedRoute>
        } />
        {/* Backward compatibility: redirect old admin applications path */}
        <Route path="/admin/applications" element={<Navigate to="/admin" replace />} />

        <Route path="/admin/shortlists" element={
          <ProtectedRoute requiredRole="admin">
            <AdminShortlists />
          </ProtectedRoute>
        } />
        
        <Route path="/admin/payments" element={
          <ProtectedRoute requiredRole="admin">
            <PaymentStudents />
          </ProtectedRoute>
        } />
        <Route path="/admin/payments/:studentId" element={
          <ProtectedRoute requiredRole="admin">
            <StudentPayments />
          </ProtectedRoute>
        } />
        <Route path="/admin/student-profile" element={
          <ProtectedRoute requiredRole="admin">
            <StudentProfile />
          </ProtectedRoute>
        } />
        <Route path="/admin/exports" element={
          <ProtectedRoute requiredRole="admin">
            <Exports />
          </ProtectedRoute>
        } />
        <Route path="/admin/universities" element={
          <ProtectedRoute requiredRole="admin">
            <Universities />
          </ProtectedRoute>
        } />
        <Route path="/admin/reviews" element={
          <ProtectedRoute requiredRole="admin">
            <AdminReviews />
          </ProtectedRoute>
        } />
        <Route path="/admin/resources" element={
          <ProtectedRoute requiredRole="admin">
            <AdminResources />
          </ProtectedRoute>
        } />
        <Route path="/admin/blog" element={
          <ProtectedRoute requiredRole="admin">
            <AdminBlog />
          </ProtectedRoute>
        } />
        <Route path="/admin/german-course" element={
          <ProtectedRoute allowRoles={['admin', 'editor']}>
            <GermanCourseAdmin />
          </ProtectedRoute>
        } />
        <Route path="/admin/contracts" element={
          <ProtectedRoute requiredRole="admin">
            <AdminContracts />
          </ProtectedRoute>
        } />
        <Route path="/admin/contract-history" element={
          <ProtectedRoute requiredRole="admin">
            <AdminContractHistory />
          </ProtectedRoute>
        } />
        <Route path="/admin/editors" element={
          <ProtectedRoute requiredRole="admin">
            <AdminEditors />
          </ProtectedRoute>
        } />
        {/* Editor routes */}
        <Route path="/editor" element={
          <ProtectedRoute requiredRole="editor">
            <EditorDashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin/editors/:editorId" element={
          <ProtectedRoute requiredRole="admin">
            <AdminEditorProfile />
          </ProtectedRoute>
        } />
        <Route path="/editor/students/:studentId" element={
          <ProtectedRoute requiredRole="editor">
            <EditorStudentProfile />
          </ProtectedRoute>
        } />
        <Route path="/editor/referrals/:id" element={
          <ProtectedRoute allowRoles={['editor', 'admin']}>
            <ReferralDetails />
          </ProtectedRoute>
        } />
        <Route path="/documents" element={
          <ProtectedRoute disallowRole="admin">
            <Documents />
          </ProtectedRoute>
        } />
        <Route path="/payments" element={
          <ProtectedRoute disallowRole="admin">
            <StudentPaymentsPage />
          </ProtectedRoute>
        } />
        <Route path="/notifications" element={
          <ProtectedRoute disallowRole="admin">
            <Notifications />
          </ProtectedRoute>
        } />
        <Route path="/reviews/all" element={<ReviewsFeed />} />
        <Route path="/reviews" element={
          <ProtectedRoute disallowRole="admin">
            <Reviews />
          </ProtectedRoute>
        } />
        {/* Redirect old /aps path to /documents for backward compatibility */}
        <Route path="/aps" element={
          <Navigate to="/documents" replace />
        } />
        <Route path="/" element={
          user ? <Navigate to={profile?.role === 'admin' ? '/admin' : profile?.role === 'editor' ? '/editor' : '/dashboard'} replace /> : <Index />
        } />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
      {import.meta.env.MODE === 'production' ? <Analytics /> : null}
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
