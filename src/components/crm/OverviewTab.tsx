import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Plus,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type { DashboardOverview } from '../../lib/api';
import { formatCurrency, formatDateBr } from '../../lib/format';
import { AnimatedCurrency, EDITORIAL_EASE } from '../motion/MotionPrimitives';
import { CashflowChart } from './CashflowChart';
import { CategoryDonutChart } from './CategoryDonutChart';

interface OverviewTabProps {
  data: DashboardOverview;
  onCompleteAppointment: (id: number) => Promise<void>;
  onConfirmAppointment: (id: number) => Promise<void>;
  onQuickRestock: (itemId: number) => Promise<void>;
  onNavigateTab: (tab: 'agendamentos' | 'faturamento' | 'estoque' | 'clientes') => void;
}

export function OverviewTab({
  data,
  onCompleteAppointment,
  onConfirmAppointment,
  onQuickRestock,
  onNavigateTab,
}: OverviewTabProps) {
  const reduced = useReducedMotion();
  const { kpis } = data;
  const goalPct =
    kpis.monthlyGoal > 0 ? Math.min(100, Math.round((kpis.monthRevenue / kpis.monthlyGoal) * 100)) : 0;

  return (
    <>
      {/* Animated Executive KPI Strip */}
      <section className="kpi-strip" aria-label="Indicadores executivos do mês">
        <motion.div
          className="kpi-cell"
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0, ease: EDITORIAL_EASE }}
        >
          <div className="kpi-cell__head">
            <span className="kpi-cell__label">Faturamento do mês</span>
            <span className="kpi-cell__icon">
              <TrendingUp size={15} strokeWidth={1.7} />
            </span>
          </div>
          <span className="kpi-cell__value tabular">
            <AnimatedCurrency value={kpis.monthRevenue} />
          </span>
          <span className="kpi-cell__sub tabular">
            {goalPct}% da meta de {formatCurrency(kpis.monthlyGoal)}
          </span>
          <div className="goal-bar" aria-hidden="true">
            <motion.div
              className="goal-bar__fill"
              initial={reduced ? { width: `${goalPct}%` } : { width: 0 }}
              animate={{ width: `${goalPct}%` }}
              transition={{ duration: 0.9, delay: 0.12, ease: EDITORIAL_EASE }}
            />
          </div>
        </motion.div>

        <motion.div
          className="kpi-cell"
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease: EDITORIAL_EASE }}
        >
          <div className="kpi-cell__head">
            <span className="kpi-cell__label">Resultado líquido</span>
            <span className="kpi-cell__icon kpi-cell__icon--sage">
              <Wallet size={15} strokeWidth={1.7} />
            </span>
          </div>
          <span
            className={`kpi-cell__value tabular ${
              kpis.monthNetProfit < 0 ? 'kpi-cell__value--negative' : ''
            }`}
          >
            <AnimatedCurrency value={kpis.monthNetProfit} />
          </span>
          <span className="kpi-cell__sub tabular">
            Ticket médio {formatCurrency(kpis.averageTicket)}
          </span>
        </motion.div>

        <motion.div
          className="kpi-cell"
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.12, ease: EDITORIAL_EASE }}
          onClick={() => onNavigateTab('agendamentos')}
          style={{ cursor: 'pointer' }}
        >
          <div className="kpi-cell__head">
            <span className="kpi-cell__label">Agenda próxima</span>
            <span className="kpi-cell__icon">
              <CalendarClock size={15} strokeWidth={1.7} />
            </span>
          </div>
          <span className="kpi-cell__value tabular">{kpis.upcomingCount} horários</span>
          <span className="kpi-cell__sub">
            {kpis.onlineRequestsCount > 0
              ? `${kpis.onlineRequestsCount} nova(s) reserva(s) pelo site`
              : 'Todas as solicitações confirmadas'}
          </span>
        </motion.div>

        <motion.div
          className="kpi-cell"
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.18, ease: EDITORIAL_EASE }}
          onClick={() => onNavigateTab('estoque')}
          style={{ cursor: 'pointer' }}
        >
          <div className="kpi-cell__head">
            <span className="kpi-cell__label">Alertas de estoque</span>
            <span className="kpi-cell__icon kpi-cell__icon--amber">
              <AlertTriangle size={15} strokeWidth={1.7} />
            </span>
          </div>
          <span className="kpi-cell__value tabular">{kpis.lowStockCount} itens</span>
          <span className="kpi-cell__sub">
            {kpis.totalClients} clientes cadastradas no dossiê
          </span>
        </motion.div>
      </section>

      {/* Interactive Motion Charts Row */}
      <div className="crm-grid-2">
        <section className="crm-panel">
          <div className="crm-panel__head">
            <div>
              <h2 className="crm-panel__title">Evolução de faturamento</h2>
              <p className="crm-panel__sub">Últimos 5 meses · passe o mouse nos detalhes</p>
            </div>
            <button
              type="button"
              className="crm-btn crm-btn--sm"
              onClick={() => onNavigateTab('faturamento')}
            >
              <span>Abrir financeiro</span>
              <ArrowUpRight size={14} strokeWidth={1.7} />
            </button>
          </div>
          <CashflowChart series={data.monthlySeries} defaultMode="bars" />
        </section>

        <section className="crm-panel">
          <div className="crm-panel__head">
            <div>
              <h2 className="crm-panel__title">Receita por categoria</h2>
              <p className="crm-panel__sub">Participação por tipo de serviço</p>
            </div>
          </div>

          <CategoryDonutChart items={data.categoryBreakdown} />
        </section>
      </div>

      {/* Upcoming Appointments Queue */}
      <section className="crm-panel">
        <div className="crm-panel__head">
          <div>
            <h2 className="crm-panel__title">Próximos atendimentos</h2>
            <p className="crm-panel__sub">
              Concluir um atendimento lança o valor automaticamente no caixa
            </p>
          </div>
          <button
            type="button"
            className="crm-btn crm-btn--sm crm-btn--primary"
            onClick={() => onNavigateTab('agendamentos')}
          >
            <CalendarClock size={14} strokeWidth={1.8} />
            <span>Abrir agenda</span>
          </button>
        </div>

        {data.upcomingAppointments.length === 0 ? (
          <div className="crm-empty">Nenhum atendimento pendente ou confirmado na fila.</div>
        ) : (
          <div className="crm-table-wrap">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Horário</th>
                  <th>Cliente</th>
                  <th>Serviço</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {data.upcomingAppointments.map((appt) => (
                  <tr key={appt.id}>
                    <td className="tabular" style={{ whiteSpace: 'nowrap' }}>
                      <div className="crm-table__primary">{formatDateBr(appt.date)}</div>
                      <div className="crm-table__secondary">{appt.time}</div>
                    </td>
                    <td>
                      <div
                        className="crm-table__primary"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}
                      >
                        <span>{appt.client_name}</span>
                        {appt.source === 'Contrato Noiva' ? (
                          <span className="source-tag source-tag--bridal" style={{ marginLeft: 0 }}>
                            Contrato Noiva
                          </span>
                        ) : appt.source === 'Site' ? (
                          <span className="source-tag" style={{ marginLeft: 0 }}>
                            Site
                          </span>
                        ) : null}
                      </div>
                      <div className="crm-table__secondary" style={{ whiteSpace: 'nowrap' }}>
                        {appt.client_phone}
                      </div>
                    </td>
                    <td>
                      <div className="crm-table__primary">{appt.service_name}</div>
                      <div className="crm-table__secondary tabular">
                        {formatCurrency(appt.price)}
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge status-badge--${appt.status}`}>
                        {appt.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'nowrap' }}>
                        {appt.status === 'pendente' && (
                          <button
                            type="button"
                            className="crm-btn crm-btn--sm"
                            style={{ whiteSpace: 'nowrap' }}
                            onClick={() => onConfirmAppointment(appt.id)}
                          >
                            Confirmar
                          </button>
                        )}
                        <button
                          type="button"
                          className="crm-btn crm-btn--sm crm-btn--sage"
                          style={{ whiteSpace: 'nowrap' }}
                          onClick={() => onCompleteAppointment(appt.id)}
                          title="Marcar concluído e lançar no caixa"
                        >
                          <CheckCircle2 size={14} strokeWidth={1.6} />
                          <span>Faturar</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Low Stock Alerts */}
      <section className="crm-panel">
        <div className="crm-panel__head">
          <div>
            <h2 className="crm-panel__title">Reposição de estoque</h2>
            <p className="crm-panel__sub">Produtos abaixo ou no limite mínimo da bancada</p>
          </div>
          <button
            type="button"
            className="crm-btn crm-btn--sm"
            onClick={() => onNavigateTab('estoque')}
          >
            Gerenciar estoque
          </button>
        </div>

        {data.lowStockItems.length === 0 ? (
          <div className="crm-empty">Todos os produtos da bancada estão acima do mínimo.</div>
        ) : (
          <div className="restock-grid">
            {data.lowStockItems.map((item) => (
              <div key={item.id} className="restock-card">
                <div>
                  <div className="crm-table__primary">{item.name}</div>
                  <div className="crm-table__secondary">
                    {item.brand} — Restam{' '}
                    <strong style={{ color: '#A86D24' }}>
                      {item.quantity} {item.unit}
                    </strong>{' '}
                    (mínimo {item.min_quantity})
                  </div>
                </div>
                <button
                  type="button"
                  className="crm-btn crm-btn--sm"
                  style={{ flexShrink: 0 }}
                  onClick={() => onQuickRestock(item.id)}
                  title="Adicionar +1 unidade ao estoque"
                >
                  <Plus size={14} strokeWidth={1.6} />
                  <span>Repor +1</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
