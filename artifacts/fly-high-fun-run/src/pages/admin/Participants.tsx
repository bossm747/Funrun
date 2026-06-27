import { useState } from "react";
import { useListParticipants, useApproveParticipant, useRejectParticipant, useAssignBib } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Search, Download, Check, X, Tag } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Participants() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  
  const { data: participants, isLoading } = useListParticipants({
    search: search || undefined,
    category: category !== "all" ? category : undefined,
    status: status !== "all" ? status : undefined
  });

  const queryClient = useQueryClient();
  const approve = useApproveParticipant();
  const reject = useRejectParticipant();
  const assignBib = useAssignBib();
  const { toast } = useToast();

  const handleApprove = (id: number) => {
    approve.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Participant approved" });
        queryClient.invalidateQueries({ queryKey: ["/api/participants"] });
      }
    });
  };

  const handleReject = (id: number) => {
    reject.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Participant rejected" });
        queryClient.invalidateQueries({ queryKey: ["/api/participants"] });
      }
    });
  };

  const exportCSV = () => {
    if (!participants) return;
    const headers = ["ID", "Name", "Email", "Category", "Shirt", "Status", "Payment", "Bib"];
    const rows = participants.map(p => [
      p.id, p.fullName, p.email, p.category, p.shirtSize, p.status, p.paymentStatus, p.bibNumber || ""
    ]);
    const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `participants-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-serif text-foreground">Participants</h1>
          <p className="text-muted-foreground">Manage all registrations and bib assignments.</p>
        </div>
        <Button onClick={exportCSV} variant="outline" className="bg-card">
          <Download className="w-4 h-4 mr-2" /> Export CSV
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 bg-card p-4 rounded-xl border border-white/10">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search name, email, or reg #..." 
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="3KM">3KM</SelectItem>
            <SelectItem value="5KM">5KM</SelectItem>
            <SelectItem value="10KM">10KM</SelectItem>
            <SelectItem value="VIP">VIP</SelectItem>
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card border border-white/10 rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead>Reg #</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Shirt</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Bib</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">Loading participants...</TableCell>
              </TableRow>
            ) : participants?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No participants found</TableCell>
              </TableRow>
            ) : (
              participants?.map((p) => (
                <TableRow key={p.id} className="border-white/10">
                  <TableCell className="font-mono text-xs">{p.registrationNumber || `BHFC-${p.id}`}</TableCell>
                  <TableCell>
                    <div className="font-medium">{p.fullName}</div>
                    <div className="text-xs text-muted-foreground">{p.email}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={p.category === 'VIP' ? 'default' : 'outline'}>{p.category}</Badge>
                  </TableCell>
                  <TableCell>{p.shirtSize}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={
                      p.paymentStatus === 'approved' ? 'bg-green-500/10 text-green-500' :
                      p.paymentStatus === 'rejected' ? 'bg-red-500/10 text-red-500' :
                      'bg-yellow-500/10 text-yellow-500'
                    }>
                      {p.paymentStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={
                      p.status === 'approved' ? 'bg-green-500/10 text-green-500' :
                      p.status === 'rejected' ? 'bg-red-500/10 text-red-500' :
                      'bg-yellow-500/10 text-yellow-500'
                    }>
                      {p.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {p.bibNumber ? (
                      <span className="font-mono font-bold text-primary">{p.bibNumber}</span>
                    ) : (
                      <span className="text-xs text-muted-foreground">Unassigned</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    {p.status === 'pending' && (
                      <>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-green-500 hover:bg-green-500/10 hover:text-green-500" onClick={() => handleApprove(p.id)}>
                          <Check className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-red-500 hover:bg-red-500/10 hover:text-red-500" onClick={() => handleReject(p.id)}>
                          <X className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                    {p.status === 'approved' && !p.bibNumber && (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="outline" className="h-8">
                            <Tag className="w-4 h-4 mr-2" /> Assign Bib
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Assign Bib Number</DialogTitle>
                          </DialogHeader>
                          <div className="py-4">
                            <form onSubmit={(e) => {
                              e.preventDefault();
                              const fd = new FormData(e.currentTarget);
                              assignBib.mutate({ 
                                id: p.id, 
                                data: { bibNumber: fd.get("bibNumber") as string } 
                              }, {
                                onSuccess: () => {
                                  toast({ title: "Bib assigned" });
                                  queryClient.invalidateQueries({ queryKey: ["/api/participants"] });
                                }
                              });
                            }} className="flex gap-4">
                              <Input name="bibNumber" placeholder="e.g. 1042" required autoFocus />
                              <Button type="submit">Assign</Button>
                            </form>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
