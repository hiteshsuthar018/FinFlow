"use client";
import { useState, useEffect, useCallback } from "react";
import { formatCurrency, formatDate, CATEGORY_CONFIG } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Plus, Search, Trash2, Pencil, Receipt, Filter, ChevronLeft, ChevronRight
} from "lucide-react";
import AddExpenseDialog from "./add-expense-dialog";
import { toast } from "@/hooks/use-toast";

interface Expense {
  id: string; amount: number; category: string;
  description: string; date: string; createdAt: string;
}

export default function ExpensesClient() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [editExpense, setEditExpense] = useState<Expense | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  // Current month default
  const now = new Date();
  const [month, setMonth] = useState(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
  );

  const limit = 15;

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        month,
        ...(categoryFilter !== "ALL" && { category: categoryFilter }),
      });
      const res = await fetch(`/api/expenses?${params}`);
      if (res.ok) {
        const data = await res.json();
        setExpenses(data.expenses);
        setTotal(data.total);
      }
    } finally {
      setLoading(false);
    }
  }, [page, month, categoryFilter]);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  async function handleDelete(id: string) {
    if (!confirm("Delete this expense?")) return;
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      toast({ title: "Expense deleted" });
      fetchExpenses();
    } catch {
      toast({ title: "Error deleting expense", variant: "destructive" });
    }
  }

  const filtered = expenses.filter((e) =>
    search === "" || e.description.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(total / limit);
  const monthTotal = filtered.reduce((s, e) => s + e.amount, 0);

  const monthLabel = new Date(month + "-01").toLocaleString("en-IN", { month: "long", year: "numeric" });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">Expenses</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{monthLabel}</p>
        </div>
        <Button onClick={() => { setEditExpense(null); setAddOpen(true); }} className="gap-2 shadow-sm shadow-primary/20">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Expense</span>
        </Button>
      </div>

      {/* Summary card */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Month Total</p>
              <p className="text-3xl font-display font-bold font-numeric mt-1">{formatCurrency(monthTotal)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">{filtered.length} transactions</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search expenses..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={categoryFilter} onValueChange={(v) => { setCategoryFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-44">
                <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Categories</SelectItem>
                {Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => (
                  <SelectItem key={key} value={key}>
                    {cfg.icon} {cfg.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="month"
              value={month}
              onChange={(e) => { setMonth(e.target.value); setPage(1); }}
              className="w-full sm:w-44"
            />
          </div>
        </CardContent>
      </Card>

      {/* Expense list */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Receipt className="w-4 h-4" />
            Transactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-14 bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <Receipt className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No expenses found</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => { setEditExpense(null); setAddOpen(true); }}
              >
                <Plus className="w-4 h-4 mr-2" /> Add your first expense
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {filtered.map((expense) => {
                const config = CATEGORY_CONFIG[expense.category as keyof typeof CATEGORY_CONFIG];
                return (
                  <div key={expense.id} className="flex items-center gap-3 py-3 group">
                    <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-lg shrink-0">
                      {config?.icon || "📦"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{expense.description}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground">{formatDate(expense.date)}</span>
                        <Badge variant="secondary" className="text-xs py-0 h-4">
                          {config?.label || expense.category}
                        </Badge>
                      </div>
                    </div>
                    <span className="text-base font-numeric font-semibold text-foreground shrink-0">
                      {formatCurrency(expense.amount)}
                    </span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <Button
                        variant="ghost" size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                        onClick={() => { setEditExpense(expense); setAddOpen(true); }}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost" size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() => handleDelete(expense.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 mt-4 border-t border-border/50">
              <span className="text-xs text-muted-foreground">
                Page {page} of {totalPages} ({total} total)
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage((p) => p - 1)} disabled={page <= 1}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={page >= totalPages}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <AddExpenseDialog
        open={addOpen}
        onOpenChange={(o) => { setAddOpen(o); if (!o) setEditExpense(null); }}
        onSuccess={fetchExpenses}
        expense={editExpense}
      />
    </div>
  );
}
