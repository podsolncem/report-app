import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BundleProvider } from "@/contexts/BundleContext";
import ConsultationHeader from "@/components/ConsultationHeader";
import StatusFooter from "@/components/StatusFooter";
import Home from "@/pages/Home";
import Consultation from "@/pages/Consultation";
import ModifyReportConsultation from "@/pages/ModifyReportConsultation";
import CreateNewReportConsultation from "@/pages/CreateNewReportConsultation";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/consultation" component={Consultation} />
      <Route path="/consultation/modify" component={ModifyReportConsultation} />
      <Route path="/consultation/create" component={CreateNewReportConsultation} />
      <Route component={NotFound} />
    </Switch>
  );
}

function DevIndicator() {
  if (import.meta.env.PROD) return null;
  return (
    <div className="bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs text-center py-1 border-b border-gray-200 dark:border-gray-700">
      Development Mode
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BundleProvider>
        <TooltipProvider>
          <DevIndicator />
          <ConsultationHeader />
          <Router />
          <StatusFooter />
          <Toaster />
        </TooltipProvider>
      </BundleProvider>
    </QueryClientProvider>
  );
}

export default App;
