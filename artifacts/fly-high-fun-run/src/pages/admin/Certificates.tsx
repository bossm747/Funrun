import { useState } from "react";
import { useListCertificates, useListParticipants, useGenerateCertificate } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Award, Search, Download, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Certificates() {
  const [search, setSearch] = useState("");
  
  const { data: participants, isLoading: isLoadingParticipants } = useListParticipants({ status: "approved" });
  const { data: certificates, isLoading: isLoadingCerts } = useListCertificates();
  
  const generateMutation = useGenerateCertificate();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleGenerate = (participantId: number) => {
    generateMutation.mutate(
      { participantId },
      {
        onSuccess: () => {
          toast({ title: "Certificate generated successfully" });
          queryClient.invalidateQueries({ queryKey: ["/api/certificates"] });
        },
        onError: () => {
          toast({ title: "Failed to generate certificate", variant: "destructive" });
        }
      }
    );
  };

  // Filter only checked-in participants, and apply search
  const eligibleParticipants = participants?.filter(p => 
    p.checkedIn && 
    (p.fullName.toLowerCase().includes(search.toLowerCase()) || 
     (p.bibNumber && p.bibNumber.toLowerCase().includes(search.toLowerCase())))
  ) || [];

  const certMap = new Map(certificates?.map(c => [c.participantId, c]));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-serif text-foreground">Certificates</h1>
        <p className="text-muted-foreground">Generate and manage finisher certificates for checked-in participants.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left Col: Generation */}
        <Card className="bg-card flex flex-col h-[600px]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" /> Generate Certificates
            </CardTitle>
            <div className="relative mt-2">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search checked-in participants..." 
                className="pl-9 bg-background"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-0">
            <Table>
              <TableHeader className="sticky top-0 bg-card border-b z-10">
                <TableRow>
                  <TableHead className="pl-6">Participant</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right pr-6">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingParticipants ? (
                  <TableRow><TableCell colSpan={3} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                ) : eligibleParticipants.length === 0 ? (
                  <TableRow><TableCell colSpan={3} className="text-center py-8 text-muted-foreground">No checked-in participants found</TableCell></TableRow>
                ) : (
                  eligibleParticipants.map(p => {
                    const hasCert = certMap.has(p.id);
                    return (
                      <TableRow key={p.id}>
                        <TableCell className="pl-6">
                          <div className="font-medium">{p.fullName}</div>
                          <div className="text-xs text-muted-foreground">Bib: {p.bibNumber || '-'}</div>
                        </TableCell>
                        <TableCell><Badge variant="outline">{p.category}</Badge></TableCell>
                        <TableCell className="text-right pr-6">
                          {hasCert ? (
                            <span className="inline-flex items-center text-sm text-green-500 font-medium">
                              <CheckCircle2 className="w-4 h-4 mr-1" /> Generated
                            </span>
                          ) : (
                            <Button size="sm" onClick={() => handleGenerate(p.id)} disabled={generateMutation.isPending}>
                              Generate
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Right Col: Generated List */}
        <Card className="bg-card flex flex-col h-[600px]">
          <CardHeader>
            <CardTitle>Generated Certificates</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-0">
            <Table>
              <TableHeader className="sticky top-0 bg-card border-b z-10">
                <TableRow>
                  <TableHead className="pl-6">Participant</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right pr-6">Link</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingCerts ? (
                  <TableRow><TableCell colSpan={3} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                ) : !certificates || certificates.length === 0 ? (
                  <TableRow><TableCell colSpan={3} className="text-center py-8 text-muted-foreground">No certificates generated yet</TableCell></TableRow>
                ) : (
                  certificates.map(c => (
                    <TableRow key={c.id}>
                      <TableCell className="pl-6 font-medium">{c.participant?.fullName}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Button size="sm" variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10" asChild>
                          <a href={c.certificateUrl} target="_blank" rel="noreferrer">
                            <Download className="w-4 h-4 mr-2" /> Download
                          </a>
                        </Button>
                      </TableCell>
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
