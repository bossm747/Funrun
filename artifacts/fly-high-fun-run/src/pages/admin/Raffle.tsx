import { useState } from "react";
import { useListRaffleEntries, useDrawRaffle, useListRaffleWinners } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Ticket, Trophy, Gift } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";

export default function Raffle() {
  const [prize, setPrize] = useState("");
  const [isSpinning, setIsSpinning] = useState(false);
  const [currentWinner, setCurrentWinner] = useState<any>(null);

  const { data: entries, isLoading: entriesLoading } = useListRaffleEntries();
  const { data: winners, isLoading: winnersLoading } = useListRaffleWinners();
  
  const drawRaffle = useDrawRaffle();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prize) return;
    
    setIsSpinning(true);
    setCurrentWinner(null);
    
    // Simulate spin delay
    await new Promise(r => setTimeout(r, 2000));
    
    drawRaffle.mutate({ data: { prize } }, {
      onSuccess: (winner) => {
        setIsSpinning(false);
        setCurrentWinner(winner);
        setPrize("");
        queryClient.invalidateQueries({ queryKey: ["/api/raffle/winners"] });
        toast({ title: "Winner drawn!" });
      },
      onError: () => {
        setIsSpinning(false);
        toast({ title: "Failed to draw winner", variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold font-serif text-foreground">Grand Raffle</h1>
          <p className="text-muted-foreground">Draw winners from approved participants.</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground uppercase tracking-wider font-mono">Total Entries</p>
          <p className="text-3xl font-bold text-primary">{entriesLoading ? "..." : entries?.length || 0}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-card border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Ticket className="w-48 h-48" />
          </div>
          
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2">
              <Gift className="w-5 h-5 text-primary" /> Draw a Winner
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <form onSubmit={handleDraw} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Prize Description</label>
                <Input 
                  placeholder="e.g. 50-inch Smart TV" 
                  value={prize}
                  onChange={e => setPrize(e.target.value)}
                  disabled={isSpinning || entries?.length === 0}
                />
              </div>
              <Button 
                type="submit" 
                size="lg" 
                className="w-full h-16 text-xl font-bold font-serif"
                disabled={!prize || isSpinning || entries?.length === 0}
              >
                {isSpinning ? "Drawing..." : "SPIN TO WIN"}
              </Button>
            </form>

            <AnimatePresence>
              {isSpinning && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="mt-8 flex justify-center"
                >
                  <div className="w-32 h-32 border-8 border-primary border-t-transparent rounded-full animate-spin" />
                </motion.div>
              )}

              {currentWinner && !isSpinning && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8 p-6 bg-primary/10 border border-primary/20 rounded-xl text-center"
                >
                  <Trophy className="w-12 h-12 text-primary mx-auto mb-4" />
                  <p className="text-sm text-primary font-mono uppercase tracking-wider mb-2">Winner for: {currentWinner.prize}</p>
                  <h3 className="text-3xl font-bold text-foreground mb-1">{currentWinner.participantName}</h3>
                  <p className="text-lg font-mono text-muted-foreground">{currentWinner.raffleNumber}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        <Card className="bg-card border-white/10">
          <CardHeader>
            <CardTitle className="font-serif">Winners History</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead>Prize</TableHead>
                  <TableHead>Winner</TableHead>
                  <TableHead>Ticket #</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {winnersLoading ? (
                  <TableRow><TableCell colSpan={3} className="text-center py-4">Loading...</TableCell></TableRow>
                ) : winners?.length === 0 ? (
                  <TableRow><TableCell colSpan={3} className="text-center py-4 text-muted-foreground">No winners drawn yet.</TableCell></TableRow>
                ) : (
                  winners?.map((w) => (
                    <TableRow key={w.id} className="border-white/5">
                      <TableCell className="font-medium text-primary">{w.prize}</TableCell>
                      <TableCell>{w.participantName}</TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">{w.raffleNumber}</TableCell>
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
