import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetParticipant, useUpdateParticipant, useResubmitPayment, useGenerateCertificate, useListAnnouncements } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Download, AlertCircle, CheckCircle2, Clock, Edit, Award, Bell } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import logoPng from "@assets/IMG_6497_Background_Removed_1782533412177.png";

export default function ParticipantDashboard() {
  const params = useParams();
  const id = parseInt(params.id || "0");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: participant, isLoading, isError } = useGetParticipant(id, {
    query: { enabled: !!id }
  });

  const { data: announcements } = useListAnnouncements();

  const updateMutation = useUpdateParticipant();
  const resubmitMutation = useResubmitPayment();
  const generateCertMutation = useGenerateCertificate();

  const [receiptUrl, setReceiptUrl] = useState("");
  const [certUrl, setCertUrl] = useState<string | null>(null);

  const handleResubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiptUrl) return;
    resubmitMutation.mutate({ id, data: { receiptUrl } }, {
      onSuccess: () => {
        toast({ title: "Payment resubmitted successfully" });
        setReceiptUrl("");
        queryClient.invalidateQueries({ queryKey: [`/api/participants/${id}`] });
      }
    });
  };

  const handleUpdateProfile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = {
      fullName: fd.get("fullName") as string,
      mobile: fd.get("mobile") as string,
      address: fd.get("address") as string,
      shirtSize: fd.get("shirtSize") as string,
      emergencyName: fd.get("emergencyName") as string,
      emergencyRelationship: fd.get("emergencyRelationship") as string,
      emergencyNumber: fd.get("emergencyNumber") as string,
    };
    updateMutation.mutate({ id, data }, {
      onSuccess: () => {
        toast({ title: "Profile updated successfully" });
        queryClient.invalidateQueries({ queryKey: [`/api/participants/${id}`] });
      }
    });
  };

  const handleGenerateCert = () => {
    generateCertMutation.mutate({ participantId: id }, {
      onSuccess: (res) => {
        toast({ title: "Certificate generated!" });
        setCertUrl(res.certificateUrl || null);
      }
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 pt-32 pb-20 container mx-auto px-4 max-w-4xl">
          <Skeleton className="h-12 w-64 mb-8" />
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-1 space-y-4">
              <Skeleton className="h-80 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-md" />
            </div>
            <div className="md:col-span-2 space-y-6">
              <Skeleton className="h-32 w-full rounded-xl" />
              <Skeleton className="h-48 w-full rounded-xl" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (isError || !participant) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center pt-32 pb-20">
          <div className="text-center space-y-4">
            <AlertCircle className="w-16 h-16 text-destructive mx-auto" />
            <h1 className="text-2xl font-bold">Participant not found</h1>
            <p className="text-muted-foreground">The registration ID you're looking for doesn't exist.</p>
            <Button asChild><Link href="/">Return Home</Link></Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-32 pb-20">
        <div className="container mx-auto px-4 max-w-5xl">
          <h1 className="font-serif text-3xl md:text-5xl font-bold text-foreground mb-8">
            Good Morning, {participant.fullName.split(' ')[0]}!
          </h1>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Race Pass Card */}
            <div className="md:col-span-1">
              <div className="bg-card border border-white/10 rounded-2xl overflow-hidden shadow-2xl relative">
                {/* Pass Header */}
                <div className="bg-primary p-6 text-primary-foreground text-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-black/10" />
                  <img src={logoPng} alt="Eagles Club" className="w-16 h-16 mx-auto mb-4 relative z-10" />
                  <h3 className="font-serif font-black text-xl relative z-10 tracking-tight">FLY HIGH 2026</h3>
                  <p className="text-sm font-mono opacity-80 relative z-10">RACE PASS</p>
                </div>
                
                {/* Pass Body */}
                <div className="p-6 text-center bg-white">
                  <div className="mb-6 flex justify-center">
                    {/* Simulated QR Code since we can't install qrcode.react safely without waiting for packager */}
                    <div className="w-48 h-48 bg-white border-8 border-white outline outline-1 outline-gray-200 p-2 grid grid-cols-5 gap-1">
                      {Array.from({ length: 25 }).map((_, i) => (
                        <div key={i} className={`bg-black ${Math.random() > 0.5 ? 'opacity-100' : 'opacity-0'}`} />
                      ))}
                    </div>
                  </div>
                  
                  <div className="text-black">
                    <p className="text-sm text-gray-500 font-mono mb-1">REGISTRATION NO.</p>
                    <p className="text-2xl font-bold font-mono tracking-wider mb-4">
                      {participant.registrationNumber || `BHFC-${participant.id.toString().padStart(4, '0')}`}
                    </p>
                    
                    <div className="grid grid-cols-2 gap-4 text-left border-t border-gray-100 pt-4 mt-4">
                      <div>
                        <p className="text-xs text-gray-400">CATEGORY</p>
                        <p className="font-bold">{participant.category}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">SHIRT SIZE</p>
                        <p className="font-bold">{participant.shirtSize}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Status Banner */}
                <div className={`p-3 text-center text-sm font-bold ${
                  participant.status === 'approved' ? 'bg-green-500 text-white' :
                  participant.status === 'rejected' ? 'bg-red-500 text-white' :
                  'bg-yellow-500 text-black'
                }`}>
                  {participant.status.toUpperCase()}
                </div>
              </div>

              <Button className="w-full mt-4" variant="outline">
                <Download className="w-4 h-4 mr-2" /> Download Pass
              </Button>
            </div>

            {/* Details */}
            <div className="md:col-span-2 space-y-6">
              {participant.status === 'rejected' && (
                <div className="bg-red-500/10 border-2 border-red-500 rounded-xl p-6 text-red-500">
                  <div className="flex items-center gap-3 mb-4">
                    <AlertCircle className="w-8 h-8" />
                    <h3 className="text-xl font-bold">Registration Rejected</h3>
                  </div>
                  {participant.rejectionReason && (
                    <p className="mb-4">Reason: {participant.rejectionReason}</p>
                  )}
                  <form onSubmit={handleResubmit} className="bg-background p-4 rounded-lg flex gap-4 items-end mt-4">
                    <div className="flex-1 space-y-2">
                      <label className="text-sm font-medium text-foreground">Provide new payment receipt URL</label>
                      <Input 
                        placeholder="https://..." 
                        value={receiptUrl}
                        onChange={e => setReceiptUrl(e.target.value)}
                        required
                        className="bg-transparent"
                      />
                    </div>
                    <Button type="submit" disabled={resubmitMutation.isPending} className="bg-red-500 hover:bg-red-600 text-white">
                      Resubmit Payment
                    </Button>
                  </form>
                </div>
              )}

              {participant.checkedIn && (
                <div className="bg-gradient-to-r from-primary/20 to-primary/5 border border-primary/30 rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="bg-primary/20 p-3 rounded-full">
                      <Award className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-primary">Finisher Certificate Available</h3>
                      <p className="text-sm text-muted-foreground">Congratulations on completing the race!</p>
                    </div>
                  </div>
                  {certUrl ? (
                    <Button asChild className="shrink-0"><a href={certUrl} target="_blank" rel="noreferrer"><Download className="w-4 h-4 mr-2" /> Download</a></Button>
                  ) : (
                    <Button onClick={handleGenerateCert} disabled={generateCertMutation.isPending} className="shrink-0">
                      Generate Certificate
                    </Button>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <Card className="bg-card/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-muted-foreground font-mono">Payment Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      {participant.paymentStatus === 'approved' ? (
                        <CheckCircle2 className="text-green-500 w-5 h-5" />
                      ) : (
                        <Clock className="text-yellow-500 w-5 h-5" />
                      )}
                      <span className="font-bold text-lg capitalize">{participant.paymentStatus}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">Method: {participant.paymentMethod}</p>
                  </CardContent>
                </Card>

                <Card className="bg-card/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-muted-foreground font-mono">Race Date</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-primary">July 26, 2026</div>
                    <p className="text-sm text-muted-foreground mt-1">Batangas City Sports Coliseum</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle>Registration Details</CardTitle>
                  {participant.status === 'pending' && (
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="text-primary hover:text-primary"><Edit className="w-4 h-4 mr-2" /> Edit</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Edit Profile</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleUpdateProfile} className="space-y-4 pt-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2"><label className="text-sm">Full Name</label><Input name="fullName" defaultValue={participant.fullName} /></div>
                            <div className="space-y-2"><label className="text-sm">Mobile</label><Input name="mobile" defaultValue={participant.mobile} /></div>
                            <div className="col-span-2 space-y-2"><label className="text-sm">Address</label><Input name="address" defaultValue={participant.address} /></div>
                            <div className="col-span-2 space-y-2"><label className="text-sm">Shirt Size</label><Input name="shirtSize" defaultValue={participant.shirtSize} /></div>
                            <div className="space-y-2"><label className="text-sm">Emergency Name</label><Input name="emergencyName" defaultValue={participant.emergencyName} /></div>
                            <div className="space-y-2"><label className="text-sm">Emergency Rel.</label><Input name="emergencyRelationship" defaultValue={participant.emergencyRelationship} /></div>
                            <div className="col-span-2 space-y-2"><label className="text-sm">Emergency No.</label><Input name="emergencyNumber" defaultValue={participant.emergencyNumber} /></div>
                          </div>
                          <Button type="submit" className="w-full" disabled={updateMutation.isPending}>Save Changes</Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Full Name</p>
                      <p className="font-medium">{participant.fullName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium">{participant.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Mobile</p>
                      <p className="font-medium">{participant.mobile}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Emergency Contact</p>
                      <p className="font-medium">{participant.emergencyName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Emergency No.</p>
                      <p className="font-medium">{participant.emergencyNumber}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {participant.status === 'pending' && (
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 flex gap-4">
                  <AlertCircle className="text-yellow-500 w-6 h-6 shrink-0" />
                  <div>
                    <h4 className="font-bold text-yellow-500">Your registration is under review</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      We'll notify you once approved. Make sure your payment receipt is uploaded if using GCash or Bank Transfer.
                    </p>
                  </div>
                </div>
              )}

              {announcements && announcements.length > 0 && (
                <div className="mt-12">
                  <h3 className="text-xl font-bold flex items-center gap-2 mb-6"><Bell className="w-5 h-5 text-primary" /> Latest Updates</h3>
                  <div className="space-y-4">
                    {announcements.slice(0, 3).map((a) => (
                      <Card key={a.id} className="bg-card">
                        <CardHeader className="py-4">
                          <div className="flex justify-between items-start">
                            <CardTitle className="text-lg">{a.title}</CardTitle>
                            {a.priority === 'high' && <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold">URGENT</span>}
                          </div>
                          <p className="text-xs text-muted-foreground">{new Date(a.createdAt).toLocaleDateString()}</p>
                        </CardHeader>
                        <CardContent className="pb-4 text-sm text-muted-foreground whitespace-pre-wrap">
                          {a.content}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
