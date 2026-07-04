import { Layout } from "@/components/layout/layout";
import { useListWorkflows, useRunWorkflow } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Workflow, Play, Settings2, Clock, Code, Search, FileText, CheckCircle2, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";

const stepIcons: Record<string, any> = {
  llm_prompt: FileText,
  rag_search: Search,
  code_gen: Code,
  review: CheckCircle2,
  summarize: FileText
};

export default function Workflows() {
  const { data: workflows, isLoading } = useListWorkflows();
  const runWorkflow = useRunWorkflow();
  const queryClient = useQueryClient();

  const handleRun = (id: number) => {
    runWorkflow.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/workflows"] });
      }
    });
  };

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-1 text-chart-4 glow-border inline-block">Agentic Workflows</h1>
            <p className="text-muted-foreground font-mono text-sm">Orchestrate complex autonomous AI execution chains.</p>
          </div>
          <Button variant="outline" className="border-chart-4 text-chart-4 hover:bg-chart-4/10 hover:text-chart-4">
            <Settings2 size={16} className="mr-2" /> Workflow Builder
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1,2].map(i => (
              <div key={i} className="h-64 bg-card/40 border border-border rounded-xl animate-pulse"></div>
            ))}
          </div>
        ) : workflows?.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground font-mono">
            <Workflow size={48} className="mx-auto mb-4 opacity-20" />
            NO_WORKFLOWS_CONFIGURED
          </div>
        ) : (
          <div className="space-y-6 pb-20">
            {workflows?.map(workflow => (
              <Card key={workflow.id} className="bg-card/40 backdrop-blur-sm border-border/80 overflow-hidden">
                <CardHeader className="bg-background/50 border-b border-border/50">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl flex items-center gap-2">
                        <Workflow size={20} className="text-chart-4" />
                        {workflow.name}
                      </CardTitle>
                      <CardDescription className="mt-1">{workflow.description}</CardDescription>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-xs font-mono text-muted-foreground uppercase">Runs: {workflow.runCount}</p>
                        <p className="text-xs font-mono text-muted-foreground uppercase flex items-center gap-1 justify-end">
                          <Clock size={10} /> 
                          {workflow.lastRunAt ? format(new Date(workflow.lastRunAt), 'MMM dd HH:mm') : 'NEVER'}
                        </p>
                      </div>
                      <Button 
                        onClick={() => handleRun(workflow.id)} 
                        disabled={runWorkflow.isPending}
                        className="bg-chart-4 text-white hover:bg-chart-4/90 shadow-[0_0_15px_rgba(255,0,255,0.3)]"
                      >
                        <Play size={16} className="mr-2" /> EXECUTE
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="flex flex-col space-y-4 relative">
                    <div className="absolute left-6 top-6 bottom-6 w-px bg-border z-0"></div>
                    {workflow.steps.map((step, idx) => {
                      const StepIcon = stepIcons[step.type] || FileText;
                      return (
                        <div key={step.id} className="flex gap-4 relative z-10 group">
                          <div className="w-12 h-12 rounded-full bg-background border border-border/80 flex items-center justify-center shrink-0 group-hover:border-chart-4/50 transition-colors shadow-sm">
                            <StepIcon size={18} className="text-muted-foreground group-hover:text-chart-4 transition-colors" />
                          </div>
                          <div className="flex-1 bg-background/50 border border-border/50 rounded-lg p-4 group-hover:border-chart-4/30 transition-colors">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium text-sm">{step.name}</h4>
                              <Badge variant="outline" className="text-[10px] font-mono uppercase bg-card">{step.type}</Badge>
                            </div>
                            <p className="text-xs text-muted-foreground font-mono leading-relaxed truncate max-w-[500px]">
                              {step.prompt}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
