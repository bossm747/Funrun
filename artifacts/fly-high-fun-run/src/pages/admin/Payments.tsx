import { useState } from "react";
import { useListPayments, useVerifyPayment, useRejectPayment } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Check, X, ExternalLink } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Payments() {
  const [status, setStatus] = useState<string>("pending");
  
  const { data: payments, isLoading } = useListPayments({
    status: status !== "all" ? status : undefined
  });

  const queryClient = useQueryClient();
  const verify = useVerifyPayment();
  const reject = useRejectPayment();
  const { toast } = useToast();

  const handleVerify = (id: number) => {
    verify.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Payment verified" });
        queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      }
    });
  };

  const handleReject = (id: number) => {
    reject.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Payment rejected" });
        queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-serif text-foreground">Payments</h1>
          <p className="text-muted-foreground">Verify manual payments and receipts.</p>
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-[180px] bg-card">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Payments</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Verified</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card border border-white/10 rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead>Date</TableHead>
              <TableHead>Participant</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Receipt</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Loading payments...</TableCell>
              </TableRow>
            ) : payments?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No payments found</TableCell>
              </TableRow>
            ) : (
              payments?.map((p) => (
                <TableRow key={p.id} className="border-white/10">
                  <TableCell className="text-sm">
                    {new Date(p.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="font-medium">
                    {p.participantName}
                  </TableCell>
                  <TableCell className="font-mono font-bold">
                    ₱{p.amount.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{p.method}</Badge>
                  </TableCell>
                  <TableCell>
                    {p.receiptUrl ? (
                      <a href={p.receiptUrl} target="_blank" rel="noreferrer" className="text-primary flex items-center gap-1 hover:underline text-sm">
                        View <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-xs text-muted-foreground">None</span>
                    )}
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
                  <TableCell className="text-right space-x-2">
                    {p.status === 'pending' && (
                      <>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-green-500 hover:bg-green-500/10 hover:text-green-500" onClick={() => handleVerify(p.id)}>
                          <Check className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-red-500 hover:bg-red-500/10 hover:text-red-500" onClick={() => handleReject(p.id)}>
                          <X className="w-4 h-4" />
                        </Button>
                      </>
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
