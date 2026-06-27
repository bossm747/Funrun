import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Home from "@/pages/Home";
import Register from "@/pages/Register";
import ParticipantDashboard from "@/pages/ParticipantDashboard";
import AdminDashboard from "@/pages/admin/Dashboard";
import AdminParticipants from "@/pages/admin/Participants";
import AdminPayments from "@/pages/admin/Payments";
import AdminCheckin from "@/pages/admin/Checkin";
import AdminRaffle from "@/pages/admin/Raffle";
import AdminAnnouncements from "@/pages/admin/Announcements";
import AdminSponsors from "@/pages/admin/Sponsors";
import { AdminLayout } from "@/components/layout/AdminLayout";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function AdminRoutes() {
  return (
    <AdminLayout>
      <Switch>
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/participants" component={AdminParticipants} />
        <Route path="/admin/payments" component={AdminPayments} />
        <Route path="/admin/checkin" component={AdminCheckin} />
        <Route path="/admin/raffle" component={AdminRaffle} />
        <Route path="/admin/announcements" component={AdminAnnouncements} />
        <Route path="/admin/sponsors" component={AdminSponsors} />
        <Route component={NotFound} />
      </Switch>
    </AdminLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/register" component={Register} />
      <Route path="/participant/:id" component={ParticipantDashboard} />
      <Route path="/admin/*" component={AdminRoutes} />
      <Route path="/admin" component={AdminRoutes} />
      <Route component={NotFound} />
    </Switch>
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
