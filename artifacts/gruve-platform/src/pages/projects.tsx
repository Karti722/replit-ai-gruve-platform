import { useState } from "react";
import { Layout } from "@/components/layout/layout";
import { useListProjects, useCreateProject, ProjectDomain, ProjectAiTool, ProjectStatus } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Search, Filter, Zap, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";

const domainColors: Record<string, string> = {
  cybersecurity: "bg-red-500/20 text-red-500 border-red-500/30",
  customer_experience: "bg-blue-500/20 text-blue-500 border-blue-500/30",
  cloud_infrastructure: "bg-purple-500/20 text-purple-500 border-purple-500/30",
  advanced_tech: "bg-cyan-500/20 text-cyan-500 border-cyan-500/30",
  general: "bg-gray-500/20 text-gray-400 border-gray-500/30"
};

const statusColors: Record<string, string> = {
  draft: "text-gray-400",
  in_progress: "text-primary",
  completed: "text-accent",
  archived: "text-muted-foreground"
};

export default function Projects() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newProject, setNewProject] = useState({
    name: "",
    description: "",
    domain: ProjectDomain.advanced_tech,
    aiTool: ProjectAiTool.cursor,
  });

  const { data: projects, isLoading } = useListProjects();
  const createProject = useCreateProject();
  const queryClient = useQueryClient();

  const handleCreate = () => {
    createProject.mutate({
      data: {
        ...newProject,
        status: ProjectStatus.draft,
        vibeScore: Math.floor(Math.random() * 40) + 40, // initial vibe score
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
        setIsDialogOpen(false);
        setNewProject({ name: "", description: "", domain: ProjectDomain.advanced_tech, aiTool: ProjectAiTool.cursor });
      }
    });
  };

  const filteredProjects = projects?.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto space-y-8 flex flex-col h-full">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-1">Project Studio</h1>
            <p className="text-muted-foreground font-mono text-sm">Active intelligence prototypes and active agents.</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus size={16} /> New Prototype
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle className="font-mono text-primary">INIT_NEW_PROJECT</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <label className="text-sm font-medium font-mono text-muted-foreground">PROJECT_NAME</label>
                  <Input 
                    value={newProject.name} 
                    onChange={e => setNewProject({...newProject, name: e.target.value})} 
                    placeholder="e.g. Sentinel Zero" 
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium font-mono text-muted-foreground">DESCRIPTION</label>
                  <Textarea 
                    value={newProject.description} 
                    onChange={e => setNewProject({...newProject, description: e.target.value})}
                    placeholder="Brief description of the prototype's mission..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <label className="text-sm font-medium font-mono text-muted-foreground">DOMAIN</label>
                    <select 
                      className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background font-mono"
                      value={newProject.domain}
                      onChange={e => setNewProject({...newProject, domain: e.target.value as any})}
                    >
                      {Object.values(ProjectDomain).map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium font-mono text-muted-foreground">AI_TOOL</label>
                    <select 
                      className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background font-mono"
                      value={newProject.aiTool}
                      onChange={e => setNewProject({...newProject, aiTool: e.target.value as any})}
                    >
                      {Object.values(ProjectAiTool).map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleCreate} disabled={!newProject.name || createProject.isPending} className="w-full">
                  {createProject.isPending ? "INITIALIZING..." : "DEPLOY PROTOTYPE"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex items-center gap-4 bg-card/40 p-2 rounded-lg border border-border/50 backdrop-blur-sm">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <Input 
              placeholder="Search active missions..." 
              className="pl-10 border-0 bg-transparent focus-visible:ring-0 shadow-none font-mono"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="w-px h-6 bg-border mx-2"></div>
          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground font-mono">
            <Filter size={16} /> Filter
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3].map(i => (
              <div key={i} className="h-48 bg-card/50 animate-pulse rounded-lg border border-border"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
            {filteredProjects?.map((project, i) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link href={`/projects/${project.id}`}>
                  <Card className="h-full cursor-pointer hover:border-primary/50 transition-colors group bg-card/40 backdrop-blur-sm border-border/80">
                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider font-mono border ${domainColors[project.domain]}`}>
                          {project.domain.replace('_', ' ')}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-mono">
                          <span className={`w-2 h-2 rounded-full ${project.status === 'in_progress' ? 'bg-primary animate-pulse' : project.status === 'completed' ? 'bg-accent' : 'bg-gray-500'}`}></span>
                          <span className={statusColors[project.status]}>{project.status.toUpperCase()}</span>
                        </div>
                      </div>
                      <CardTitle className="text-xl group-hover:text-primary transition-colors">{project.name}</CardTitle>
                      <CardDescription className="line-clamp-2 h-10 text-sm mt-2">
                        {project.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between mt-2 pt-4 border-t border-border/50">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground font-mono px-2 py-1 bg-background rounded">
                            {project.aiTool}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-mono bg-primary/10 text-primary px-2 py-1 rounded">
                          <Zap size={12} className={project.vibeScore > 80 ? "fill-primary" : ""} />
                          {project.vibeScore} VIBE
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
