import { useListSponsors, useCreateSponsor } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { HandHeart, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const formSchema = z.object({
  name: z.string().min(2, "Company name is required"),
  tier: z.string().min(1, "Tier is required"),
  logoUrl: z.string().optional(),
  website: z.string().optional(),
});

export default function Sponsors() {
  const { data: sponsors, isLoading } = useListSponsors();
  const createSponsor = useCreateSponsor();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", tier: "Gold", logoUrl: "", website: "" }
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    createSponsor.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Sponsor added" });
        form.reset();
        queryClient.invalidateQueries({ queryKey: ["/api/sponsors"] });
      },
      onError: () => {
        toast({ title: "Failed to add sponsor", variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-serif text-foreground">Sponsors</h1>
        <p className="text-muted-foreground">Manage corporate partners and event sponsors.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="bg-card border-white/10 lg:col-span-1 h-fit">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2">
              <HandHeart className="w-5 h-5 text-primary" /> Add Sponsor
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Company Name</label>
                <Input {...form.register("name")} placeholder="e.g. Acme Corp" />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Sponsorship Tier</label>
                <Select onValueChange={v => form.setValue("tier", v)} defaultValue="Gold">
                  <SelectTrigger>
                    <SelectValue placeholder="Select tier" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Platinum">Platinum</SelectItem>
                    <SelectItem value="Gold">Gold</SelectItem>
                    <SelectItem value="Silver">Silver</SelectItem>
                    <SelectItem value="Bronze">Bronze</SelectItem>
                    <SelectItem value="Partner">Partner</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">Logo URL (Optional)</label>
                <Input {...form.register("logoUrl")} placeholder="https://..." />
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">Website (Optional)</label>
                <Input {...form.register("website")} placeholder="https://..." />
              </div>

              <Button type="submit" className="w-full" disabled={createSponsor.isPending}>
                Save Sponsor
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold font-serif px-1 mb-4">Current Sponsors</h2>
          
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading sponsors...</div>
          ) : sponsors?.length === 0 ? (
            <div className="text-center py-12 bg-card border border-white/10 rounded-xl text-muted-foreground">
              No sponsors added yet.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {sponsors?.map(s => (
                <Card key={s.id} className="bg-card border-white/10">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <Badge variant="secondary" className={
                        s.tier === 'Platinum' ? 'bg-slate-200 text-slate-800' :
                        s.tier === 'Gold' ? 'bg-yellow-500/20 text-yellow-500' :
                        s.tier === 'Silver' ? 'bg-zinc-300 text-zinc-800' :
                        'bg-orange-500/20 text-orange-500'
                      }>
                        {s.tier}
                      </Badge>
                    </div>
                    
                    <h3 className="font-bold text-lg text-foreground mb-1">{s.name}</h3>
                    
                    {s.website && (
                      <a href={s.website} target="_blank" rel="noreferrer" className="text-sm text-primary flex items-center gap-1 hover:underline">
                        Visit Website <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
