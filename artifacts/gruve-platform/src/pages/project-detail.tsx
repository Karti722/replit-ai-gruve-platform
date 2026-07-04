import { Layout } from "@/components/layout/layout";
import { useParams } from "wouter";
import { useGetProject, useListChatSessions, getGetProjectQueryKey, getListChatSessionsQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, Activity, MessageSquare, Terminal, Link as LinkIcon, Database, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

export default function ProjectDetail() {
  const { id } = useParams();
  const projectId = id ? parseInt(id, 10) : undefined;
  
  const { data: project, isLoading } = useGetProject(projectId!, { query: { enabled: !!projectId, queryKey: getGetProjectQueryKey(projectId!) } });
  const { data: chats } = useListChatSessions({ projectId: projectId! }, { query: { enabled: !!projectId, queryKey: getListChatSessionsQueryKey({ projectId: projectId! }) } });

  if (isLoading || !project) {
    return (
      <Layout>
        <div className="p-8 flex items-center justify-center h-full">
          <div className="font-mono text-primary animate-pulse">LOADING_PROJECT_DATA...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <Link href="/projects" className="p-2 hover:bg-white/5 rounded-md text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
              <Badge variant="outline" className="font-mono uppercase bg-background">{project.status}</Badge>
            </div>
            <p className="text-muted-foreground font-mono text-sm">ID: {project.id.toString().padStart(4, '0')} // DOMAIN: {project.domain.toUpperCase()}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="bg-card/40 backdrop-blur-sm border-border/80">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Terminal size={18} className="text-primary" />
                  Mission Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-muted-foreground leading-relaxed">
                  {project.description}
                </div>
                
                <div>
                  <h4 className="text-xs font-mono text-muted-foreground uppercase mb-3">Tech Stack & Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {project.stackTags?.map(tag => (
                      <Badge key={tag} variant="secondary" className="font-mono text-xs">{tag}</Badge>
                    ))}
                    {!project.stackTags?.length && <span className="text-sm font-mono text-muted-foreground italic">No tags assigned</span>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
                  <div>
                    <h4 className="text-xs font-mono text-muted-foreground uppercase mb-1">AI Tooling</h4>
                    <p className="font-mono text-sm">{project.aiTool}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-mono text-muted-foreground uppercase mb-1">Last Updated</h4>
                    <p className="font-mono text-sm">{format(new Date(project.updatedAt), 'MMM dd, yyyy HH:mm')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/40 backdrop-blur-sm border-border/80">
              <CardHeader>
                <CardTitle className="text-lg flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <MessageSquare size={18} className="text-secondary" />
                    Linked AI Sessions
                  </span>
                  <Link href="/chat">
                    <Button variant="outline" size="sm" className="h-8 font-mono text-xs">NEW SESSION</Button>
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {chats?.length ? (
                  <div className="space-y-3">
                    {chats.map(chat => (
                      <Link key={chat.id} href="/chat">
                        <div className="flex items-center justify-between p-3 rounded-md bg-background/50 border border-border/50 hover:border-secondary/50 transition-colors cursor-pointer group">
                          <div>
                            <p className="font-medium text-sm group-hover:text-secondary transition-colors">{chat.title}</p>
                            <p className="text-xs text-muted-foreground font-mono mt-1">{format(new Date(chat.createdAt), 'MMM dd')} • {chat.messageCount} messages</p>
                          </div>
                          <LinkIcon size={16} className="text-muted-foreground group-hover:text-secondary opacity-0 group-hover:opacity-100 transition-all" />
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground font-mono text-sm">
                    NO ACTIVE SESSIONS LINKED
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-8">
            <Card className="bg-primary/5 border-primary/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
              <CardContent className="p-6 relative z-10 flex flex-col items-center justify-center text-center space-y-2">
                <Zap size={32} className={project.vibeScore > 80 ? "text-primary fill-primary" : "text-primary"} />
                <h3 className="font-mono text-sm text-primary uppercase tracking-widest mt-2">Vibe Score</h3>
                <div className="text-6xl font-bold tracking-tighter tabular-nums">{project.vibeScore}</div>
                <p className="text-xs text-muted-foreground mt-2">Overall momentum and code health</p>
              </CardContent>
            </Card>

            <Card className="bg-card/40 backdrop-blur-sm border-border/80">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Database size={18} className="text-accent" />
                  Related Knowledge
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground font-mono text-sm">
                  <Database className="mx-auto mb-2 opacity-20" size={24} />
                  NO DOCUMENTS LINKED
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
