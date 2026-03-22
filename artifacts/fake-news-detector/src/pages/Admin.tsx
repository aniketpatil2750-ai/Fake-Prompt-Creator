import { useGetAdminStats, useGetReports, useUpdateReport } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, Database, Users, AlertTriangle, CheckCircle, Clock } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { formatDistanceToNow } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function Admin() {
  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: reports, refetch: refetchReports } = useGetReports();
  const { mutate: updateReport } = useUpdateReport();
  const { toast } = useToast();

  const handleUpdateStatus = (id: number, status: 'reviewed' | 'dismissed') => {
    updateReport({ id, data: { status } }, {
      onSuccess: () => {
        toast({ title: "Status Updated" });
        refetchReports();
      }
    });
  };

  if (statsLoading) return <div className="p-20 text-center animate-pulse text-primary">Loading Admin Console...</div>;
  if (!stats) return <div className="p-20 text-center text-destructive">Failed to load stats. API might be missing.</div>;

  const pieData = [
    { name: 'Fake News Detected', value: stats.fakeNewsDetected, color: 'hsl(var(--destructive))' },
    { name: 'Real News Verified', value: stats.realNewsDetected, color: 'hsl(var(--success))' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold">Command Center</h1>
        <p className="text-muted-foreground">System overview and report moderation.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Analyses", value: stats.totalAnalyses, icon: Database, color: "text-primary" },
          { label: "Pending Reports", value: stats.pendingReports, icon: AlertTriangle, color: "text-warning" },
          { label: "Community Votes", value: stats.totalVotes, icon: Users, color: "text-accent" },
          { label: "Avg Fake Prob", value: `${(stats.avgFakeProbability * 100).toFixed(1)}%`, icon: Shield, color: "text-destructive" }
        ].map((kpi, i) => (
          <Card key={i} className="glass-card">
            <CardContent className="p-6 flex flex-col justify-between h-full">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-2 rounded-lg bg-black/20 ${kpi.color}`}>
                  <kpi.icon className="w-5 h-5" />
                </div>
              </div>
              <div>
                <div className="text-3xl font-bold font-display">{kpi.value}</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{kpi.label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Charts */}
        <Card className="glass-card md:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Detection Ratio</CardTitle>
          </CardHeader>
          <CardContent className="h-64 flex items-center justify-center">
            {stats.fakeNewsDetected > 0 || stats.realNewsDetected > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-muted-foreground text-sm text-center">No data generated yet.</div>
            )}
          </CardContent>
        </Card>

        {/* Reports Queue */}
        <Card className="glass-card md:col-span-2 flex flex-col">
          <CardHeader>
            <CardTitle className="text-lg">Moderation Queue</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto max-h-[400px] p-0">
            {reports?.items && reports.items.length > 0 ? (
              <div className="divide-y divide-white/5">
                {reports.items.map((report) => (
                  <div key={report.id} className="p-4 flex flex-col sm:flex-row gap-4 justify-between hover:bg-white/5 transition-colors">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="uppercase text-[10px]">{report.contentType}</Badge>
                        <Badge variant={report.status === 'pending' ? 'warning' : 'secondary'} className="uppercase text-[10px]">
                          {report.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground flex items-center">
                          <Clock className="w-3 h-3 mr-1"/>
                          {formatDistanceToNow(new Date(report.createdAt))}
                        </span>
                      </div>
                      <p className="text-sm bg-black/20 p-2 rounded line-clamp-2 break-all font-mono text-xs">
                        {report.content}
                      </p>
                      {report.description && <p className="text-xs text-muted-foreground">Note: {report.description}</p>}
                    </div>
                    {report.status === 'pending' && (
                      <div className="flex sm:flex-col gap-2 shrink-0">
                        <Button size="sm" variant="outline" className="text-success hover:bg-success/20 hover:text-success" onClick={() => handleUpdateStatus(report.id, 'reviewed')}>
                          <CheckCircle className="w-4 h-4 mr-1" /> Approve
                        </Button>
                        <Button size="sm" variant="outline" className="text-destructive hover:bg-destructive/20 hover:text-destructive" onClick={() => handleUpdateStatus(report.id, 'dismissed')}>
                          Dismiss
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center text-muted-foreground flex flex-col items-center">
                <CheckCircle className="w-8 h-8 mb-2 opacity-20" />
                No pending reports in the queue.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
