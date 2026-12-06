import type { DatabaseSync } from 'node:sqlite';
import { HttpError } from '../utils/httpError.js';

export type TransactionType = 'entrada' | 'saida';

export interface TransactionRecord {
  id: number;
  type: TransactionType;
  category: string;
  description: string;
  amount: number;
  date: string;
  payment_method: string;
  appointment_id: number | null;
  client_name: string;
  notes: string;
  created_at: string;
}

export interface CreateTransactionInput {
  type: TransactionType;
  category: string;
  description: string;
  amount: number;
  date: string;
  payment_method?: string;
  client_name?: string;
  notes?: string;
}

export class FinanceService {
  constructor(private readonly db: DatabaseSync) {}

  list(filters?: { type?: string; category?: string; month?: string }): {
    items: TransactionRecord[];
    summary: {
      totalRevenue: number;
      totalExpenses: number;
      netProfit: number;
      monthlyGoal: number;
      currentMonthRevenue: number;
    };
  } {
    const conditions: string[] = [];
    const params: string[] = [];

    if (filters?.type && filters.type !== 'todos') {
      conditions.push('type = ?');
      params.push(filters.type);
    }
    if (filters?.category && filters.category !== 'todas') {
      conditions.push('category = ?');
      params.push(filters.category);
    }
    if (filters?.month) {
      conditions.push('substr(date, 1, 7) = ?');
      params.push(filters.month);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const items = this.db
      .prepare(`SELECT * FROM transactions ${where} ORDER BY date DESC, id DESC`)
      .all(...params) as unknown as TransactionRecord[];

    let totalRevenue = 0;
    let totalExpenses = 0;
    for (const item of items) {
      if (item.type === 'entrada') totalRevenue += item.amount;
      else totalExpenses += item.amount;
    }

    const now = new Date();
    const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const currentMonthRow = this.db
      .prepare(
        "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'entrada' AND substr(date, 1, 7) = ?",
      )
      .get(currentMonthPrefix) as { total: number };

    const monthlyGoal = this.getMonthlyGoal();

    return {
      items,
      summary: {
        totalRevenue,
        totalExpenses,
        netProfit: totalRevenue - totalExpenses,
        monthlyGoal,
        currentMonthRevenue: currentMonthRow.total,
      },
    };
  }

  getById(id: number): TransactionRecord {
    const row = this.db
      .prepare('SELECT * FROM transactions WHERE id = ?')
      .get(id) as unknown as TransactionRecord | undefined;
    if (!row) {
      throw new HttpError(404, 'TRANSACTION_NOT_FOUND', 'Lançamento financeiro não encontrado.');
    }
    return row;
  }

  create(input: CreateTransactionInput): TransactionRecord {
    const result = this.db
      .prepare(`
        INSERT INTO transactions (type, category, description, amount, date, payment_method, client_name, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        input.type,
        input.category.trim(),
        input.description.trim(),
        input.amount,
        input.date,
        input.payment_method?.trim() || 'PIX',
        input.client_name?.trim() || '',
        input.notes?.trim() || '',
      );

    return this.getById(Number(result.lastInsertRowid));
  }

  remove(id: number): void {
    this.getById(id);
    this.db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
  }

  getMonthlyGoal(): number {
    const row = this.db
      .prepare("SELECT value FROM settings WHERE key = 'monthly_revenue_goal'")
      .get() as { value: string } | undefined;
    const parsed = Number(row?.value ?? 26000);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 26000;
  }

  setMonthlyGoal(goal: number): number {
    this.db
      .prepare(
        "INSERT INTO settings (key, value) VALUES ('monthly_revenue_goal', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
      )
      .run(String(goal));
    return goal;
  }
}
