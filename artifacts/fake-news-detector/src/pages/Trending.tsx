import { useGetTrendingFakeNews } from "@workspace/api-client-react";
import { Activity, ArrowUpRight, ShieldX, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";

export default function Trending() {
  const { data, isLoading, error } = useGetTrendingFakeNews();

  if (isLoading) return <div className="p-20 text-center animate-pulse text-primary">Loading live threats...</div>;
  if (error) return <div className="p-20 text-center text-destructive">Failed to load trending data.</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-destructive mb-2">
            <Activity className="w-5 h-5 animate-pulse" />
            <span className="font-semibold tracking-wider uppercase text-sm">Live Threat Intelligence</span>
          </div>
          <h1 className="text-4xl font-display font-bold">Trending Misinformation</h1>
          <p className="text-muted-foreground">Currently viral stories flagged as highly likely to be fake.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {data?.items.map((item) => (
          <Card key={item.id} className="glass-card hover:border-destructive/50 transition-colors group">
            <CardHeader className="pb-3 border-b border-white/5">
              <div className="flex justify-between items-start gap-4">
                <Badge variant="destructive" className="bg-destructive/20 shrink-0">
                  {item.fakeProbability}% Fake Prob
                </Badge>
                <div className="flex items-center text-xs text-muted-foreground">
                  <Clock className="w-3 h-3 mr-1" />
                  {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                </div>
              </div>
              <CardTitle className="text-xl leading-tight mt-3 group-hover:text-destructive transition-colors">
                {item.headline}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <p className="text-sm text-muted-foreground line-clamp-3">
                {item.summary}
              </p>
              
              <div className="flex flex-wrap items-center justify-between gap-4 bg-black/30 p-3 rounded-lg border border-white/5">
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground">Category</div>
                  <div className="text-sm font-medium capitalize">{item.category}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground">Debunked By</div>
                  <div className="flex items-center gap-1 text-sm font-medium text-success">
                    <ShieldX className="w-3 h-3" /> {item.debunkedBy}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground">User Reports</div>
                  <div className="text-sm font-medium text-warning">{item.reportCount}</div>
                </div>
              </div>
              
              <Button variant="outline" className="w-full justify-between group/btn">
                Read Full Analysis 
                <ArrowUpRight className="w-4 h-4 opacity-50 group-hover/btn:opacity-100 transition-opacity" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {data?.items.length === 0 && (
        <div className="text-center py-20 text-muted-foreground border border-dashed border-white/10 rounded-2xl">
          No trending fake news detected currently.
        </div>
      )}
    </div>
  );
}
