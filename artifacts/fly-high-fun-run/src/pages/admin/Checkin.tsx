import { useState } from "react";
import { useListCheckins, useCreateCheckin } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { ScanLine, Search, CheckCircle2, UserCheck } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Checkin() {
  const [bibSearch, setBibSearch] = useState("");
  const [qrCode, setQrCode] = useState("");
  const [successData, setSuccessData] = useState<any>(null);

  const { data: checkins, isLoading } = useListCheckins();
  const createCheckin = useCreateCheckin();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleManualCheckin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bibSearch) return;

    createCheckin.mutate({ data: { bibNumber: bibSearch } }, {
      onSuccess: (result) => {
        if (result.success) {
          setSuccessData(result.participant);
          setBibSearch("");
          queryClient.invalidateQueries({ queryKey: ["/api/checkins"] });
          queryClient.invalidateQueries({ queryKey: ["/api/stats/overview"] });
          toast({ title: "Checked in successfully" });
        } else {
          toast({ title: "Check-in failed", description: result.message, variant: "destructive" });
        }
      },
      onError: (err) => {
        toast({ title: "Error", description: "Could not check in participant.", variant: "destructive" });
      }
    });
  };

  const handleScanCheckin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrCode) return;

    createCheckin.mutate({ data: { qrCode } }, {
      onSuccess: (result) => {
        if (result.success) {
          setSuccessData(result.participant);
          setQrCode("");
          queryClient.invalidateQueries({ queryKey: ["/api/checkins"] });
          queryClient.invalidateQueries({ queryKey: ["/api/stats/overview"] });
          toast({ title: "Checked in successfully" });
        } else {
          toast({ title: "Check-in failed", description: result.message, variant: "destructive" });
        }
      },
      onError: (err) => {
        toast({ title: "Error", description: "Could not check in participant.", variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-serif text-foreground">Race Check-in</h1>
        <p className="text-muted-foreground">Scan QR codes or enter bib numbers to check in runners.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-card border-white/10">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2">
              <ScanLine className="w-5 h-5 text-primary" /> Scanner
            </CardTitle>
          </CardHeader>
          <CardContent>
            {successData ? (
              <div className="flex flex-col items-center justify-center p-8 bg-green-500/10 border border-green-500/20 rounded-xl mb-6 text-center">
                <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
                <h2 className="text-2xl font-bold text-green-500 mb-1">Checked In</h2>
                <p className="text-lg font-medium">{successData.fullName}</p>
                <div className="text-muted-foreground flex gap-4 mt-2 font-mono text-sm">
                  <span>Bib: {successData.bibNumber || 'N/A'}</span>
                  <span>{successData.category}</span>
                </div>
                <Button className="mt-6" variant="outline" onClick={() => setSuccessData(null)}>Scan Next</Button>
              </div>
            ) : (
              <>
                <div className="aspect-video bg-black rounded-xl border-2 border-dashed border-white/20 mb-6 flex flex-col items-center justify-center relative overflow-hidden group">
                  <ScanLine className="w-12 h-12 text-white/20 group-hover:text-primary transition-colors" />
                  <p className="text-sm text-white/50 mt-2">Camera scanner placeholder</p>
                  <div className="absolute inset-0 border-[3px] border-primary/50 m-8 rounded-lg pointer-events-none" />
                </div>
                
                <form onSubmit={handleScanCheckin} className="flex gap-2 mb-8">
                  <Input 
                    placeholder="Simulate QR scan code..." 
                    value={qrCode}
                    onChange={e => setQrCode(e.target.value)}
                    autoFocus
                  />
                  <Button type="submit" disabled={!qrCode || createCheckin.isPending}>Scan</Button>
                </form>
              </>
            )}

            <div className="relative">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10" /></div>
              <div className="relative flex justify-center"><span className="bg-card px-2 text-xs text-muted-foreground">OR MANUAL ENTRY</span></div>
            </div>

            <form onSubmit={handleManualCheckin} className="flex gap-2 mt-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Enter Bib Number or Name..." 
                  className="pl-9"
                  value={bibSearch}
                  onChange={e => setBibSearch(e.target.value)}
                />
              </div>
              <Button type="submit" variant="secondary" disabled={!bibSearch || createCheckin.isPending}>Check In</Button>
            </form>
          </CardContent>
        </Card>

        <Card className="bg-card border-white/10">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-primary" /> Recent Check-ins
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead>Time</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Bib</TableHead>
                  <TableHead>Cat</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-4">Loading...</TableCell></TableRow>
                ) : checkins?.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-4 text-muted-foreground">No check-ins yet.</TableCell></TableRow>
                ) : (
                  checkins?.slice(0, 10).map((c) => (
                    <TableRow key={c.id} className="border-white/5">
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(c.checkedInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </TableCell>
                      <TableCell className="font-medium">{c.participantName}</TableCell>
                      <TableCell className="font-mono text-primary font-bold">{c.bibNumber || '-'}</TableCell>
                      <TableCell>{c.category}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
