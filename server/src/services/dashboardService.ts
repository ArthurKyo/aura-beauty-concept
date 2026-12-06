import type { DatabaseSync } from 'node:sqlite';
import type { AppointmentRecord } from './appointmentService.js';
import type { InventoryRecord } from './inventoryService.js';
import { FinanceService } from './financeService.js';

const MONTH_LABELS_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

export class DashboardService {
  private readonly financeService: FinanceService;

  constructor(private readonly db: DatabaseSync) {
    this.financeService = new FinanceService(db);
  }

  getOverview() {
    const now = new Date();
    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const currentMonthPrefix = todayIso.slice(0, 7);

    const monthRevenueRow = this.db
      .prepare(
        "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'entrada' AND substr(date, 1, 7) = ?",
      )
      .get(currentMonthPrefix) as { total: number };

    const monthExpenseRow = this.db
      .prepare(
        "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'saida' AND substr(date, 1, 7) = ?",
      )
      .get(currentMonthPrefix) as { total: number };

    const avgTicketRow = this.db
      .prepare(
        "SELECT COALESCE(AVG(price), 0) as avg_ticket FROM appointments WHERE status IN ('confirmado', 'concluido') AND price > 0",
      )
      .get() as { avg_ticket: number };

    const upcomingAppointments = this.db
      .prepare(`
        SELECT * FROM appointments
        WHERE date >= ? AND status IN ('pendente', 'confirmado')
        ORDER BY date ASC, time ASC
        LIMIT 8
      `)
      .all(todayIso) as unknown as AppointmentRecord[];

    const onlineRequestsCount = (
      this.db
        .prepare(
          "SELECT COUNT(*) as c FROM appointments WHERE source IN ('Site', 'Contrato Noiva') AND status = 'pendente'",
        )
        .get() as { c: number }
    ).c;

    const lowStockItems = this.db
      .prepare(
        'SELECT * FROM inventory_items WHERE quantity <= min_quantity ORDER BY quantity ASC, name ASC',
      )
      .all() as unknown as InventoryRecord[];

    const totalClients = (
      this.db.prepare('SELECT COUNT(*) as c FROM clients').get() as { c: number }
    ).c;

    const monthlySeries = this.buildLast5MonthsSeries(now);
    const monthlyGoal = this.financeService.getMonthlyGoal();

    const categoryBreakdown = this.db
      .prepare(`
        SELECT category, COALESCE(SUM(amount), 0) as total
        FROM transactions
        WHERE type = 'entrada'
        GROUP BY category
        ORDER BY total DESC
      `)
      .all() as Array<{ category: string; total: number }>;

    return {
      todayIso,
      kpis: {
        monthRevenue: monthRevenueRow.total,
        monthExpenses: monthExpenseRow.total,
        monthNetProfit: monthRevenueRow.total - monthExpenseRow.total,
        monthlyGoal,
        averageTicket: Math.round(avgTicketRow.avg_ticket),
        upcomingCount: upcomingAppointments.length,
        onlineRequestsCount,
        lowStockCount: lowStockItems.length,
        totalClients,
      },
      monthlySeries,
      categoryBreakdown,
      upcomingAppointments,
      lowStockItems,
    };
  }

  private buildLast5MonthsSeries(now: Date) {
    const series: Array<{ monthKey: string; label: string; revenue: number; expenses: number }> = [];

    for (let offset = -4; offset <= 0; offset += 1) {
      const ref = new Date(now.getFullYear(), now.getMonth() + offset, 1);
      const monthKey = `${ref.getFullYear()}-${String(ref.getMonth() + 1).padStart(2, '0')}`;
      const label = MONTH_LABELS_PT[ref.getMonth()] ?? monthKey;

      const rev = (
        this.db
          .prepare(
            "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'entrada' AND substr(date, 1, 7) = ?",
          )
          .get(monthKey) as { total: number }
      ).total;

      const exp = (
        this.db
          .prepare(
            "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'saida' AND substr(date, 1, 7) = ?",
          )
          .get(monthKey) as { total: number }
      ).total;

      series.push({ monthKey, label, revenue: rev, expenses: exp });
    }

    return series;
  }
}
