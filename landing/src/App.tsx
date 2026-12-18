import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LangProvider } from "./contexts/LangContext";
import { FunnelDeclinedProvider } from "./contexts/FunnelDeclinedContext";
import Home from "./pages/Home";
import Privacy from "./pages/Privacy";
import SituationReview from "./pages/SituationReview";
import CookieConsentBanner from "./components/CookieConsentBanner";

// Client-side navigation keeps the old page's scroll offset, so a link clicked
// far down the homepage used to open the next page at its very bottom (for
// /situation-review: straight at the payment form). wouter dispatches a
// "pushState" event on window for every link navigation; back/forward
// (popstate) and the CS/EN switch (replaceState) keep their position.
function useScrollToTopOnNavigate() {
  useEffect(() => {
    const onPush = () => {
      if (window.location.hash) return;
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("pushState", onPush);
    return () => window.removeEventListener("pushState", onPush);
  }, []);
}

function Router() {
  useScrollToTopOnNavigate();
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/privacy"} component={Privacy} />
      {/* One route for both language paths so switching CS/EN keeps the page
          mounted (no remount, no duplicate view event). */}
      <Route path={"/situation-review/:variant?"} component={SituationReview} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <LangProvider>
        <ThemeProvider
          defaultTheme="dark"
          // switchable
        >
          <FunnelDeclinedProvider>
            <TooltipProvider>
              <Toaster />
              <Router />
              <CookieConsentBanner />
            </TooltipProvider>
          </FunnelDeclinedProvider>
        </ThemeProvider>
      </LangProvider>
    </ErrorBoundary>
  );
}

export default App;
