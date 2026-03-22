import { useState } from "react";
import { Search, CheckCircle2, XCircle, AlertTriangle, ShieldQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useFactCheck, type FactCheckResult } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function FactCheck() {
  const [claim, setClaim] = useState("");
  const [result, setResult] = useState<FactCheckResult | null>(null);
  const { toast } = useToast();
  
  const { mutate, isPending } = useFactCheck();

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claim.trim()) return;
    
    mutate(
      { data: { claim } },
      { 
        onSuccess: (data) => setResult(data),
        onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" })
      }
    );
  };

  const getVerdictStyles = (verdict: string) => {
    if (verdict === 'true') return { color: 'text-success', bg: 'bg-success/10', icon: CheckCircle2, text: 'True' };
    if (verdict === 'false') return { color: 'text-destructive', bg: 'bg-destructive/10', icon: XCircle, text: 'False' };
    if (verdict === 'partially_true') return { color: 'text-warning', bg: 'bg-warning/10', icon: AlertTriangle, text: 'Partially True' };
    return { color: 'text-muted-foreground', bg: 'bg-secondary', icon: ShieldQuestion, text: 'Unverified / Misleading' };
  };

  return (
    <div className="max-w-3xl mx-auto space-y-12 pt-8">
      <div className="text-center space-y-4">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/20 text-primary glow-primary mb-2">
          <ShieldQuestion className="h-8 w-8" />
        </div>
        <h1 className="text-4xl font-display font-bold">Instant Fact Checker</h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Ask a specific question or input a claim. Our AI cross-references across hundreds of verified databases.
        </p>
      </div>

      <form onSubmit={handleCheck} className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 to-accent/30 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
        <div className="relative flex items-center bg-card rounded-xl shadow-2xl p-2 border border-white/10">
          <Input 
            value={claim}
            onChange={(e) => setClaim(e.target.value)}
            placeholder="e.g., Did the moon landing happen in a studio?"
            className="border-0 bg-transparent text-lg h-14 focus-visible:ring-0 focus-visible:ring-offset-0 px-4"
          />
          <Button type="submit" size="lg" className="h-12 px-8" disabled={isPending || !claim.trim()}>
            {isPending ? "Checking..." : "Verify"} <Search className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </form>

      {isPending && (
        <div className="text-center py-20 animate-pulse text-primary font-mono text-sm">
          Accessing global truth databases...
        </div>
      )}

      {result && !isPending && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="glass-card overflow-hidden">
            <CardContent className="p-8 space-y-6">
              <div className="flex flex-col md:flex-row gap-6 items-start">
                {(() => {
                  const v = getVerdictStyles(result.verdict);
                  const Icon = v.icon;
                  return (
                    <div className={`shrink-0 flex flex-col items-center justify-center w-32 h-32 rounded-2xl ${v.bg} ${v.color} border border-current/20`}>
                      <Icon className="w-12 h-12 mb-2" />
                      <span className="font-bold uppercase tracking-wider text-sm">{v.text}</span>
                    </div>
                  );
                })()}
                
                <div className="flex-1 space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">The Claim</h3>
                    <p className="text-xl font-medium">"{result.claim}"</p>
                  </div>
                  
                  <div className="pt-4 border-t border-white/10">
                    <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Explanation</h3>
                    <p className="leading-relaxed text-foreground/90">{result.explanation}</p>
                  </div>
                </div>
              </div>

              {result.sources.length > 0 && (
                <div className="pt-6 border-t border-white/10">
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">Verified Sources</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.sources.map((source, i) => (
                      <Badge key={i} variant="secondary" className="px-3 py-1 font-normal bg-black/40">
                        {source}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="text-right text-xs text-muted-foreground font-mono">
                Confidence: {(result.confidenceScore * 100).toFixed(1)}%
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
