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


function Loading() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#FAFAFA] text-zinc-400 dark:bg-zinc-950">
      Loading…
    </div>
  );
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loading />;

  if (!isAuthenticated) {
    const from = location.pathname + location.search;
    return <Navigate to="/login" replace state={{ from }} />;
  }
  return <>{children}</>;
}

function OnboardingGate() {
  const { hasOnboarded, hydrating } = useApp();
  if (hydrating) return <Loading />;
  if (!hasOnboarded) return <Navigate to="/onboarding" replace />;
  return <AppLayout />;
}

/**
 * Public reading pages — rendered inside the full app shell (nav + sidebar +
 * right rail) for EVERYONE: logged-out guests get the same reading experience,
 * with write actions (save, mark read, start plan, AI study) prompting login
 * via `useRequireAuth`. Logged-in users who haven't onboarded are still
 * routed through onboarding.
 */
function OptionalAuthLayout() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { hasOnboarded, hydrating } = useApp();

  if (authLoading) return <Loading />;

  if (isAuthenticated) {
    if (hydrating) return <Loading />;
    if (!hasOnboarded) return <Navigate to="/onboarding" replace />;
  }

  return <AppLayout />;
}

function TopicsPage() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Topics /> : <TopicsPublic />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            {/* ─── Public routes (no auth, no app shell) ─────────── */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/topics/:slug" element={<TopicDetail />} />
            <Route path="/stories" element={<StoriesPublic />} />

            {/* ─── Public reading pages — full app shell ────────── */}
            <Route element={<OptionalAuthLayout />}>
              <Route path="/stories/:id" element={<StoryDetail />} />
            </Route>

            <Route element={<OptionalAuthLayout />}>
              <Route index element={<DailyFeed />} />
              <Route path="/topics" element={<TopicsPage />} />
              <Route path="/bible" element={<BibleExplorer />} />
              <Route path="/plans" element={<ReadingPlans />} />
              <Route path="/plans/:id" element={<PlanDetail />} />
              <Route path="/community" element={<Community />} />
              <Route path="/community/:id" element={<CommunityDetail />} />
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

            {/* ─── Auth-gated: the user's own data ───────────────── */}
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
              <Route path="/saved" element={<Saved />} />
              <Route path="/community/new" element={<NewPick />} />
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