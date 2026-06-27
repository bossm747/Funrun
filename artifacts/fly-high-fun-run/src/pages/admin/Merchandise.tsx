import { useListMerchandise, useReleaseMerchandise } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Package, Minus } from "lucide-react";

export default function Merchandise() {
  const { data: items, isLoading } = useListMerchandise();
  const releaseMutation = useReleaseMerchandise();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleRelease = (id: number) => {
    releaseMutation.mutate(
      { id, data: { quantity: 1 } },
      {
        onSuccess: () => {
          toast({ title: "Item released" });
          queryClient.invalidateQueries({ queryKey: ["/api/merchandise"] });
        },
        onError: () => {
          toast({ title: "Failed to release item", variant: "destructive" });
        }
      }
    );
  };

  if (isLoading) {
    return <div className="text-muted-foreground">Loading merchandise inventory...</div>;
  }

  // Group by category
  const grouped = items?.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, typeof items>);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-serif text-foreground">Merchandise Inventory</h1>
        <p className="text-muted-foreground">Track stock, reservations, and releases for race kits.</p>
      </div>

      {grouped && Object.entries(grouped).map(([category, categoryItems]) => (
        <div key={category} className="space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" /> {category}
          </h2>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {categoryItems.map(item => {
              const remaining = item.totalStock - item.released - item.reserved;
              const releasedPercent = item.totalStock > 0 ? (item.released / item.totalStock) * 100 : 0;
              const isLowStock = remaining < 10 && remaining > 0;
              const isOutOfStock = remaining <= 0;

              return (
                <Card key={item.id} className="bg-card">
                  <CardHeader className="pb-2 flex flex-row items-start justify-between space-y-0">
                    <div>
                      <CardTitle className="text-lg">{item.name}</CardTitle>
                      <Badge variant="outline" className="mt-1">{item.size || "Standard"}</Badge>
                    </div>
                    {isOutOfStock ? (
                      <Badge variant="destructive">Out of Stock</Badge>
                    ) : isLowStock ? (
                      <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-500">Low Stock</Badge>
                    ) : null}
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-4 gap-2 text-center text-sm">
                      <div className="bg-white/10 p-2 rounded">
                        <div className="text-foreground/60 text-xs font-medium">Total</div>
                        <div className="font-bold">{item.totalStock}</div>
                      </div>
                      <div className="bg-white/10 p-2 rounded">
                        <div className="text-foreground/60 text-xs font-medium">Rsvrd</div>
                        <div className="font-bold text-yellow-400">{item.reserved}</div>
                      </div>
                      <div className="bg-white/10 p-2 rounded">
                        <div className="text-foreground/60 text-xs font-medium">Rlsd</div>
                        <div className="font-bold text-green-400">{item.released}</div>
                      </div>
                      <div className="bg-white/10 p-2 rounded">
                        <div className="text-foreground/60 text-xs font-medium">Rmng</div>
                        <div className="font-bold text-primary">{remaining}</div>
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-foreground/60">
                        <span>Released</span>
                        <span>{Math.round(releasedPercent)}%</span>
                      </div>
                      <Progress value={releasedPercent} className="h-1.5" />
                    </div>

                    <Button 
                      className="w-full" 
                      variant={isOutOfStock ? "outline" : "default"}
                      disabled={isOutOfStock || releaseMutation.isPending}
                      onClick={() => handleRelease(item.id)}
                    >
                      <Minus className="w-4 h-4 mr-2" /> Release 1 Item
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
