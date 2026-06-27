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
import AdminParticipantDetail from "@/pages/admin/ParticipantDetail";
import AdminPayments from "@/pages/admin/Payments";
import AdminCheckin from "@/pages/admin/Checkin";
import AdminRaffle from "@/pages/admin/Raffle";
import AdminAnnouncements from "@/pages/admin/Announcements";
import AdminSponsors from "@/pages/admin/Sponsors";
import AdminMerchandise from "@/pages/admin/Merchandise";
import AdminCertificates from "@/pages/admin/Certificates";
import AdminReports from "@/pages/admin/Reports";
import { AdminLayout } from "@/components/layout/AdminLayout";

import { StaffLayout } from "@/components/layout/StaffLayout";
import StaffDashboard from "@/pages/staff/Dashboard";
import StaffCheckin from "@/pages/staff/Checkin";
import StaffIncidents from "@/pages/staff/Incidents";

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
        <Route path="/admin/participants/:id" component={AdminParticipantDetail} />
        <Route path="/admin/participants" component={AdminParticipants} />
        <Route path="/admin/payments" component={AdminPayments} />
        <Route path="/admin/checkin" component={AdminCheckin} />
        <Route path="/admin/raffle" component={AdminRaffle} />
        <Route path="/admin/announcements" component={AdminAnnouncements} />
        <Route path="/admin/sponsors" component={AdminSponsors} />
        <Route path="/admin/merchandise" component={AdminMerchandise} />
        <Route path="/admin/certificates" component={AdminCertificates} />
        <Route path="/admin/reports" component={AdminReports} />
        <Route component={NotFound} />
      </Switch>
    </AdminLayout>
  );
}

function StaffRoutes() {
  return (
    <StaffLayout>
      <Switch>
        <Route path="/staff" component={StaffDashboard} />
        <Route path="/staff/checkin" component={StaffCheckin} />
        <Route path="/staff/incidents" component={StaffIncidents} />
        <Route component={NotFound} />
      </Switch>
    </StaffLayout>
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
      <Route path="/staff/*" component={StaffRoutes} />
      <Route path="/staff" component={StaffRoutes} />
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
