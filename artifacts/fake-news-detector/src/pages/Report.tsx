import { useState } from "react";
import { Flag, Send, Upload } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useSubmitReport, type SubmitReportRequestContentType } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function Report() {
  const { toast } = useToast();
  const { mutate, isPending } = useSubmitReport();
  
  const [contentType, setContentType] = useState<SubmitReportRequestContentType>("url");
  const [content, setContent] = useState("");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    mutate({
      data: {
        contentType,
        content,
        description,
        reporterEmail: email || undefined
      }
    }, {
      onSuccess: () => {
        setSubmitted(true);
        toast({ title: "Report Submitted", description: "Thank you for keeping the community safe." });
      },
      onError: (err) => toast({ title: "Submission Failed", description: err.message, variant: "destructive" })
    });
  };

  if (submitted) {
    return (
      <div className="max-w-md mx-auto mt-20 text-center space-y-6 animate-in zoom-in-95">
        <div className="w-24 h-24 bg-success/20 text-success rounded-full flex items-center justify-center mx-auto mb-6 glow-success">
          <Send className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-display font-bold">Report Received!</h2>
        <p className="text-muted-foreground">
          Our AI agents and human moderators will review the submission shortly. 
          Your vigilance helps stop the spread of misinformation.
        </p>
        <Button onClick={() => {setSubmitted(false); setContent(""); setDescription("");}} variant="outline" className="mt-8">
          Submit Another Report
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-8">
      <div className="text-center space-y-4 mb-8">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/20 text-destructive glow-destructive mb-2">
          <Flag className="h-8 w-8" />
        </div>
        <h1 className="text-4xl font-display font-bold">Report Suspicious Content</h1>
        <p className="text-muted-foreground text-lg">
          Help us train the neural network. If you spot something fake, report it here.
        </p>
      </div>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle>Submission Form</CardTitle>
          <CardDescription>Provide as much detail as possible to help the verification process.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Type of Content</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {['url', 'text', 'screenshot', 'whatsapp'].map((t) => (
                  <Button 
                    key={t}
                    type="button"
                    variant={contentType === t ? 'default' : 'outline'}
                    className="capitalize"
                    onClick={() => setContentType(t as SubmitReportRequestContentType)}
                  >
                    {t}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Content Payload</label>
              {contentType === 'url' ? (
                <Input required value={content} onChange={e => setContent(e.target.value)} placeholder="https://..." />
              ) : contentType === 'screenshot' ? (
                <div className="border-2 border-dashed border-white/20 rounded-lg p-8 text-center text-muted-foreground bg-black/20">
                  <Upload className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  Upload feature placeholder for MVP
                  <Input type="text" className="mt-4" required value={content} onChange={e => setContent(e.target.value)} placeholder="Paste image URL for now..." />
                </div>
              ) : (
                <Textarea required value={content} onChange={e => setContent(e.target.value)} placeholder="Paste the exact text..." className="min-h-[120px]" />
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Why is it suspicious? <span className="text-muted-foreground font-normal">(Optional)</span></label>
              <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g. The image seems manipulated..." />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Email <span className="text-muted-foreground font-normal">(Optional, for updates)</span></label>
              <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={isPending || !content.trim()}>
              {isPending ? "Submitting..." : "Submit to Verification Queue"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
