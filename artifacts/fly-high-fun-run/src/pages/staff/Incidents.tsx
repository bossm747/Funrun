import { useState } from "react";
import { useListIncidents, useCreateIncident, useListParticipants } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Plus, Search } from "lucide-react";

const INCIDENT_TYPES = [
  { id: "Medical", label: "Medical", color: "bg-red-500" },
  { id: "LostBib", label: "Lost Bib", color: "bg-orange-500" },
  { id: "WrongShirt", label: "Wrong Shirt", color: "bg-yellow-500" },
  { id: "DuplicateCheckin", label: "Duplicate", color: "bg-purple-500" },
  { id: "Other", label: "Other", color: "bg-gray-500" },
];

export default function StaffIncidents() {
  const [type, setType] = useState("Other");
  const [description, setDescription] = useState("");
  const [participantQuery, setParticipantQuery] = useState("");
  const [participantId, setParticipantId] = useState<number | null>(null);
  const [participantName, setParticipantName] = useState("");
  const [isLogging, setIsLogging] = useState(false);

  const { data: incidents, isLoading } = useListIncidents();
  const { data: searchResults } = useListParticipants(
    { search: participantQuery },
    { query: { enabled: participantQuery.length > 2 } }
  );

  const createIncident = useCreateIncident();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      toast({ title: "Description required", variant: "destructive" });
      return;
    }

    createIncident.mutate({
      data: { type, description, participantId }
    }, {
      onSuccess: () => {
        toast({ title: "Incident logged successfully" });
        setType("Other");
        setDescription("");
        setParticipantId(null);
        setParticipantQuery("");
        setParticipantName("");
        setIsLogging(false);
        queryClient.invalidateQueries({ queryKey: ["/api/incidents"] });
      }
    });
  };

  const getBadgeColor = (t: string) => {
    return INCIDENT_TYPES.find(i => i.id === t)?.color || "bg-gray-500";
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Incident Log</h1>
          <p className="text-muted-foreground">Record and track race day issues.</p>
        </div>
        <Button onClick={() => setIsLogging(!isLogging)} className={isLogging ? "bg-secondary text-secondary-foreground" : "bg-primary"}>
          {isLogging ? "Cancel" : <><Plus className="w-4 h-4 mr-2" /> Log Incident</>}
        </Button>
      </div>

      {isLogging && (
        <Card className="border-primary/50 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-primary" /> New Incident Report
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLog} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Quick Categories</label>
                <div className="flex flex-wrap gap-2">
                  {INCIDENT_TYPES.map(t => (
                    <Button 
                      key={t.id} 
                      type="button" 
                      variant={type === t.id ? "default" : "outline"}
                      onClick={() => setType(t.id)}
                      className={type === t.id ? t.color : ""}
                    >
                      {t.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 relative">
                <label className="text-sm font-medium">Related Participant (Optional)</label>
                {participantId ? (
                  <div className="flex items-center justify-between bg-card p-3 rounded-md border">
                    <span className="font-medium">{participantName}</span>
                    <Button type="button" variant="ghost" size="sm" onClick={() => { setParticipantId(null); setParticipantName(""); }}>Clear</Button>
                  </div>
                ) : (
                  <>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input 
                        placeholder="Search name or bib to attach..." 
                        className="pl-9"
                        value={participantQuery}
                        onChange={e => setParticipantQuery(e.target.value)}
                      />
                    </div>
                    {participantQuery.length > 2 && searchResults && searchResults.length > 0 && (
                      <div className="absolute z-10 w-full bg-card border rounded-md shadow-lg mt-1 max-h-60 overflow-y-auto">
                        {searchResults.map(p => (
                          <div 
                            key={p.id} 
                            className="p-3 hover:bg-white/5 cursor-pointer border-b last:border-0"
                            onClick={() => {
                              setParticipantId(p.id);
                              setParticipantName(p.fullName);
                              setParticipantQuery("");
                            }}
                          >
                            <div className="font-medium">{p.fullName}</div>
                            <div className="text-xs text-muted-foreground">Bib: {p.bibNumber || 'None'} • {p.category}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea 
                  placeholder="Describe the issue in detail..." 
                  className="min-h-[100px]"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" size="lg" className="w-full md:w-auto" disabled={createIncident.isPending}>
                {createIncident.isPending ? "Logging..." : "Submit Incident Report"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[120px]">Time</TableHead>
              <TableHead className="w-[150px]">Type</TableHead>
              <TableHead className="w-[200px]">Participant</TableHead>
              <TableHead>Description</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Loading incidents...</TableCell></TableRow>
            ) : incidents?.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No incidents recorded</TableCell></TableRow>
            ) : (
              incidents?.map(inc => (
                <TableRow key={inc.id}>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(inc.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </TableCell>
                  <TableCell>
                    <Badge className={`${getBadgeColor(inc.type)} text-white border-none`}>
                      {inc.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium text-sm">
                    {inc.participant ? inc.participant.fullName : <span className="text-muted-foreground italic">None attached</span>}
                  </TableCell>
                  <TableCell className="text-sm">{inc.description}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
