import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/layout";
import { useListDocuments, useCreateDocument, useGetDocument, useDeleteDocument, DocumentStatus, useSearchDocuments, getSearchDocumentsQueryKey, getListDocumentsQueryKey, getGetDocumentQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Search, Plus, FileText, Database, CheckCircle2, Clock, AlertCircle, Trash2, X, Tag, Layers } from "lucide-react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";

const statusConfig = {
  pending: { icon: Clock, color: "text-yellow-500", bg: "bg-yellow-500/10 border-yellow-500/20" },
  processed: { icon: CheckCircle2, color: "text-accent", bg: "bg-accent/10 border-accent/20" },
  failed: { icon: AlertCircle, color: "text-destructive", bg: "bg-destructive/10 border-destructive/20" },
};

export default function KnowledgeBase() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isIngestOpen, setIsIngestOpen] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<number | null>(null);
  const [newDoc, setNewDoc] = useState({ title: "", content: "", tags: "" });

  const queryClient = useQueryClient();
  const { data: documents, isLoading } = useListDocuments();
  const { data: searchResults, isLoading: searchLoading } = useSearchDocuments(
    { q: debouncedSearch },
    { query: { enabled: debouncedSearch.length > 2, queryKey: getSearchDocumentsQueryKey({ q: debouncedSearch }) } }
  );
  const { data: selectedDoc, isLoading: docLoading } = useGetDocument(
    selectedDocId!,
    { query: { enabled: !!selectedDocId, queryKey: getGetDocumentQueryKey(selectedDocId!) } }
  );
  const createDocument = useCreateDocument();
  const deleteDocument = useDeleteDocument();

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleCreate = () => {
    createDocument.mutate(
      {
        data: {
          title: newDoc.title,
          content: newDoc.content,
          tags: newDoc.tags.split(",").map((t) => t.trim()).filter(Boolean),
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
          setIsIngestOpen(false);
          setNewDoc({ title: "", content: "", tags: "" });
        },
      }
    );
  };

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteDocument.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
          if (selectedDocId === id) setSelectedDocId(null);
        },
      }
    );
  };

  const displayDocs =
    debouncedSearch.length > 2
      ? searchResults?.map((r) => ({
          ...r,
          status: DocumentStatus.processed,
          chunkCount: 0,
          createdAt: new Date().toISOString(),
          tags: [],
        }))
      : documents;

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto space-y-6 h-full flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-end flex-shrink-0">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-1">Vector Knowledge Base</h1>
            <p className="text-muted-foreground font-mono text-sm">Indexed intelligence and context for AI workflows.</p>
          </div>
          <Dialog open={isIngestOpen} onOpenChange={setIsIngestOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-accent text-accent-foreground hover:bg-accent/90 shadow-[0_0_15px_rgba(0,255,100,0.2)]">
                <Plus size={16} /> INGEST DOCUMENT
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] flex flex-col">
              <DialogHeader className="flex-shrink-0">
                <DialogTitle className="font-mono text-accent">DOCUMENT_INGESTION_PROTOCOL</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4 overflow-y-auto flex-1">
                <div className="grid gap-2">
                  <label className="text-sm font-medium font-mono text-muted-foreground">TITLE</label>
                  <Input
                    value={newDoc.title}
                    onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
                    placeholder="e.g. Q3 Security Posture"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium font-mono text-muted-foreground">CONTENT_PAYLOAD</label>
                  <Textarea
                    value={newDoc.content}
                    onChange={(e) => setNewDoc({ ...newDoc, content: e.target.value })}
                    className="h-32 resize-none"
                    placeholder="Paste raw text content here..."
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium font-mono text-muted-foreground">TAGS (comma-separated)</label>
                  <Input
                    value={newDoc.tags}
                    onChange={(e) => setNewDoc({ ...newDoc, tags: e.target.value })}
                    placeholder="security, compliance, audit"
                  />
                </div>
              </div>
              <DialogFooter className="flex-shrink-0 pt-2">
                <Button
                  onClick={handleCreate}
                  disabled={!newDoc.title || !newDoc.content || createDocument.isPending}
                  className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                >
                  {createDocument.isPending ? "PROCESSING..." : "BEGIN INGESTION"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search */}
        <div className="relative flex-shrink-0">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="text-muted-foreground" size={20} />
          </div>
          <Input
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (e.target.value === "") setDebouncedSearch("");
            }}
            placeholder="Search across all indexed documents..."
            className="h-12 pl-12 bg-card/60 border-border/80 focus-visible:ring-accent"
          />
          {searchLoading && (
            <div className="absolute right-4 top-3.5 w-5 h-5 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
          )}
        </div>

        {/* Two-panel layout when a doc is selected */}
        <div className={`flex-1 flex gap-4 min-h-0 ${selectedDocId ? "flex-row" : "flex-col"}`}>
          {/* Document list */}
          <div className={`bg-card/30 border border-border/50 rounded-xl overflow-hidden backdrop-blur-sm flex flex-col ${selectedDocId ? "w-1/2" : "flex-1"}`}>
            <div className="grid grid-cols-12 gap-4 p-4 border-b border-border/50 bg-background/50 font-mono text-xs text-muted-foreground uppercase tracking-wider flex-shrink-0">
              <div className="col-span-5">Document</div>
              <div className="col-span-3 hidden md:block">Tags</div>
              <div className="col-span-2 text-center">Status</div>
              <div className="col-span-2 text-right">Added</div>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {isLoading ? (
                <div className="p-8 text-center text-accent font-mono animate-pulse text-sm">LOADING_KNOWLEDGE_GRAPH...</div>
              ) : displayDocs?.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                  <Database size={32} className="opacity-20 mb-4" />
                  <p className="font-mono text-sm">NO_DATA_FOUND</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {displayDocs?.map((doc: any) => {
                    const status = statusConfig[doc.status as keyof typeof statusConfig] || statusConfig.processed;
                    const StatusIcon = status.icon;
                    const isSelected = selectedDocId === doc.id;
                    return (
                      <div
                        key={doc.id}
                        onClick={() => setSelectedDocId(isSelected ? null : doc.id)}
                        className={`grid grid-cols-12 gap-4 p-3 items-center rounded-lg border transition-colors cursor-pointer group
                          ${isSelected
                            ? "bg-accent/10 border-accent/40"
                            : "border-transparent hover:bg-white/5 hover:border-border"
                          }`}
                      >
                        <div className="col-span-5 flex items-center gap-3 min-w-0">
                          <div className={`p-2 rounded border flex-shrink-0 transition-colors ${isSelected ? "bg-accent/20 border-accent/40 text-accent" : "bg-background border-border text-muted-foreground group-hover:text-accent"}`}>
                            <FileText size={14} />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-sm truncate">{doc.title}</p>
                            {doc.excerpt && (
                              <p className="text-xs text-muted-foreground truncate mt-0.5">{doc.excerpt}</p>
                            )}
                          </div>
                        </div>
                        <div className="col-span-3 hidden md:flex items-center gap-1.5 flex-wrap min-w-0">
                          {doc.tags?.slice(0, 2).map((tag: string) => (
                            <span key={tag} className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-muted-foreground truncate">
                              {tag}
                            </span>
                          ))}
                        </div>
                        <div className="col-span-2 flex justify-center">
                          <div className={`flex items-center gap-1 px-2 py-1 rounded border ${status.bg} ${status.color} text-[10px] font-mono uppercase`}>
                            <StatusIcon size={10} />
                            {doc.status}
                          </div>
                        </div>
                        <div className="col-span-2 flex items-center justify-end gap-2">
                          <span className="font-mono text-xs text-muted-foreground hidden group-hover:hidden">
                            {doc.createdAt ? format(new Date(doc.createdAt), "MMM dd") : "—"}
                          </span>
                          <button
                            onClick={(e) => handleDelete(doc.id, e)}
                            className="opacity-0 group-hover:opacity-100 p-1 rounded text-muted-foreground hover:text-destructive transition-all"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Document detail panel */}
          {selectedDocId && (
            <div className="w-1/2 bg-card/30 border border-border/50 rounded-xl overflow-hidden backdrop-blur-sm flex flex-col">
              {docLoading ? (
                <div className="flex-1 flex items-center justify-center text-accent font-mono animate-pulse text-sm">
                  DECRYPTING_PAYLOAD...
                </div>
              ) : selectedDoc ? (
                <>
                  <div className="p-4 border-b border-border/50 bg-background/50 flex items-start justify-between flex-shrink-0">
                    <div className="min-w-0 flex-1">
                      <h2 className="font-semibold text-sm truncate">{selectedDoc.title}</h2>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        <span className="font-mono text-xs text-muted-foreground flex items-center gap-1">
                          <Layers size={10} /> {selectedDoc.chunkCount} chunk{selectedDoc.chunkCount !== 1 ? "s" : ""}
                        </span>
                        <span className="font-mono text-xs text-muted-foreground">
                          {selectedDoc.createdAt ? format(new Date(selectedDoc.createdAt), "MMM dd, yyyy") : ""}
                        </span>
                      </div>
                      {selectedDoc.tags && selectedDoc.tags.length > 0 && (
                        <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                          <Tag size={10} className="text-muted-foreground" />
                          {selectedDoc.tags.map((tag: string) => (
                            <span key={tag} className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-muted-foreground">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => setSelectedDocId(null)}
                      className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-white/10 transition-colors flex-shrink-0 ml-2"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4">
                    <pre className="text-sm text-foreground/90 whitespace-pre-wrap font-sans leading-relaxed">
                      {selectedDoc.content}
                    </pre>
                  </div>
                </>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
