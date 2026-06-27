import { useGetStaffOverview, useListCheckins, useListIncidents } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, ScanLine, Clock, AlertCircle } from "lucide-react";

export default function StaffDashboard() {
  const { data: overview, isLoading } = useGetStaffOverview();
  const { data: checkins } = useListCheckins({ limit: 5 });
  const { data: incidents } = useListIncidents({ limit: 3 });

  if (isLoading || !overview) {
    return <div className="p-8 text-center text-muted-foreground">Loading dashboard...</div>;
  }

  const checkedInPercent = overview.totalParticipants > 0 
    ? (overview.totalCheckedIn / overview.totalParticipants) * 100 
    : 0;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Good Morning, Staff Team</h1>
        <p className="text-muted-foreground text-lg">Race Day is Here. Let's make it a great one.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-400" /> Total Runners
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{overview.totalParticipants}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <ScanLine className="w-4 h-4 text-green-400" /> Checked In
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-400">{overview.totalCheckedIn}</div>
            <Progress value={checkedInPercent} className="h-1.5 mt-2 bg-green-950" indicatorColor="bg-green-500" />
          </CardContent>
        </Card>
        
        <Card className="bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="w-4 h-4 text-yellow-400" /> Pending Check-in
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-400">{overview.pendingCheckins}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400" /> Pending Payments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-400">{overview.pendingPayments}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Category Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {overview.categoryBreakdown.map(cat => {
                const percent = cat.total > 0 ? (cat.checkedIn / cat.total) * 100 : 0;
                return (
                  <div key={cat.category} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-bold">{cat.category}</span>
                      <span className="text-muted-foreground">{cat.checkedIn} / {cat.total}</span>
                    </div>
                    <Progress value={percent} className="h-2" />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-8">
          <Card className="bg-card">
            <CardHeader>
              <CardTitle>Recent Check-ins</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableBody>
                  {checkins?.slice(0, 5).map(c => (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium">{c.participantName}</TableCell>
                      <TableCell><Badge variant="outline">{c.category}</Badge></TableCell>
                      <TableCell className="text-right font-mono text-primary">{c.bibNumber || '-'}</TableCell>
                    </TableRow>
                  ))}
                  {(!checkins || checkins.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center text-muted-foreground">No check-ins yet</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          
          <Card className="bg-card">
            <CardHeader>
              <CardTitle>Recent Incidents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {incidents?.map(inc => (
                  <div key={inc.id} className="flex gap-3 text-sm p-3 bg-white/5 rounded-lg">
                    <Badge variant="secondary" className="h-fit">{inc.type}</Badge>
                    <span className="text-muted-foreground">{inc.description}</span>
                  </div>
                ))}
                {(!incidents || incidents.length === 0) && (
                  <div className="text-center text-muted-foreground py-4">No incidents reported</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
