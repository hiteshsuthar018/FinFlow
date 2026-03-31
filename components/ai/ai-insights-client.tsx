"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Sparkles, AlertTriangle, CheckCircle2, Lightbulb, Info,
  TrendingUp, RefreshCw, KeyRound, Loader2
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";

interface Insight {
  type: "warning" | "success" | "tip" | "info";
  title: string;
  message: string;
}

interface BudgetCategory {
  amount: number;
  percentage: number;
  items: string[];
}

interface AIData {
  insights: Insight[];
  budgetPlan: {
    needs: BudgetCategory;
    wants: BudgetCategory;
    savings: BudgetCategory;
  };
  monthlyPlan: string;
  savingsPotential: number;
  healthScore: number;
}

const insightConfig = {
  warning: { icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/20", badgeVariant: "warning" as const },
  success: { icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10 border-emerald-500/20", badgeVariant: "success" as const },
  tip: { icon: Lightbulb, color: "text-blue-500", bg: "bg-blue-500/10 border-blue-500/20", badgeVariant: "secondary" as const },
  info: { icon: Info, color: "text-primary", bg: "bg-primary/10 border-primary/20", badgeVariant: "default" as const },
};

function HealthScoreRing({ score }: { score: number }) {
  const color = score >= 70 ? "#22c55e" : score >= 40 ? "#f59e0b" : "#ef4444";
  const label = score >= 70 ? "Excellent" : score >= 40 ? "Fair" : "Needs Work";
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-28 h-28">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8"
            className="text-muted" />
          <circle cx="50" cy="50" r="42" fill="none" stroke={color} strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 42}`}
            strokeDashoffset={`${2 * Math.PI * 42 * (1 - score / 100)}`}
            style={{ transition: "stroke-dashoffset 1s ease-out" }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-display font-bold font-numeric">{score}</span>
          <span className="text-[10px] text-muted-foreground">/ 100</span>
        </div>
      </div>
      <span className="text-sm font-medium" style={{ color }}>{label}</span>
    </div>
  );
}

export default function AIInsightsClient() {
  const [data, setData] = useState<AIData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generateInsights() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/insights", { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to generate insights");
      setData(json);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-bold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" />
            AI Insights
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">Powered by Google Gemini</p>
        </div>
        <Button onClick={generateInsights} disabled={loading} className="gap-2 shadow-sm shadow-primary/20">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          {data ? "Refresh" : "Analyze"}
        </Button>
      </div>

      {/* Empty state */}
      {!data && !loading && !error && (
        <Card className="border-dashed border-2">
          <CardContent className="py-16 flex flex-col items-center gap-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold">Get AI-Powered Insights</h3>
              <p className="text-muted-foreground text-sm mt-1 max-w-sm">
                Analyze your spending patterns and receive personalized recommendations to improve your financial health.
              </p>
            </div>
            <Button onClick={generateInsights} size="lg" className="shadow-sm shadow-primary/20">
              <Sparkles className="w-4 h-4 mr-2" /> Generate Insights
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Loading */}
      {loading && (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="pt-5 pb-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-sm text-destructive">Failed to generate insights</p>
                <p className="text-sm text-muted-foreground mt-1">{error}</p>
                {error.toLowerCase().includes("api key") && (
                  <Link href="/settings">
                    <Button size="sm" variant="outline" className="mt-3 gap-2">
                      <KeyRound className="w-3.5 h-3.5" /> Update API Key in Settings
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {data && !loading && (
        <div className="space-y-5">
          {/* Health score + savings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Financial Health Score</CardTitle>
              </CardHeader>
              <CardContent className="flex justify-center pb-5">
                <HealthScoreRing score={data.healthScore} />
              </CardContent>
            </Card>

            <Card className="border-emerald-500/20 bg-emerald-500/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  Savings Potential
                </CardTitle>
              </CardHeader>
              <CardContent className="pb-5">
                <p className="text-4xl font-display font-bold font-numeric text-emerald-500 mt-2">
                  {formatCurrency(data.savingsPotential)}
                </p>
                <p className="text-sm text-muted-foreground mt-1">possible to save this month</p>

                <div className="mt-4 p-3 bg-background/50 rounded-lg border border-border/50">
                  <p className="text-xs text-muted-foreground leading-relaxed">{data.monthlyPlan}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Insights */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Smart Insights</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.insights.map((insight, i) => {
                const cfg = insightConfig[insight.type];
                const Icon = cfg.icon;
                return (
                  <div key={i} className={`flex gap-3 p-4 rounded-xl border ${cfg.bg}`}>
                    <Icon className={`w-4 h-4 ${cfg.color} mt-0.5 shrink-0`} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold">{insight.title}</p>
                        <Badge variant={cfg.badgeVariant} className="text-xs capitalize h-4">
                          {insight.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{insight.message}</p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Budget plan */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recommended Budget Plan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { key: "needs", label: "Needs (Essentials)", color: "bg-blue-500", textColor: "text-blue-500" },
                { key: "wants", label: "Wants (Lifestyle)", color: "bg-purple-500", textColor: "text-purple-500" },
                { key: "savings", label: "Savings & Emergency", color: "bg-emerald-500", textColor: "text-emerald-500" },
              ].map(({ key, label, color, textColor }) => {
                const cat = data.budgetPlan[key as keyof typeof data.budgetPlan];
                return (
                  <div key={key}>
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="text-sm font-medium">{label}</p>
                        <p className="text-xs text-muted-foreground">{cat.items.join(", ")}</p>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-semibold font-numeric ${textColor}`}>
                          {formatCurrency(cat.amount)}
                        </p>
                        <p className="text-xs text-muted-foreground">{cat.percentage}%</p>
                      </div>
                    </div>
                    <Progress
                      value={cat.percentage}
                      className={`h-2 [&>div]:${color}`}
                    />
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
