import { useState, useEffect, useRef } from "react";
import { Layout } from "@/components/layout/layout";
import { useListChatSessions, useGetChatSession, useCreateChatSession, useSendMessage, useListProjects, getGetChatSessionQueryKey } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MessageSquare, Plus, Send, Bot, User, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import ReactMarkdown from 'react-markdown';

export default function Chat() {
  const [activeSessionId, setActiveSessionId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const { data: sessions } = useListChatSessions();
  const { data: projects } = useListProjects();
  const { data: activeSession, isLoading: sessionLoading } = useGetChatSession(activeSessionId!, { query: { enabled: !!activeSessionId, queryKey: getGetChatSessionQueryKey(activeSessionId!) } });
  
  const createSession = useCreateChatSession();
  const sendMessage = useSendMessage();

  useEffect(() => {
    if (sessions && sessions.length > 0 && !activeSessionId) {
      setActiveSessionId(sessions[0].id);
    }
  }, [sessions, activeSessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeSession?.messages, sendMessage.isPending]);

  const handleNewSession = () => {
    createSession.mutate({
      data: {
        title: `Session ${Math.floor(Math.random() * 1000)}`,
      }
    }, {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: ["/api/chat/sessions"] });
        setActiveSessionId(data.id);
      },
      onError: () => {
        setInput(prev => prev);
      }
    });
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeSessionId) return;

    const messageContent = input;
    setInput("");

    sendMessage.mutate({
      id: activeSessionId,
      data: { content: messageContent }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetChatSessionQueryKey(activeSessionId!) });
        queryClient.invalidateQueries({ queryKey: ["/api/chat/sessions"] });
      },
      onError: () => {
        // Restore input so user can retry
        setInput(messageContent);
      }
    });
  };

  return (
    <Layout>
      <div className="flex h-full">
        {/* Sidebar */}
        <div className="w-80 border-r border-border bg-card/30 flex flex-col h-full">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h2 className="font-mono text-sm tracking-widest text-muted-foreground uppercase flex items-center gap-2">
              <MessageSquare size={14} /> Sessions
            </h2>
            <Button size="icon" variant="ghost" onClick={handleNewSession} disabled={createSession.isPending} className="h-8 w-8 text-primary">
              <Plus size={16} />
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {sessions?.map(session => (
              <button
                key={session.id}
                onClick={() => setActiveSessionId(session.id)}
                className={cn(
                  "w-full text-left px-3 py-3 rounded-md text-sm transition-all flex flex-col gap-1 font-medium",
                  activeSessionId === session.id 
                    ? "bg-secondary/10 border border-secondary/30 text-secondary shadow-[inset_2px_0_0_0_hsl(var(--secondary))]" 
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                )}
              >
                <span className="truncate block">{session.title}</span>
                {session.projectId && (
                  <span className="text-[10px] font-mono text-muted-foreground truncate uppercase">
                    PROJ: {projects?.find(p => p.id === session.projectId)?.name || session.projectId}
                  </span>
                )}
              </button>
            ))}
            {sessions?.length === 0 && (
              <div className="text-center p-4 text-xs font-mono text-muted-foreground">
                NO SESSIONS FOUND
              </div>
            )}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col h-full relative bg-background/50">
          {!activeSessionId ? (
            <div className="flex-1 flex items-center justify-center flex-col gap-4">
              <MessageSquare size={48} className="text-muted-foreground/30" />
              <p className="font-mono text-muted-foreground text-sm">SELECT OR START A SESSION</p>
            </div>
          ) : sessionLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="font-mono text-secondary animate-pulse">CONNECTING_TO_MODEL...</div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="h-14 border-b border-border flex items-center px-6 bg-card/50 backdrop-blur-md sticky top-0 z-10">
                <h3 className="font-semibold text-sm">{activeSession?.title}</h3>
                <div className="ml-auto flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
                  <span className="text-[10px] font-mono text-secondary tracking-widest">MODEL_READY</span>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {activeSession?.messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-muted-foreground font-mono text-sm opacity-50">
                    AWAITING_INPUT
                  </div>
                ) : (
                  activeSession?.messages.map(msg => (
                    <div key={msg.id} className={cn(
                      "flex gap-4 max-w-4xl mx-auto",
                      msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                    )}>
                      <div className={cn(
                        "w-8 h-8 rounded flex items-center justify-center shrink-0 shadow-sm",
                        msg.role === 'user' ? "bg-primary/20 text-primary border border-primary/30" : "bg-secondary/20 text-secondary border border-secondary/30"
                      )}>
                        {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                      </div>
                      <div className={cn(
                        "p-4 rounded-lg text-sm leading-relaxed",
                        msg.role === 'user' 
                          ? "bg-primary/5 border border-primary/20 text-foreground" 
                          : "bg-card border border-border/50 shadow-sm text-foreground prose prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-black/50 prose-pre:border prose-pre:border-border"
                      )}>
                        {msg.role === 'user' ? (
                          msg.content
                        ) : (
                          <div className="overflow-hidden">
                            {msg.content}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
                {sendMessage.isPending && (
                  <div className="flex gap-4 max-w-4xl mx-auto">
                    <div className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-secondary/20 text-secondary border border-secondary/30">
                      <Bot size={16} />
                    </div>
                    <div className="p-4 rounded-lg bg-card border border-border/50 text-muted-foreground font-mono text-xs flex items-center gap-2">
                      <Loader2 size={12} className="animate-spin text-secondary" /> 
                      GENERATING_RESPONSE...
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-4 bg-background border-t border-border">
                <form onSubmit={handleSend} className="max-w-4xl mx-auto relative flex items-center">
                  <Input 
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder="Message the agent..." 
                    className="pr-12 h-14 bg-card/50 border-border shadow-inner text-base font-sans rounded-xl focus-visible:border-secondary focus-visible:ring-secondary/20"
                    disabled={sendMessage.isPending}
                  />
                  <Button 
                    type="submit" 
                    size="icon" 
                    className="absolute right-2 h-10 w-10 bg-secondary text-secondary-foreground hover:bg-secondary/90 shadow-[0_0_15px_rgba(150,0,255,0.3)] rounded-lg"
                    disabled={!input.trim() || sendMessage.isPending}
                  >
                    <Send size={16} className={cn(sendMessage.isPending && "opacity-0")} />
                    {sendMessage.isPending && <Loader2 size={16} className="absolute animate-spin" />}
                  </Button>
                </form>
                <div className="text-center mt-2">
                  <span className="text-[10px] text-muted-foreground font-mono uppercase">Shift + Enter to add a new line</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
