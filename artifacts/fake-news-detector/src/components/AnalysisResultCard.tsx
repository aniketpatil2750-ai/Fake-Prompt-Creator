import { motion } from "framer-motion";
import { CheckCircle2, XCircle, AlertTriangle, ShieldCheck, Share2, ThumbsUp, ThumbsDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { useSubmitVote, useGetCommunityVotes, type AnalysisResult } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export function AnalysisResultCard({ result }: { result: AnalysisResult }) {
  const { toast } = useToast();
  
  // Try to load votes if ID exists, else skip
  const { data: votes, refetch } = useGetCommunityVotes(
    { analysisId: result.id }, 
    { query: { enabled: !!result.id } }
  );
  
  const voteMutation = useSubmitVote();

  const handleVote = (voteType: "fake" | "real") => {
    if (!result.id) return;
    voteMutation.mutate({ data: { analysisId: result.id, vote: voteType } }, {
      onSuccess: () => {
        toast({ title: "Vote recorded", description: "Thanks for helping the community!" });
        refetch();
      }
    });
  };

  const getVerdictDetails = (verdict: string) => {
    switch(verdict) {
      case 'likely_fake': return { color: 'text-destructive', bg: 'bg-destructive/10', border: 'border-destructive/30', icon: XCircle, text: 'Likely Fake' };
      case 'possibly_fake': return { color: 'text-destructive', bg: 'bg-destructive/10', border: 'border-destructive/30', icon: AlertTriangle, text: 'Possibly Fake' };
      case 'likely_real': return { color: 'text-success', bg: 'bg-success/10', border: 'border-success/30', icon: CheckCircle2, text: 'Likely Real' };
      case 'possibly_real': return { color: 'text-success', bg: 'bg-success/10', border: 'border-success/30', icon: ShieldCheck, text: 'Possibly Real' };
      default: return { color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/30', icon: AlertTriangle, text: 'Uncertain' };
    }
  };

  const v = getVerdictDetails(result.verdict);
  const VerdictIcon = v.icon;

  // Highlight sensational words
  const highlightContent = (text: string, words: string[]) => {
    if (!text || !words || words.length === 0) return text;
    let highlighted = text;
    words.forEach(word => {
      const regex = new RegExp(`(${word})`, 'gi');
      highlighted = highlighted.replace(regex, '<mark class="bg-destructive/30 text-destructive-foreground px-1 rounded">$1</mark>');
    });
    return <div dangerouslySetInnerHTML={{ __html: highlighted }} />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <Card className={`border-2 ${v.border} overflow-hidden relative`}>
        <div className={`absolute top-0 left-0 w-full h-1 ${v.bg} shadow-[0_0_20px_var(--color-primary)]`} />
        
        <CardContent className="p-6 md:p-8 space-y-8">
          {/* Top Verdict Section */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className={`p-4 rounded-full ${v.bg} ${v.color}`}>
                <VerdictIcon className="w-12 h-12" />
              </div>
              <div>
                <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">AI Verdict</h2>
                <div className={`text-3xl md:text-4xl font-display font-bold ${v.color}`}>
                  {v.text}
                </div>
              </div>
            </div>
            
            <div className="flex gap-6 items-center bg-black/20 p-4 rounded-xl border border-white/5">
              <div className="text-center">
                <div className="text-sm text-muted-foreground mb-1">Fake Prob.</div>
                <div className="text-2xl font-bold text-destructive">{result.fakeProbability.toFixed(0)}%</div>
              </div>
              <div className="w-px h-12 bg-white/10" />
              <div className="text-center">
                <div className="text-sm text-muted-foreground mb-1">Real Prob.</div>
                <div className="text-2xl font-bold text-success">{result.realProbability.toFixed(0)}%</div>
              </div>
            </div>
          </div>

          {/* Confidence Bar */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">AI Confidence Score</span>
              <span className="font-mono">{result.confidenceScore.toFixed(1)}%</span>
            </div>
            <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${result.confidenceScore}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full bg-primary shadow-[0_0_10px_hsl(var(--primary))]" 
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-white/5">
            {/* Reasons */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" />
                Key Indicators
              </h3>
              <ul className="space-y-2">
                {result.reasons.map((reason, i) => (
                  <motion.li 
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                    key={i} 
                    className="flex items-start gap-2 text-sm text-muted-foreground bg-white/5 p-3 rounded-lg"
                  >
                    <div className="mt-0.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    {reason}
                  </motion.li>
                ))}
              </ul>
            </div>

            {/* Source Matches */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Share2 className="w-5 h-5 text-primary" />
                Trusted Source Cross-Check
              </h3>
              {result.trustedSources.length > 0 ? (
                <div className="space-y-3">
                  {result.trustedSources.map((match, i) => (
                    <div key={i} className="bg-white/5 p-3 rounded-lg flex justify-between items-center">
                      <div>
                        <div className="font-medium text-sm">{match.source}</div>
                        <div className="text-xs text-muted-foreground capitalize">{match.relevance} match</div>
                      </div>
                      {match.url && (
                        <a href={match.url} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">
                          View Source
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white/5 p-4 rounded-lg text-sm text-muted-foreground text-center">
                  No matching claims found in trusted sources.
                </div>
              )}
            </div>
          </div>

          {/* Extracted Text & Sensational Words */}
          {(result.extractedText || result.inputContent) && (
            <div className="pt-4 border-t border-white/5">
              <h3 className="font-semibold text-sm text-muted-foreground mb-3">Analyzed Content</h3>
              <div className="bg-black/30 p-4 rounded-lg text-sm leading-relaxed max-h-40 overflow-y-auto font-serif">
                {highlightContent(result.extractedText || result.inputContent, result.sensationalWords)}
              </div>
              {result.sensationalWords.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="text-xs text-muted-foreground py-1">Flags:</span>
                  {result.sensationalWords.map((word, i) => (
                    <Badge key={i} variant="destructive" className="text-[10px] py-0">{word}</Badge>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Community Actions */}
          <div className="pt-6 border-t border-white/5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">Do you agree with this AI analysis?</span>
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="hover:bg-success/20 hover:text-success hover:border-success/50"
                  onClick={() => handleVote("real")}
                  disabled={voteMutation.isPending}
                >
                  <ThumbsUp className="w-4 h-4 mr-2" /> Real
                  {votes && <span className="ml-2 text-xs opacity-70">({votes.realVotes})</span>}
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  className="hover:bg-destructive/20 hover:text-destructive hover:border-destructive/50"
                  onClick={() => handleVote("fake")}
                  disabled={voteMutation.isPending}
                >
                  <ThumbsDown className="w-4 h-4 mr-2" /> Fake
                  {votes && <span className="ml-2 text-xs opacity-70">({votes.fakeVotes})</span>}
                </Button>
              </div>
            </div>
            
            <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/10">
              <Share2 className="w-4 h-4 mr-2" /> Share Result
            </Button>
          </div>

        </CardContent>
      </Card>
    </motion.div>
  );
}
