import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Settings, Key, Shield, Zap } from "lucide-react";

export default function SettingsPage() {
  return (
    <Layout>
      <div className="p-8 max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">System Configuration</h1>
          <p className="text-muted-foreground font-mono text-sm">Manage API keys, integrations, and global parameters.</p>
        </div>

        <div className="space-y-6">
          <Card className="bg-card/40 backdrop-blur-sm border-border/80">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Key size={18} className="text-primary" />
                AI Model Providers
              </CardTitle>
              <CardDescription>Configure API keys for external intelligence providers.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <label className="text-sm font-medium font-mono text-muted-foreground">OPENAI_API_KEY</label>
                <div className="flex gap-2">
                  <Input type="password" value="sk-••••••••••••••••••••••••••••" readOnly className="font-mono" />
                  <Button variant="outline">UPDATE</Button>
                </div>
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium font-mono text-muted-foreground">ANTHROPIC_API_KEY</label>
                <div className="flex gap-2">
                  <Input type="password" placeholder="Enter API Key..." className="font-mono" />
                  <Button>SAVE</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/40 backdrop-blur-sm border-border/80">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Shield size={18} className="text-accent" />
                Security Policies
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-background/50 border border-border/50">
                <div>
                  <h4 className="font-medium text-sm">Data Residency Enforcement</h4>
                  <p className="text-xs text-muted-foreground">Ensure all payloads remain in US-East-1</p>
                </div>
                <div className="w-12 h-6 bg-accent/20 rounded-full relative cursor-not-allowed">
                  <div className="absolute right-1 top-1 w-4 h-4 bg-accent rounded-full shadow-[0_0_10px_rgba(0,255,100,0.5)]"></div>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-background/50 border border-border/50">
                <div>
                  <h4 className="font-medium text-sm">Strict PII Scrubbing</h4>
                  <p className="text-xs text-muted-foreground">Anonymize payloads before model transit</p>
                </div>
                <div className="w-12 h-6 bg-accent/20 rounded-full relative cursor-not-allowed">
                  <div className="absolute right-1 top-1 w-4 h-4 bg-accent rounded-full shadow-[0_0_10px_rgba(0,255,100,0.5)]"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
