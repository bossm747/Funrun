import { useListAnnouncements, useCreateAnnouncement } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { Megaphone, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const formSchema = z.object({
  title: z.string().min(2, "Title is required"),
  body: z.string().min(5, "Message body is required"),
  priority: z.string().optional().default("normal"),
});

export default function Announcements() {
  const { data: announcements, isLoading } = useListAnnouncements();
  const createAnnouncement = useCreateAnnouncement();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "", body: "", priority: "normal" }
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    createAnnouncement.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Announcement published" });
        form.reset();
        queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
      },
      onError: () => {
        toast({ title: "Failed to publish", variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-serif text-foreground">Announcements</h1>
        <p className="text-muted-foreground">Broadcast updates to all participants on their dashboard.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="bg-card border-white/10 lg:col-span-1 h-fit">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-primary" /> New Announcement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Title</label>
                <Input {...form.register("title")} placeholder="e.g. Race Kit Claiming Schedule" />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Priority</label>
                <Select onValueChange={v => form.setValue("priority", v)} defaultValue="normal">
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">High (Alert)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">Message</label>
                <Textarea 
                  {...form.register("body")} 
                  placeholder="Type your message here..."
                  className="min-h-[120px] resize-none"
                />
              </div>

              <Button type="submit" className="w-full" disabled={createAnnouncement.isPending}>
                Publish Announcement
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold font-serif px-1">Recent Broadcasts</h2>
          
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading announcements...</div>
          ) : announcements?.length === 0 ? (
            <div className="text-center py-12 bg-card border border-white/10 rounded-xl text-muted-foreground">
              No announcements published yet.
            </div>
          ) : (
            announcements?.map(a => (
              <Card key={a.id} className="bg-card border-white/10">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-lg text-foreground">{a.title}</h3>
                      {a.priority === 'high' && <Badge variant="destructive" className="uppercase text-[10px]">Important</Badge>}
                    </div>
                    <span className="text-xs text-muted-foreground">{new Date(a.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-muted-foreground whitespace-pre-wrap">{a.body}</p>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
