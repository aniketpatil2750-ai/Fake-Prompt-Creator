import { useState } from "react";
import { Globe, ShieldCheck, AlertTriangle, AlertOctagon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useCheckSourceCredibility, type SourceCredibilityResult } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function SourceChecker() {
  const [domain, setDomain] = useState("");
  const [result, setResult] = useState<SourceCredibilityResult | null>(null);
  const { toast } = useToast();
  
  const { mutate, isPending } = useCheckSourceCredibility();

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain.trim()) return;
    
    mutate(
      { data: { domain: domain.replace(/^https?:\/\//, '').split('/')[0] } },
      { 
        onSuccess: (data) => setResult(data),
        onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" })
      }
    );
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-success bg-success/10 border-success/30";
    if (score >= 50) return "text-warning bg-warning/10 border-warning/30";
    return "text-destructive bg-destructive/10 border-destructive/30";
  };

  const getScoreIcon = (score: number) => {
    if (score >= 80) return ShieldCheck;
    if (score >= 50) return AlertTriangle;
    return AlertOctagon;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pt-8">
      <div className="text-center space-y-4">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/20 text-primary glow-primary mb-2">
          <Globe className="h-8 w-8" />
        </div>
        <h1 className="text-4xl font-display font-bold">Source Credibility Index</h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Check the historical reliability, bias, and trust score of any news domain.
        </p>
      </div>

      <form onSubmit={handleCheck} className="flex gap-4 max-w-xl mx-auto">
        <Input 
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          placeholder="e.g., reuters.com"
          className="h-12 text-base glass"
        />
        <Button type="submit" size="lg" className="h-12 px-8 shrink-0" disabled={isPending || !domain.trim()}>
          {isPending ? "Analyzing..." : "Analyze"}
        </Button>
      </form>

      {result && !isPending && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <Card className="glass-card overflow-hidden">
            <CardContent className="p-0">
              {(() => {
                const colors = getScoreColor(result.trustScore);
                const Icon = getScoreIcon(result.trustScore);
                
                return (
                  <div>
                    {/* Header Banner */}
                    <div className={`p-8 border-b border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 ${colors}`}>
                      <div className="flex items-center gap-4">
                        <Icon className="w-12 h-12" />
                        <div>
                          <h2 className="text-3xl font-bold font-display">{result.domain}</h2>
                          <p className="opacity-80 capitalize">{result.credibilityLevel.replace('_', ' ')} Credibility</p>
                        </div>
                      </div>
                      
                      <div className="text-center bg-background/50 backdrop-blur-md rounded-xl p-4 min-w-[120px]">
                        <div className="text-4xl font-black font-display">{result.trustScore}</div>
                        <div className="text-xs uppercase tracking-wider opacity-80 mt-1">Trust Score</div>
                      </div>
                    </div>

                    {/* Details Grid */}
                    <div className="grid md:grid-cols-2 gap-8 p-8">
                      <div className="space-y-6">
                        <div>
                          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Description</h3>
                          <p className="leading-relaxed">{result.description}</p>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-black/30 rounded-lg p-4">
                            <div className="text-xs text-muted-foreground mb-1">Political Bias</div>
                            <div className="font-medium capitalize">{result.politicalBias}</div>
                          </div>
                          <div className="bg-black/30 rounded-lg p-4">
                            <div className="text-xs text-muted-foreground mb-1">Origin</div>
                            <div className="font-medium">{result.countryOfOrigin}</div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Known For</h3>
                        <ul className="space-y-3">
                          {result.knownFor.map((trait, i) => (
                            <li key={i} className="flex items-start gap-3 bg-white/5 rounded-lg p-3">
                              <div className="mt-1 w-2 h-2 rounded-full bg-primary shrink-0" />
                              <span className="text-sm">{trait}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )
              })()}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
