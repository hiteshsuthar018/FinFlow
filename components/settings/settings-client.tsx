"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Settings, KeyRound, Wallet, Trash2, Save,
  Eye, EyeOff, AlertTriangle, Loader2, CheckCircle2
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/utils";

interface SettingsData {
  salary: number;
  geminiKey: string | null;
  currency: string;
}

export default function SettingsClient() {
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [salary, setSalary] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingSalary, setSavingSalary] = useState(false);
  const [savingKey, setSavingKey] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetConfirm, setResetConfirm] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          setSettings(data.settings);
          setSalary(data.settings.salary.toString());
          setApiKey(data.settings.geminiKey || "");
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function saveSalary() {
    const val = parseFloat(salary);
    if (!val || val <= 0) {
      toast({ title: "Invalid salary", variant: "destructive" });
      return;
    }
    setSavingSalary(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ salary: val }),
      });
      if (!res.ok) throw new Error("Failed to save");
      const data = await res.json();
      setSettings(data.settings);
      toast({ title: "Salary updated!", description: `Now set to ${formatCurrency(val)}`, variant: "default" });
    } catch {
      toast({ title: "Failed to update salary", variant: "destructive" });
    } finally {
      setSavingSalary(false);
    }
  }

  async function saveApiKey() {
    setSavingKey(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ geminiKey: apiKey }),
      });
      if (!res.ok) throw new Error("Failed to save");
      const data = await res.json();
      setSettings(data.settings);
      toast({ title: "API key saved!", description: "AI features are now enabled" });
    } catch {
      toast({ title: "Failed to update API key", variant: "destructive" });
    } finally {
      setSavingKey(false);
    }
  }

  async function handleReset() {
    if (resetConfirm !== "RESET") {
      toast({ title: "Type RESET to confirm", variant: "destructive" });
      return;
    }
    setResetting(true);
    try {
      const res = await fetch("/api/settings/reset", { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to reset");
      toast({ title: "All data cleared", description: "Your expenses and income have been deleted" });
      setResetConfirm("");
    } catch {
      toast({ title: "Failed to reset data", variant: "destructive" });
    } finally {
      setResetting(false);
    }
  }

  if (loading) return <SettingsSkeleton />;

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="font-display text-2xl lg:text-3xl font-bold flex items-center gap-2">
          <Settings className="w-6 h-6" />
          Settings
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">Manage your preferences and configurations</p>
      </div>

      {/* Salary settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Wallet className="w-4 h-4 text-primary" />
            Monthly Income
          </CardTitle>
          <CardDescription>
            Your stipend or salary used for budget calculations across the app
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {settings && (
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="text-sm text-muted-foreground">
                Current: <span className="font-semibold text-foreground">{formatCurrency(settings.salary)}</span> / month
              </span>
            </div>
          )}
          <div className="flex gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium text-sm">₹</span>
              <Input
                type="number"
                placeholder="11250"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                className="pl-7"
                min="1"
              />
            </div>
            <Button onClick={saveSalary} disabled={savingSalary} className="gap-2 shrink-0">
              {savingSalary ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* API Key settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-primary" />
            Gemini AI API Key
          </CardTitle>
          <CardDescription>
            Required for AI-powered financial insights. Get your free key at{" "}
            <a href="https://aistudio.google.com" target="_blank" rel="noopener noreferrer"
              className="text-primary hover:underline">
              aistudio.google.com
            </a>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {settings?.geminiKey && (
            <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="text-sm text-emerald-600 dark:text-emerald-400">
                API key is configured and active
              </span>
            </div>
          )}
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Input
                type={showKey ? "text" : "password"}
                placeholder="AIzaSy..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="pr-10 font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <Button onClick={saveApiKey} disabled={savingKey || !apiKey} className="gap-2 shrink-0">
              {savingKey ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Your API key is stored securely and only used to generate insights. It is never shared.
          </p>
        </CardContent>
      </Card>

      {/* App info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">About</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <div className="flex justify-between">
            <span>App Version</span>
            <span className="text-foreground font-medium">1.0.0</span>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span>Database</span>
            <span className="text-foreground font-medium">PostgreSQL (Neon)</span>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span>AI Model</span>
            <span className="text-foreground font-medium">Gemini 1.5 Flash</span>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span>Currency</span>
            <span className="text-foreground font-medium">INR (₹)</span>
          </div>
        </CardContent>
      </Card>

      {/* Danger zone */}
      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2 text-destructive">
            <AlertTriangle className="w-4 h-4" />
            Danger Zone
          </CardTitle>
          <CardDescription>
            Permanently delete all your expenses and income data. This cannot be undone.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="p-3 bg-destructive/5 border border-destructive/20 rounded-lg">
            <p className="text-sm text-muted-foreground mb-3">
              Type <span className="font-mono font-semibold text-destructive">RESET</span> to confirm deletion of all data.
            </p>
            <div className="flex gap-3">
              <Input
                placeholder="Type RESET here"
                value={resetConfirm}
                onChange={(e) => setResetConfirm(e.target.value)}
                className="font-mono border-destructive/30 focus-visible:ring-destructive"
              />
              <Button
                variant="destructive"
                onClick={handleReset}
                disabled={resetting || resetConfirm !== "RESET"}
                className="shrink-0 gap-2"
              >
                {resetting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                Reset All
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div className="space-y-6 max-w-2xl animate-pulse">
      <div className="h-8 w-36 bg-muted rounded-lg" />
      {[1, 2, 3].map((i) => <div key={i} className="h-40 bg-muted rounded-xl" />)}
    </div>
  );
}
