import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { 
  useGetParticipant, 
  useApproveParticipant, 
  useRejectParticipant, 
  useTransferCategory, 
  useAssignBib, 
  useDeleteParticipant 
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { ArrowLeft, Check, X, ArrowRightLeft, Tag, Trash2, Copy, ShieldCheck, ShieldAlert } from "lucide-react";

export default function ParticipantDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0");
  const [, setLocation] = useLocation();

  const { data: participant, isLoading } = useGetParticipant(id, {
    query: { enabled: !!id }
  });

  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const approve = useApproveParticipant();
  const reject = useRejectParticipant();
  const transfer = useTransferCategory();
  const assignBib = useAssignBib();
  const deleteParticipant = useDeleteParticipant();

  const [rejectReason, setRejectReason] = useState("");
  const [transferCat, setTransferCat] = useState("");
  const [bibNumber, setBibNumber] = useState("");

  if (isLoading || !participant) {
    return <div className="text-muted-foreground p-8">Loading participant details...</div>;
  }

  const handleApprove = () => {
    approve.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Participant approved" });
        queryClient.invalidateQueries({ queryKey: [`/api/participants/${id}`] });
        queryClient.invalidateQueries({ queryKey: ["/api/participants"] });
      }
    });
  };

  const handleReject = () => {
    reject.mutate({ id, data: { reason: rejectReason } }, {
      onSuccess: () => {
        toast({ title: "Participant rejected" });
        queryClient.invalidateQueries({ queryKey: [`/api/participants/${id}`] });
        queryClient.invalidateQueries({ queryKey: ["/api/participants"] });
      }
    });
  };

  const handleTransfer = () => {
    if (!transferCat) return;
    transfer.mutate({ id, data: { category: transferCat } }, {
      onSuccess: () => {
        toast({ title: "Category transferred" });
        queryClient.invalidateQueries({ queryKey: [`/api/participants/${id}`] });
        queryClient.invalidateQueries({ queryKey: ["/api/participants"] });
      }
    });
  };

  const handleAssignBib = () => {
    if (!bibNumber) return;
    assignBib.mutate({ id, data: { bibNumber } }, {
      onSuccess: () => {
        toast({ title: "Bib assigned" });
        setBibNumber("");
        queryClient.invalidateQueries({ queryKey: [`/api/participants/${id}`] });
        queryClient.invalidateQueries({ queryKey: ["/api/participants"] });
      }
    });
  };

  const handleDelete = () => {
    deleteParticipant.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Participant deleted" });
        queryClient.invalidateQueries({ queryKey: ["/api/participants"] });
        setLocation("/admin/participants");
      }
    });
  };

  const copyQR = () => {
    navigator.clipboard.writeText(participant.qrCode);
    toast({ title: "QR Code copied to clipboard" });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/admin/participants")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold font-serif text-foreground">{participant.fullName}</h1>
          <p className="text-muted-foreground font-mono">{participant.registrationNumber || `BHFC-${participant.id}`}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card className="bg-card border-white/10">
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{participant.email}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Mobile</p>
                <p className="font-medium">{participant.mobile}</p>
              </div>
              <div className="col-span-2">
                <p className="text-sm text-muted-foreground">Address</p>
                <p className="font-medium">{participant.address}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Category</p>
                <p className="font-medium"><Badge>{participant.category}</Badge></p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Shirt Size</p>
                <p className="font-medium">{participant.shirtSize}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-white/10">
            <CardHeader>
              <CardTitle>Emergency Contact</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">{participant.emergencyName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Relationship</p>
                <p className="font-medium">{participant.emergencyRelationship}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Contact Number</p>
                <p className="font-medium">{participant.emergencyNumber}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-white/10">
            <CardHeader>
              <CardTitle>Payment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Method</p>
                  <p className="font-medium capitalize">{participant.paymentMethod}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge variant={
                    participant.paymentStatus === 'approved' ? 'default' :
                    participant.paymentStatus === 'rejected' ? 'destructive' : 'secondary'
                  } className={participant.paymentStatus === 'approved' ? 'bg-green-500' : ''}>
                    {participant.paymentStatus}
                  </Badge>
                </div>
              </div>
              {participant.paymentReceiptUrl && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Receipt URL</p>
                  <a href={participant.paymentReceiptUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline text-sm break-all">
                    {participant.paymentReceiptUrl}
                  </a>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-card border-primary/20">
            <CardHeader>
              <CardTitle>Status & QR</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Registration</span>
                  <Badge variant={participant.status === 'approved' ? 'default' : 'secondary'} className={participant.status === 'approved' ? 'bg-green-500' : ''}>
                    {participant.status}
                  </Badge>
                </div>
                {participant.rejectionReason && (
                  <div className="text-xs text-red-400 bg-red-500/10 p-2 rounded">
                    Reason: {participant.rejectionReason}
                  </div>
                )}
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Check-in</span>
                  {participant.checkedIn ? (
                    <Badge variant="outline" className="text-green-500 border-green-500">Checked In</Badge>
                  ) : (
                    <span className="text-muted-foreground">Pending</span>
                  )}
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Waiver</span>
                  {participant.waiverAccepted ? (
                    <span className="flex items-center text-green-500"><ShieldCheck className="w-4 h-4 mr-1"/> Accepted</span>
                  ) : (
                    <span className="flex items-center text-yellow-500"><ShieldAlert className="w-4 h-4 mr-1"/> Pending</span>
                  )}
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Kit Issued</span>
                  {participant.kitIssued ? (
                    <span className="text-green-500">Yes</span>
                  ) : (
                    <span className="text-muted-foreground">No</span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">QR Code Data</p>
                <div className="flex gap-2">
                  <Input value={participant.qrCode} readOnly className="font-mono text-xs bg-black" />
                  <Button size="icon" variant="outline" onClick={copyQR}><Copy className="w-4 h-4" /></Button>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">Bib Number</p>
                {participant.bibNumber ? (
                  <div className="text-3xl font-black font-mono text-primary bg-primary/10 py-2 px-4 rounded border border-primary/20 text-center">
                    {participant.bibNumber}
                  </div>
                ) : (
                  <div className="text-muted-foreground text-sm italic text-center p-4 border border-dashed rounded">Not assigned</div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-white/10">
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 flex flex-col">
              {participant.status === 'pending' && (
                <>
                  <Button className="w-full bg-green-600 hover:bg-green-700" onClick={handleApprove} disabled={approve.isPending}>
                    <Check className="w-4 h-4 mr-2" /> Approve Registration
                  </Button>
                  
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full text-red-500 hover:text-red-600 hover:bg-red-500/10">
                        <X className="w-4 h-4 mr-2" /> Reject Registration
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Reject Participant</DialogTitle>
                        <DialogDescription>Please provide a reason for rejecting this registration.</DialogDescription>
                      </DialogHeader>
                      <Textarea placeholder="e.g. Invalid payment receipt" value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
                      <Button variant="destructive" onClick={handleReject} disabled={reject.isPending}>Confirm Rejection</Button>
                    </DialogContent>
                  </Dialog>
                </>
              )}

              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <ArrowRightLeft className="w-4 h-4 mr-2" /> Transfer Category
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Transfer Category</DialogTitle>
                    <DialogDescription>Current category: {participant.category}</DialogDescription>
                  </DialogHeader>
                  <Select value={transferCat} onValueChange={setTransferCat}>
                    <SelectTrigger><SelectValue placeholder="Select new category" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3KM">3KM</SelectItem>
                      <SelectItem value="5KM">5KM</SelectItem>
                      <SelectItem value="10KM">10KM</SelectItem>
                      <SelectItem value="VIP">VIP</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button onClick={handleTransfer} disabled={transfer.isPending}>Confirm Transfer</Button>
                </DialogContent>
              </Dialog>

              {!participant.bibNumber && participant.status === 'approved' && (
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <Tag className="w-4 h-4 mr-2" /> Assign Bib
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Assign Bib Number</DialogTitle>
                    </DialogHeader>
                    <div className="flex gap-4">
                      <Input placeholder="e.g. 1042" value={bibNumber} onChange={e => setBibNumber(e.target.value)} />
                      <Button onClick={handleAssignBib} disabled={assignBib.isPending}>Assign</Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}

              <div className="pt-4 border-t border-white/10 mt-4">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full">
                      <Trash2 className="w-4 h-4 mr-2" /> Delete Participant
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the participant record.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
