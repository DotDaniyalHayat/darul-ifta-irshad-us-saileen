/** Blue Minbar Heritage: full bilingual public routes for the Darul Ifta website. */
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { APIProvider } from "@vis.gl/react-google-maps";
import { LoaderCircle } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";

const AskFatwa = lazy(() => import("./pages/AskFatwa"));
const Contact = lazy(() => import("./pages/Contact"));
const AdminHub = lazy(() => import("./pages/AdminHub"));
const DailyPostDetail = lazy(() => import("./pages/DailyPostDetail"));
const DailyPosts = lazy(() => import("./pages/DailyPosts"));
const DailyPostsAdmin = lazy(() => import("./pages/DailyPostsAdmin"));
const Fatawa = lazy(() => import("./pages/Fatawa"));
const FatwaDetail = lazy(() => import("./pages/FatwaDetail"));
const Methodology = lazy(() => import("./pages/Methodology"));
const ScholarAdmin = lazy(() => import("./pages/ScholarAdmin"));
const ScholarProfile = lazy(() => import("./pages/ScholarProfile"));
const Scholars = lazy(() => import("./pages/Scholars"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));

function GmpQuotaBanner() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const handler = () => setQuotaExceeded(true);
    window.addEventListener("gmp-quota-exceeded", handler);
    return () => window.removeEventListener("gmp-quota-exceeded", handler);
  }, []);

  if (!quotaExceeded) return null;

  return (
    <div
      role="status"
      className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm"
    >
      Google Maps demo quota exceeded. To continue with higher usage limits, configure your own API key via the{" "}
      <a
        href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold underline hover:text-amber-700"
      >
        maps developer site
      </a>
      .
    </div>
  );
}

function RouteLoadingFallback() {
  return (
    <main className="flex min-h-[42vh] items-center justify-center bg-[#F4F8FC] px-5 text-center dark:bg-[#081B33]" role="status" aria-live="polite">
      <div>
        <LoaderCircle className="mx-auto h-7 w-7 animate-spin text-[#123B66] dark:text-[#60A5FA]" aria-hidden="true" />
        <p className="mt-3 font-urdu text-xl text-[#172B45] dark:text-white">صفحہ لوڈ ہو رہا ہے</p>
        <p className="mt-1 font-sans text-sm text-[#4A6282] dark:text-[#B9D5F2]">Loading the page…</p>
      </div>
    </main>
  );
}

function Router() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Switch>
        <Route path={"/"} component={Home} />
        <Route path={"/fatawa"} component={Fatawa} />
        <Route path={"/fatawa/:slug"} component={FatwaDetail} />
        <Route path={"/daily-posts"} component={DailyPosts} />
        <Route path={"/daily-posts/:slug"} component={DailyPostDetail} />
        <Route path={"/admin"} component={AdminHub} />
        <Route path={"/admin/daily-posts"} component={DailyPostsAdmin} />
        <Route path={"/scholars"} component={Scholars} />
        <Route path={"/scholars/admin"} component={ScholarAdmin} />
        <Route path={"/scholars/:slug"} component={ScholarProfile} />
        <Route path={"/admin/scholars"} component={ScholarAdmin} />
        <Route path={"/ask-fatwa"} component={AskFatwa} />
        <Route path={"/methodology"} component={Methodology} />
        <Route path={"/contact"} component={Contact} />
        <Route path={"/privacy"} component={Privacy} />
        <Route path={"/terms"} component={Terms} />
        <Route path={"/404"} component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable={true}>
        <APIProvider
          apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ""}
          libraries={["marker", "places"]}
          language="en"
          region="PK"
        >
          <TooltipProvider>
            <GmpQuotaBanner />
            <Toaster />
            <Router />
          </TooltipProvider>
        </APIProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
