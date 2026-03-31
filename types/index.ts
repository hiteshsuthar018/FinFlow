export type Category = "FOOD" | "TRAVEL" | "BILLS" | "ENTERTAINMENT" | "OTHERS";

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  description: string;
  date: string;
  createdAt: string;
}

export interface Income {
  id: string;
  amount: number;
  description: string;
  date: string;
}

export interface Settings {
  id: string;
  salary: number;
  geminiKey: string | null;
  currency: string;
}

export interface DashboardData {
  totalIncome: number;
  totalExpenses: number;
  remaining: number;
  expenses: Expense[];
  categoryBreakdown: CategoryBreakdown[];
  monthlyTrend: MonthlyTrend[];
  settings: Settings;
}

export interface CategoryBreakdown {
  category: Category;
  amount: number;
  percentage: number;
  count: number;
}

export interface MonthlyTrend {
  month: string;
  income: number;
  expenses: number;
}

export interface AIInsight {
  type: "warning" | "success" | "tip" | "info";
  title: string;
  message: string;
}
