import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AppLayout } from "./components/layout/AppLayout";
import { InstallBanner } from "./components/pwa/InstallBanner";
import { OfflineBadge } from "./components/ui/OfflineBadge";

import DailyFeed from "./pages/DailyFeed";
import StoryDetail from "./pages/StoryDetail";
import Journal from "./pages/Journal";
import Topics from "./pages/Topics";
import Saved from "./pages/Saved";
import Week from "./pages/Week";
import WeekLetter from "./pages/WeekLetter";
import Profile from "./pages/Profile";
import Onboarding from "./pages/Onboarding";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import CommunityDetail from "./pages/CommunityDetail";
import ReadingPlans from "./pages/ReadingPlans";
import PlanDetail from "./pages/PlanDetail";
import Community from "./pages/Community";
import NewPick from "./pages/NewPick";
import BibleExplorer from "./pages/BibleExplorer";
import Billing from "./pages/Billing";
import BillingSuccess from "./pages/BillingSuccess";
import BillingCancel from "./pages/BillingCancel";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import FAQ from "./pages/FAQ";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import TopicsPublic from "./pages/TopicsPublic";
import TopicDetail from "./pages/TopicDetail";
import StoriesPublic from "./pages/StoriesPublic";


function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#FAFAFA] text-zinc-400 dark:bg-zinc-950">
        Loading…
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
}

function OnboardingGate() {
  const { hasOnboarded, hydrating } = useApp();
  if (hydrating) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#FAFAFA] text-zinc-400 dark:bg-zinc-950">
        Loading…
      </div>
    );
  }
  if (!hasOnboarded) return <Navigate to="/onboarding" replace />;
  return <AppLayout />;
}

function HomeLayout() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#FAFAFA] text-zinc-400 dark:bg-zinc-950">
        Loading…
      </div>
    );
  }

  return isAuthenticated ? <AppLayout /> : <Outlet />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            {/* ─── Public routes ─────────────────────────────────── */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/topics" element={<TopicsPublic />} />
            <Route path="/topics/:slug" element={<TopicDetail />} />
            <Route path="/stories" element={<StoriesPublic />} />
            <Route path="/stories/:id" element={<StoryDetail />} />

            {/* Public homepage — DailyFeed renders the public verse + signup
                CTA for logged-out visitors, and the full feed for logged-in
                users. Sits outside RequireAuth so crawlers and logged-out
                visitors can see the daily verse. */}
            <Route element={<HomeLayout />}>
              <Route index element={<DailyFeed />} />
            </Route>

            {/* ─── Onboarding — auth required, no app shell ──────── */}
            <Route
              path="/onboarding"
              element={
                <RequireAuth>
                  <Onboarding />
                </RequireAuth>
              }
            />

            {/* ─── App — auth + onboarded, inside AppLayout ──────── */}
            <Route
              element={
                <RequireAuth>
                  <OnboardingGate />
                </RequireAuth>
              }
            >
              <Route path="/week" element={<Week />} />
              <Route path="/week/letter" element={<WeekLetter />} />
              <Route path="/journal" element={<Journal />} />
              <Route path="/topics" element={<Topics />} />
              <Route path="/bible" element={<BibleExplorer />} />
              <Route path="/stories/:id" element={<StoryDetail />} />
              <Route path="/saved" element={<Saved />} />
              <Route path="/community/:id" element={<CommunityDetail />} />
              <Route path="/community" element={<Community />} />
              <Route path="/community/new" element={<NewPick />} />
              <Route path="/plans" element={<ReadingPlans />} />
              <Route path="/plans/:id" element={<PlanDetail />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/billing/success" element={<BillingSuccess />} />
              <Route path="/billing/cancel" element={<BillingCancel />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
          <InstallBanner />
          <OfflineBadge />
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  );
}