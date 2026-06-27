import { useState, useEffect } from "react";
import { useListParticipants, useCreateCheckin, useListCheckins } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, CheckCircle, AlertTriangle, ScanLine, UserX, Clock } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function StaffCheckin() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [scanState, setScanState] = useState<"idle" | "success" | "already_checked_in" | "not_found">("idle");
  const [scannedParticipant, setScannedParticipant] = useState<any>(null);

  const queryClient = useQueryClient();
  const checkinMutation = useCreateCheckin();

  const { data: searchResults } = useListParticipants(
    { search: debouncedQuery },
    { query: { enabled: debouncedQuery.length > 2 } }
  );

  const { data: recentCheckins } = useListCheckins({ limit: 10 });

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleCheckin = (participant: any) => {
    if (participant.checkedIn) {
      setScannedParticipant(participant);
      setScanState("already_checked_in");
      return;
    }

    checkinMutation.mutate(
      { data: { participantId: participant.id } },
      {
        onSuccess: (res) => {
          setScannedParticipant({ ...participant, checkinTime: new Date().toISOString() });
          setScanState("success");
          queryClient.invalidateQueries({ queryKey: ["/api/checkins"] });
          queryClient.invalidateQueries({ queryKey: ["/api/participants"] });
          queryClient.invalidateQueries({ queryKey: ["/api/staff/overview"] });
        },
        onError: () => {
          setScanState("not_found");
        }
      }
    );
  };

  const resetScanner = () => {
    setScanState("idle");
    setScannedParticipant(null);
    setQuery("");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-foreground">QR CHECK-IN STATION</h1>
        <p className="text-muted-foreground mt-2">Scan participant QR or search manually</p>
      </div>

      {scanState === "idle" && (
        <>
          <div className="relative w-full aspect-[4/3] max-h-80 bg-black rounded-2xl border border-white/10 overflow-hidden flex flex-col items-center justify-center">
            {/* Simulated scanner UI */}
            <div className="relative w-48 h-48 md:w-64 md:h-64 border-2 border-white/20">
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary"></div>
              
              <div className="absolute top-0 left-0 right-0 h-1 bg-primary/80 animate-scan"></div>
            </div>
            <p className="mt-6 text-sm font-mono text-muted-foreground uppercase tracking-widest">AWAITING SCAN...</p>
          </div>

          <div className="bg-card rounded-xl p-4 md:p-6 border border-white/10">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Search className="w-5 h-5 text-primary" />
              Manual Check-in
            </h3>
            <Input 
              placeholder="Enter name, bib, or mobile..." 
              className="h-14 text-lg"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />

            {debouncedQuery.length > 2 && (
              <div className="mt-4 space-y-2">
                {searchResults?.length === 0 ? (
                  <div className="text-center p-4 text-muted-foreground">No participants found</div>
                ) : (
                  searchResults?.map(p => (
                    <div 
                      key={p.id} 
                      className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-colors ${
                        p.checkedIn ? 'bg-white/5 border-white/5 opacity-70' : 'bg-primary/5 border-primary/20 hover:bg-primary/10'
                      }`}
                      onClick={() => handleCheckin(p)}
                    >
                      <div>
                        <div className="font-bold text-lg">{p.fullName}</div>
                        <div className="text-sm text-muted-foreground">Bib: {p.bibNumber || 'None'} • {p.category}</div>
                      </div>
                      {p.checkedIn ? (
                        <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-500">Checked In</Badge>
                      ) : (
                        <Badge variant="default">Select</Badge>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </>
      )}

      {scanState === "success" && scannedParticipant && (
        <div className="bg-green-500/10 border-2 border-green-500 rounded-2xl p-8 text-center animate-in zoom-in-95 duration-300">
          <CheckCircle className="w-24 h-24 text-green-500 mx-auto mb-6" />
          <h2 className="text-3xl font-black text-green-500 tracking-tight mb-2">CHECK IN CONFIRMED</h2>
          <div className="text-5xl font-bold text-foreground my-6">{scannedParticipant.fullName}</div>
          <div className="flex justify-center gap-4 mb-8">
            <Badge className="text-lg py-1 px-4 bg-white/10 text-foreground">{scannedParticipant.category}</Badge>
            {scannedParticipant.bibNumber && (
              <Badge className="text-lg py-1 px-4 bg-primary text-primary-foreground">BIB {scannedParticipant.bibNumber}</Badge>
            )}
          </div>
          <Button size="lg" className="w-full h-16 text-lg" onClick={resetScanner}>
            NEXT RUNNER
          </Button>
        </div>
      )}

      {scanState === "already_checked_in" && scannedParticipant && (
        <div className="bg-yellow-500/10 border-2 border-yellow-500 rounded-2xl p-8 text-center animate-in zoom-in-95 duration-300">
          <AlertTriangle className="w-20 h-20 text-yellow-500 mx-auto mb-6" />
          <h2 className="text-2xl font-black text-yellow-500 tracking-tight mb-2">ALREADY CHECKED IN</h2>
          <div className="text-3xl font-bold text-foreground my-4">{scannedParticipant.fullName}</div>
          <p className="text-muted-foreground mb-8">This participant has already been checked in.</p>
          <Button size="lg" variant="outline" className="w-full h-16 text-lg border-yellow-500/50 hover:bg-yellow-500/10" onClick={resetScanner}>
            BACK TO SCANNER
          </Button>
        </div>
      )}

      {scanState === "not_found" && (
        <div className="bg-red-500/10 border-2 border-red-500 rounded-2xl p-8 text-center animate-in zoom-in-95 duration-300">
          <UserX className="w-20 h-20 text-red-500 mx-auto mb-6" />
          <h2 className="text-2xl font-black text-red-500 tracking-tight mb-4">PARTICIPANT NOT FOUND</h2>
          <p className="text-muted-foreground mb-8">Invalid QR code or unapproved registration. Try manual search.</p>
          <Button size="lg" variant="outline" className="w-full h-16 text-lg border-red-500/50 hover:bg-red-500/10" onClick={resetScanner}>
            TRY AGAIN
          </Button>
        </div>
      )}

      {scanState === "idle" && (
        <div className="mt-8">
          <h4 className="text-sm font-bold text-muted-foreground mb-4 uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4" /> Last 10 Check-ins
          </h4>
          <div className="space-y-2">
            {recentCheckins?.map(c => (
              <div key={c.id} className="flex justify-between items-center bg-card p-3 rounded-lg border border-white/5 text-sm">
                <div>
                  <span className="font-bold">{c.participantName}</span>
                  <span className="text-muted-foreground ml-2">{c.category}</span>
                </div>
                <div className="text-primary font-mono">{c.bibNumber || '-'}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
