import { useListParticipants, useGetStaffOverview } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Users, DollarSign, ScanLine, Shirt, Hash, Award } from "lucide-react";

export default function Reports() {
  const { data: participants } = useListParticipants();
  const { data: overview } = useGetStaffOverview();

  const exportCSV = (filename: string, headers: string[], rows: any[][]) => {
    const csv = [headers.join(","), ...rows.map(r => r.map(cell => `"${cell || ''}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const exportParticipants = () => {
    if (!participants) return;
    const headers = ["ID", "Registration No", "Full Name", "Email", "Mobile", "Category", "Status", "Bib Number", "Checked In", "Shirt Size", "Emergency Contact", "Emergency No"];
    const rows = participants.map(p => [
      p.id, p.registrationNumber, p.fullName, p.email, p.mobile, p.category, p.status, p.bibNumber, p.checkedIn ? 'Yes' : 'No', p.shirtSize, p.emergencyName, p.emergencyNumber
    ]);
    exportCSV("participants-master", headers, rows);
  };

  const exportCheckins = () => {
    if (!participants) return;
    const checkedIn = participants.filter(p => p.checkedIn);
    const headers = ["Bib Number", "Full Name", "Category", "Check-in Time"];
    const rows = checkedIn.map(p => [
      p.bibNumber, p.fullName, p.category, p.checkinTime ? new Date(p.checkinTime).toLocaleString() : 'N/A'
    ]);
    exportCSV("checkin-log", headers, rows);
  };

  const exportShirtSizes = () => {
    if (!participants) return;
    const approved = participants.filter(p => p.status === 'approved');
    // Group by size
    const sizes = approved.reduce((acc, p) => {
      acc[p.shirtSize] = (acc[p.shirtSize] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const headers = ["Shirt Size", "Quantity Needed"];
    const rows = Object.entries(sizes).map(([size, count]) => [size, count]);
    exportCSV("shirt-requirements", headers, rows);
  };

  const exportBibList = () => {
    if (!participants) return;
    const withBibs = participants.filter(p => p.bibNumber).sort((a, b) => a.bibNumber!.localeCompare(b.bibNumber!));
    const headers = ["Bib Number", "Full Name", "Category", "Status"];
    const rows = withBibs.map(p => [p.bibNumber, p.fullName, p.category, p.status]);
    exportCSV("bib-assignments", headers, rows);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-serif text-foreground">Reports Export</h1>
        <p className="text-muted-foreground">Download CSV data for offline processing and printing.</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="bg-card border-white/10 flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-400" /> Master Roster
            </CardTitle>
            <CardDescription>All registered participants and details</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-between">
            <div className="mb-6 text-2xl font-bold">{participants?.length || 0} <span className="text-sm font-normal text-muted-foreground">total records</span></div>
            <Button onClick={exportParticipants} className="w-full" disabled={!participants}>
              <Download className="w-4 h-4 mr-2" /> Export CSV
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-card border-white/10 flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ScanLine className="w-5 h-5 text-green-400" /> Check-in Log
            </CardTitle>
            <CardDescription>Verified runners on race day</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-between">
            <div className="mb-6 text-2xl font-bold text-green-400">{overview?.totalCheckedIn || 0} <span className="text-sm font-normal text-muted-foreground">checked in</span></div>
            <Button onClick={exportCheckins} className="w-full" disabled={!participants}>
              <Download className="w-4 h-4 mr-2" /> Export CSV
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-card border-white/10 flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shirt className="w-5 h-5 text-purple-400" /> Shirt Sizes
            </CardTitle>
            <CardDescription>Aggregated size requirements for approved runners</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-between">
            <div className="mb-6 text-sm text-muted-foreground">Grouped by XS, S, M, L, XL, XXL</div>
            <Button onClick={exportShirtSizes} className="w-full" disabled={!participants}>
              <Download className="w-4 h-4 mr-2" /> Export CSV
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-card border-white/10 flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Hash className="w-5 h-5 text-yellow-400" /> Bib Assignments
            </CardTitle>
            <CardDescription>Sorted list of assigned bib numbers</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-between">
            <div className="mb-6 text-2xl font-bold">{participants?.filter(p => p.bibNumber).length || 0} <span className="text-sm font-normal text-muted-foreground">assigned</span></div>
            <Button onClick={exportBibList} className="w-full" disabled={!participants}>
              <Download className="w-4 h-4 mr-2" /> Export CSV
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
