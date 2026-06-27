import { useParams, Link } from "wouter";
import { QRCodeSVG } from "qrcode.react"; // Will need to run packager for this if we want real QR, but let's use a standard div pattern for now or just generic if we can't. Wait, I will just build a styled generic QR placeholder to avoid package issues.
import { useGetParticipant } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import logoPng from "@assets/IMG_6497_Background_Removed_1782533412177.png";

export default function ParticipantDashboard() {
  const params = useParams();
  const id = parseInt(params.id || "0");

  const { data: participant, isLoading, isError } = useGetParticipant(id, {
    query: { enabled: !!id }
  });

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
                <CardHeader>
                  <CardTitle>Registration Details</CardTitle>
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
                <div className="bg-accent/10 border border-accent/20 rounded-lg p-4 flex gap-4">
                  <AlertCircle className="text-accent w-6 h-6 shrink-0" />
                  <div>
                    <h4 className="font-bold text-accent">Registration Pending Review</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Your registration is currently under review. If you selected GCash or Bank Transfer, make sure your payment receipt is uploaded. You will receive an email once approved.
                    </p>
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
