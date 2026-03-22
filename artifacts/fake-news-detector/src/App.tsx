import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

// Pages
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Analyzer from "@/pages/Analyzer";
import FactCheck from "@/pages/FactCheck";
import SourceChecker from "@/pages/SourceChecker";
import Trending from "@/pages/Trending";
import Education from "@/pages/Education";
import Report from "@/pages/Report";
import Admin from "@/pages/Admin";

// Layout
import { Layout } from "@/components/Layout";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/analyzer" component={Analyzer} />
        <Route path="/fact-check" component={FactCheck} />
        <Route path="/source-checker" component={SourceChecker} />
        <Route path="/trending" component={Trending} />
        <Route path="/education" component={Education} />
        <Route path="/report" component={Report} />
        <Route path="/admin" component={Admin} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
