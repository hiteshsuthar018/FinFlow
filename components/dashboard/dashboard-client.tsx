"use client";
import { useEffect, useState, useCallback } from "react";
import { formatCurrency, formatShortDate, CATEGORY_CONFIG } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  TrendingUp, TrendingDown, Wallet, PiggyBank,
  RefreshCw, Plus, ArrowRight, Flame
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts";
import Link from "next/link";
import AddExpenseDialog from "@/components/expenses/add-expense-dialog";
import { useTheme } from "next-themes";

interface DashboardData {
  totalIncome: number;
  totalExpenses: number;
  remaining: number;
  expenses: { id: string; amount: number; category: string; description: string; date: string }[];
  categoryBreakdown: { category: string; amount: number; percentage: number; count: number }[];
  monthlyTrend: { month: string; income: number; expenses: number }[];
  settings: { salary: number; currency: string };
}

const COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#a855f7", "#6b7280"];

export default function DashboardClient() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard");
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) return <DashboardSkeleton />;
  if (!data) return <div className="text-center py-20 text-muted-foreground">Failed to load dashboard</div>;

  const spendingPercent = data.totalIncome > 0
    ? Math.min(100, Math.round((data.totalExpenses / data.totalIncome) * 100))
    : 0;
  const isOverspent = data.remaining < 0;
  const now = new Date();
  const monthName = now.toLocaleString("en-IN", { month: "long", year: "numeric" });

  const pieData = data.categoryBreakdown.map((c, i) => ({
    name: CATEGORY_CONFIG[c.category as keyof typeof CATEGORY_CONFIG]?.label || c.category,
    value: c.amount,
    color: COLORS[i % COLORS.length],
    icon: CATEGORY_CONFIG[c.category as keyof typeof CATEGORY_CONFIG]?.icon || "📦",
  }));

  const gridColor = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
  const textColor = isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)";

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{monthName}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={fetchData} className="shrink-0">
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button onClick={() => setAddOpen(true)} className="gap-2 shadow-sm shadow-primary/20">
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Expense</span>
          </Button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Monthly Income"
          value={formatCurrency(data.totalIncome)}
          icon={<TrendingUp className="w-4 h-4" />}
          color="text-emerald-500"
          bg="bg-emerald-500/10"
          sub="Fixed stipend"
        />
        <StatCard
          label="Total Expenses"
          value={formatCurrency(data.totalExpenses)}
          icon={<TrendingDown className="w-4 h-4" />}
          color="text-rose-500"
          bg="bg-rose-500/10"
          sub={`${spendingPercent}% of income`}
          badge={spendingPercent > 80 ? { label: "High", variant: "warning" } : undefined}
        />
        <StatCard
          label={isOverspent ? "Overspent" : "Remaining"}
          value={formatCurrency(Math.abs(data.remaining))}
          icon={isOverspent ? <Flame className="w-4 h-4" /> : <PiggyBank className="w-4 h-4" />}
          color={isOverspent ? "text-rose-500" : "text-primary"}
          bg={isOverspent ? "bg-rose-500/10" : "bg-primary/10"}
          sub={isOverspent ? "Over budget!" : "Available to spend"}
          badge={isOverspent ? { label: "Over Budget", variant: "destructive" } : undefined}
        />
      </div>

      {/* Spending progress */}
      <Card>
        <CardContent className="pt-5 pb-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-medium">Budget Used</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {formatCurrency(data.totalExpenses)} of {formatCurrency(data.totalIncome)}
              </p>
            </div>
            <span className={`text-2xl font-display font-bold font-numeric ${isOverspent ? "text-rose-500" : "text-primary"}`}>
              {spendingPercent}%
            </span>
          </div>
          <Progress
            value={spendingPercent}
            className={`h-3 ${isOverspent ? "[&>div]:bg-rose-500" : ""}`}
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-2">
            <span>₹0</span>
            <span>{formatCurrency(data.totalIncome)}</span>
          </div>
        </CardContent>
      </Card>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Monthly trend */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Monthly Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.monthlyTrend} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: textColor }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: textColor }} tickLine={false} axisLine={false}
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ background: isDark ? "#1a1a2e" : "#fff", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }}
                  formatter={(v: number) => [formatCurrency(v), ""]}
                />
                <Bar dataKey="income" fill="#6366f1" radius={[4, 4, 0, 0]} opacity={0.3} name="Income" />
                <Bar dataKey="expenses" fill="#6366f1" radius={[4, 4, 0, 0]} name="Expenses" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category pie */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Spending by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {pieData.length === 0 ? (
              <div className="h-[220px] flex items-center justify-center text-muted-foreground text-sm">
                No expenses this month
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                    paddingAngle={3} dataKey="value">
                    {pieData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: isDark ? "#1a1a2e" : "#fff", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }}
                    formatter={(v: number) => [formatCurrency(v), ""]}
                  />
                  <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: 11, color: textColor }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Category breakdown */}
      {data.categoryBreakdown.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Category Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.categoryBreakdown
              .sort((a, b) => b.amount - a.amount)
              .map((cat) => {
                const config = CATEGORY_CONFIG[cat.category as keyof typeof CATEGORY_CONFIG];
                return (
                  <div key={cat.category} className="flex items-center gap-3">
                    <span className="text-xl shrink-0">{config?.icon || "📦"}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{config?.label || cat.category}</span>
                        <span className="text-sm font-numeric font-semibold">{formatCurrency(cat.amount)}</span>
                      </div>
                      <Progress value={cat.percentage} className="h-1.5" />
                    </div>
                    <span className="text-xs text-muted-foreground w-10 text-right shrink-0">{cat.percentage}%</span>
                  </div>
                );
              })}
          </CardContent>
        </Card>
      )}

      {/* Recent expenses */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Recent Transactions</CardTitle>
            <Link href="/expenses">
              <Button variant="ghost" size="sm" className="gap-1 text-xs h-7">
                View all <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {data.expenses.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No expenses yet. <button onClick={() => setAddOpen(true)} className="text-primary hover:underline">Add one</button>
            </div>
          ) : (
            <div className="space-y-2">
              {data.expenses.slice(0, 8).map((exp) => {
                const config = CATEGORY_CONFIG[exp.category as keyof typeof CATEGORY_CONFIG];
                return (
                  <div key={exp.id} className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0">
                    <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center text-base shrink-0">
                      {config?.icon || "📦"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{exp.description}</p>
                      <p className="text-xs text-muted-foreground">{formatShortDate(exp.date)}</p>
                    </div>
                    <span className="text-sm font-numeric font-semibold text-rose-500 shrink-0">
                      -{formatCurrency(exp.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <AddExpenseDialog open={addOpen} onOpenChange={setAddOpen} onSuccess={fetchData} />
    </div>
  );
}

function StatCard({ label, value, icon, color, bg, sub, badge }: {
  label: string; value: string; icon: React.ReactNode;
  color: string; bg: string; sub: string;
  badge?: { label: string; variant: "warning" | "destructive" | "success" };
}) {
  return (
    <Card className="card-hover">
      <CardContent className="pt-5 pb-5">
        <div className="flex items-start justify-between">
          <div className={`w-9 h-9 rounded-lg ${bg} ${color} flex items-center justify-center`}>
            {icon}
          </div>
          {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
        </div>
        <div className="mt-3">
          <p className="text-2xl font-display font-bold font-numeric tracking-tight">{value}</p>
          <p className="text-xs text-muted-foreground mt-1">{label}</p>
          <p className="text-xs text-muted-foreground">{sub}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-48 bg-muted rounded-lg" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => <div key={i} className="h-28 bg-muted rounded-xl" />)}
      </div>
      <div className="h-24 bg-muted rounded-xl" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="h-72 bg-muted rounded-xl" />
        <div className="h-72 bg-muted rounded-xl" />
      </div>
    </div>
  );
}
