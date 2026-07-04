import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, FolderKanban, FileText, Workflow, Zap, Activity as ActivityIcon } from "lucide-react";
import { useGetDashboardMetrics, useGetDashboardActivity } from "@workspace/api-client-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from "recharts";
import { motion } from "framer-motion";
import { format } from "date-fns";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border p-3 rounded-md shadow-lg">
        <p className="text-foreground font-medium text-sm">{label}</p>
        <p className="text-primary font-mono text-sm mt-1">{`Count: ${payload[0].value}`}</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { data: metrics, isLoading: loadingMetrics } = useGetDashboardMetrics();
  const { data: activities, isLoading: loadingActivity } = useGetDashboardActivity();

  if (loadingMetrics || loadingActivity) {
    return (
      <Layout>
        <div className="p-8 h-full flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          <div className="font-mono text-primary animate-pulse">INITIALIZING DASHBOARD...</div>
        </div>
      </Layout>
    );
  }

  const statCards = [
    { label: "Active Projects", value: metrics?.activeProjects, icon: FolderKanban, color: "text-primary" },
    { label: "Total Documents", value: metrics?.totalDocuments, icon: FileText, color: "text-secondary" },
    { label: "Workflow Runs", value: metrics?.completedWorkflowRuns, icon: Workflow, color: "text-accent" },
    { label: "Vibe Score Avg", value: metrics?.avgVibeScore, icon: Zap, color: "text-chart-4", suffix: "/100" },
  ];

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-1 glow-border inline-block">System Status</h1>
            <p className="text-muted-foreground font-mono text-sm">Mission control overview of all active intelligence vectors.</p>
          </div>
          <div className="flex items-center gap-2 bg-card border border-border px-3 py-1.5 rounded-md font-mono text-xs">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse"></span>
            <span className="text-muted-foreground">SYSTEM_ONLINE</span>
          </div>
        </div>

        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="bg-card/40 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                      <p className="text-3xl font-bold tracking-tighter">
                        <span className="font-mono">{stat.value}</span>
                        {stat.suffix && <span className="text-lg text-muted-foreground font-sans ml-1">{stat.suffix}</span>}
                      </p>
                    </div>
                    <div className={`p-3 rounded-lg bg-background/50 ${stat.color}`}>
                      <stat.icon size={20} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Chart */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2"
          >
            <Card className="h-full bg-card/40 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <ActivityIcon size={18} className="text-primary" />
                  Domain Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={metrics?.domainBreakdown || []} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                      <XAxis 
                        dataKey="domain" 
                        stroke="hsl(var(--muted-foreground))" 
                        fontSize={12} 
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => value.replace('_', ' ').split(' ').map((w: string) => w[0].toUpperCase() + w.substring(1)).join(' ')}
                      />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted)/0.5)' }} />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                        {metrics?.domainBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={`hsl(var(--chart-${(index % 5) + 1}))`} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Activity Feed */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-1"
          >
            <Card className="h-full bg-card/40 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Activity size={18} className="text-secondary" />
                  Live Activity Feed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {activities?.length === 0 ? (
                    <div className="text-sm text-muted-foreground text-center py-8 font-mono">NO RECENT ACTIVITY</div>
                  ) : (
                    activities?.slice(0, 6).map((activity, i) => (
                      <div key={activity.id} className="flex gap-4 relative">
                        {i !== activities.length - 1 && (
                          <div className="absolute left-2.5 top-6 bottom-[-16px] w-px bg-border"></div>
                        )}
                        <div className="mt-1 w-5 h-5 rounded-full bg-background border border-primary/50 flex items-center justify-center shrink-0 z-10 shadow-[0_0_10px_rgba(0,255,255,0.1)]">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div>
                        </div>
                        <div>
                          <p className="text-sm font-medium leading-tight">
                            {activity.description}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-primary font-mono">{activity.entityName}</span>
                            <span className="text-xs text-muted-foreground">• {format(new Date(activity.createdAt), 'HH:mm:ss')}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
