import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import RouteScroll from "@/components/RouteScroll";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import { MarketingSettingsProvider } from "@/context/MarketingSettingsContext";
import Index from "./pages/Index.tsx";
import Products from "./pages/Products.tsx";
import Features from "./pages/Features.tsx";
import Pricing from "./pages/Pricing.tsx";
import About from "./pages/About.tsx";
import Contact from "./pages/Contact.tsx";
import Blog from "./pages/Blog.tsx";
import BlogPost from "./pages/BlogPost.tsx";
import Auth from "./pages/Auth.tsx";
import AdminOverview from "./pages/AdminOverview.tsx";
import AdminBlog from "./pages/AdminBlog.tsx";
import AdminSettings from "./pages/AdminSettings.tsx";
import AdminUsers from "./pages/AdminUsers.tsx";
import AdminRequests from "./pages/AdminRequests.tsx";
import AdminEmails from "./pages/AdminEmails.tsx";
import AdminAnalytics from "./pages/AdminAnalytics.tsx";
import AdminAnnouncements from "./pages/AdminAnnouncements.tsx";
import AdminNotifications from "./pages/AdminNotifications.tsx";
import AdminFaqs from "./pages/AdminFaqs.tsx";
import AdminPricing from "./pages/AdminPricing.tsx";
import Privacy from "./pages/Privacy.tsx";
import Terms from "./pages/Terms.tsx";
import Developers from "./pages/Developers.tsx";
import NotFound from "./pages/NotFound.tsx";
import UserDashboard from "./pages/UserDashboard.tsx";
import UserNotifications from "./pages/UserNotifications.tsx";
import UserAnnouncements from "./pages/UserAnnouncements.tsx";
import UserDevelopers from "./pages/UserDevelopers.tsx";
import UserLicenses from "./pages/UserLicenses.tsx";
import UserProfile from "./pages/UserProfile.tsx";
import UserSupport from "./pages/UserSupport.tsx";

const App = () => (
  <HelmetProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <MarketingSettingsProvider>
        <BrowserRouter>
          <RouteScroll />
          <AnalyticsTracker />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/products" element={<Products />} />
            <Route path="/features" element={<Features />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/admin" element={<AdminOverview />} />
            <Route path="/admin/overview" element={<AdminOverview />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/requests" element={<AdminRequests />} />
            <Route path="/admin/pricing" element={<AdminPricing />} />
            <Route path="/admin/announcements" element={<AdminAnnouncements />} />
            <Route path="/admin/notifications" element={<AdminNotifications />} />
            <Route path="/admin/faqs" element={<AdminFaqs />} />
            <Route path="/admin/emails" element={<AdminEmails />} />
            <Route path="/admin/analytics" element={<AdminAnalytics />} />
            <Route path="/admin/blog" element={<AdminBlog />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
            <Route path="/dashboard" element={<UserDashboard />} />
            <Route path="/dashboard/notifications" element={<UserNotifications />} />
            <Route path="/dashboard/announcements" element={<UserAnnouncements />} />
            <Route path="/dashboard/developers" element={<UserDevelopers />} />
            <Route path="/dashboard/licenses" element={<UserLicenses />} />
            <Route path="/dashboard/profile" element={<UserProfile />} />
            <Route path="/dashboard/support" element={<UserSupport />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/developers" element={<Developers />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </MarketingSettingsProvider>
    </TooltipProvider>
  </HelmetProvider>
);

export default App;
