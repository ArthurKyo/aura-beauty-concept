import { useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Download, Plus, Target, Trash2, TrendingDown, TrendingUp, Wallet, X } from 'lucide-react';
import type { FinanceSummary, Transaction } from '../../lib/api';
import { formatCurrency, formatDateBr, getTodayIso } from '../../lib/format';
import { AnimatedCurrency, EDITORIAL_EASE } from '../motion/MotionPrimitives';
import { CashflowChart, type CashflowSeriesPoint } from './CashflowChart';

interface FinanceTabProps {
  transactions: Transaction[];
  summary: FinanceSummary;
  monthlySeries: CashflowSeriesPoint[];
  onCreate: (payload: Record<string, unknown>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onUpdateGoal: (goal: number) => Promise<void>;
}

const CATEGORIES = [
  'Noivas',
  'Maquiagem',
  'Penteados',
  'Cílios',
  'Sobrancelhas',
  'Produtos & Insumos',
  'Estrutura',
  'Marketing',
];

export function FinanceTab({
  transactions,
  summary,
  monthlySeries,
  onCreate,
  onDelete,
  onUpdateGoal,
}: FinanceTabProps) {
  const reduced = useReducedMotion();
  const [typeFilter, setTypeFilter] = useState<'todos' | 'entrada' | 'saida'>('todos');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(String(summary.monthlyGoal));
  const [saving, setSaving] = useState(false);

  const [type, setType] = useState<'entrada' | 'saida'>('entrada');
  const [category, setCategory] = useState('Noivas');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayIso());
  const [paymentMethod, setPaymentMethod] = useState('PIX');
  const [clientName, setClientName] = useState('');

  const filtered = transactions.filter((tx) => {
    if (typeFilter !== 'todos' && tx.type !== typeFilter) return false;
    return true;
  });

  const goalPct =
    summary.monthlyGoal > 0
      ? Math.min(100, Math.round((summary.currentMonthRevenue / summary.monthlyGoal) * 100))
      : 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onCreate({
        type,
        category,
        description,
        amount: Number(amount),
        date,
        payment_method: paymentMethod,
        client_name: clientName,
      });
      setDescription('');
      setAmount('');
      setClientName('');
      setDrawerOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveGoal = async (e: FormEvent) => {
    e.preventDefault();
    const numeric = Number(goalInput);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    await onUpdateGoal(numeric);
    setEditingGoal(false);
  };

  const handleExportCsv = () => {
    const header = ['Data', 'Tipo', 'Categoria', 'Descrição', 'Cliente/Origem', 'Pagamento', 'Valor'];
    const rows = filtered.map((t) => [
      formatDateBr(t.date),
      t.type === 'entrada' ? 'Entrada' : 'Saída',
      t.category,
      `"${t.description.replace(/"/g, '""')}"`,
      `"${t.client_name.replace(/"/g, '""')}"`,
      t.payment_method,
      t.amount.toFixed(2).replace('.', ','),
    ]);
    const csv = ['\ufeff' + header.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aura-beauty-faturamento-${getTodayIso()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <section className="kpi-strip">
        <div className="kpi-cell">
          <div className="kpi-cell__head">
            <span className="kpi-cell__label">Receita acumulada</span>
            <span className="kpi-cell__icon">
              <TrendingUp size={15} strokeWidth={1.7} />
            </span>
          </div>
          <span className="kpi-cell__value tabular">
            <AnimatedCurrency value={summary.totalRevenue} />
          </span>
          <span className="kpi-cell__sub">Entradas registradas no período</span>
        </div>

        <div className="kpi-cell">
          <div className="kpi-cell__head">
            <span className="kpi-cell__label">Despesas e insumos</span>
            <span className="kpi-cell__icon kpi-cell__icon--amber">
              <TrendingDown size={15} strokeWidth={1.7} />
            </span>
          </div>
          <span className="kpi-cell__value tabular">
            <AnimatedCurrency value={summary.totalExpenses} />
          </span>
          <span className="kpi-cell__sub">Reposição de produtos e estrutura</span>
        </div>

        <div className="kpi-cell">
          <div className="kpi-cell__head">
            <span className="kpi-cell__label">Lucro líquido</span>
            <span className="kpi-cell__icon kpi-cell__icon--sage">
              <Wallet size={15} strokeWidth={1.7} />
            </span>
          </div>
          <span
            className={`kpi-cell__value tabular ${
              summary.netProfit < 0 ? 'kpi-cell__value--negative' : ''
            }`}
          >
            <AnimatedCurrency value={summary.netProfit} />
          </span>
          <span className="kpi-cell__sub">Saldo operacional líquido</span>
        </div>

        <div className="kpi-cell">
          <div className="kpi-cell__head">
            <span className="kpi-cell__label">Meta do mês</span>
            <button
              type="button"
              className="crm-btn crm-btn--sm"
              style={{ padding: '0.24rem 0.6rem', fontSize: '0.72rem' }}
              onClick={() => {
                setGoalInput(String(summary.monthlyGoal));
                setEditingGoal((prev) => !prev);
              }}
            >
              <Target size={12} strokeWidth={1.7} />
              <span>{editingGoal ? 'Cancelar' : 'Ajustar'}</span>
            </button>
          </div>
          {editingGoal ? (
            <form onSubmit={handleSaveGoal} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem' }}>
              <input
                type="number"
                min="100"
                step="100"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.4rem 0.6rem',
                  borderRadius: '8px',
                  border: '1px solid #cbb8ab',
                  background: '#faf8f6',
                  color: '#1c1513',
                  fontFamily: 'var(--font-crm-mono)',
                }}
              />
              <button type="submit" className="crm-btn crm-btn--sm crm-btn--primary">
                Salvar
              </button>
            </form>
          ) : (
            <>
              <span className="kpi-cell__value tabular">{formatCurrency(summary.monthlyGoal)}</span>
              <span className="kpi-cell__sub tabular">
                {goalPct}% atingido ({formatCurrency(summary.currentMonthRevenue)})
              </span>
              <div className="goal-bar">
                <motion.div
                  className="goal-bar__fill"
                  initial={reduced ? { width: `${goalPct}%` } : { width: 0 }}
                  animate={{ width: `${goalPct}%` }}
                  transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
                />
              </div>
            </>
          )}
        </div>
      </section>

      {monthlySeries.length > 0 && (
        <section className="crm-panel">
          <div className="crm-panel__head">
            <div>
              <h2 className="crm-panel__title">Fluxo financeiro mensal</h2>
              <p className="crm-panel__sub">
                Curva de entradas, saídas e margem líquida dos últimos 5 meses
              </p>
            </div>
          </div>
          <CashflowChart series={monthlySeries} defaultMode="area" />
        </section>
      )}

      <div className="crm-toolbar">
        <div className="crm-filter-tabs">
          {(['todos', 'entrada', 'saida'] as const).map((key) => (
            <button
              key={key}
              type="button"
              className={`crm-filter-tab ${typeFilter === key ? 'crm-filter-tab--active' : ''}`}
              onClick={() => setTypeFilter(key)}
            >
              {key === 'todos' ? 'Todos os lançamentos' : key === 'entrada' ? 'Entradas' : 'Saídas'}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button type="button" className="crm-btn" onClick={handleExportCsv}>
            <Download size={15} strokeWidth={1.6} />
            <span>Exportar CSV</span>
          </button>
          <button type="button" className="crm-btn crm-btn--primary" onClick={() => setDrawerOpen(true)}>
            <Plus size={16} strokeWidth={1.8} />
            <span>Novo lançamento</span>
          </button>
        </div>
      </div>

      <section className="crm-panel">
        <div className="crm-table-wrap">
          <table className="crm-table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Descrição</th>
                <th>Categoria</th>
                <th>Forma</th>
                <th>Valor</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((tx) => (
                <tr key={tx.id}>
                  <td className="tabular">{formatDateBr(tx.date)}</td>
                  <td>
                    <div className="crm-table__primary">{tx.description}</div>
                    {tx.client_name && (
                      <div className="crm-table__secondary">{tx.client_name}</div>
                    )}
                  </td>
                  <td>{tx.category}</td>
                  <td>{tx.payment_method}</td>
                  <td className="tabular">
                    <span className={`status-badge status-badge--${tx.type}`}>
                      {tx.type === 'entrada' ? '+' : '-'} {formatCurrency(tx.amount)}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="crm-btn crm-btn--sm crm-btn--danger"
                      onClick={() => onDelete(tx.id)}
                      aria-label={`Remover lançamento ${tx.description}`}
                    >
                      <Trash2 size={14} strokeWidth={1.6} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {drawerOpen && (
        <div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="drawer-panel">
            <div className="drawer-header">
              <div>
                <h2 className="drawer-title">Registrar movimentação</h2>
                <p className="drawer-subtitle">Entrada de atendimento ou despesa do ateliê</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setDrawerOpen(false)}>
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            <form className="editorial-form" onSubmit={handleSubmit}>
              <div className="editorial-field__row">
                <div className="editorial-field">
                  <label htmlFor="tx-type">Tipo</label>
                  <select
                    id="tx-type"
                    value={type}
                    onChange={(e) => setType(e.target.value as 'entrada' | 'saida')}
                  >
                    <option value="entrada">Entrada (Receita)</option>
                    <option value="saida">Saída (Despesa / Insumo)</option>
                  </select>
                </div>
                <div className="editorial-field">
                  <label htmlFor="tx-category">Categoria</label>
                  <select
                    id="tx-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="editorial-field">
                <label htmlFor="tx-desc">Descrição</label>
                <input
                  id="tx-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex.: Sinal Dia da Noiva ou Compra de bases Dior"
                  required
                />
              </div>

              <div className="editorial-field__row">
                <div className="editorial-field">
                  <label htmlFor="tx-amount">Valor (R$)</label>
                  <input
                    id="tx-amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>
                <div className="editorial-field">
                  <label htmlFor="tx-date">Data</label>
                  <input
                    id="tx-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="editorial-field__row">
                <div className="editorial-field">
                  <label htmlFor="tx-payment">Forma de pagamento</label>
                  <select
                    id="tx-payment"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="PIX">PIX</option>
                    <option value="Cartão Crédito">Cartão Crédito</option>
                    <option value="Cartão Débito">Cartão Débito</option>
                    <option value="Transferência">Transferência</option>
                    <option value="Dinheiro">Dinheiro</option>
                  </select>
                </div>
                <div className="editorial-field">
                  <label htmlFor="tx-client">Cliente ou fornecedor</label>
                  <input
                    id="tx-client"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Opcional"
                  />
                </div>
              </div>

              <button type="submit" className="crm-btn crm-btn--primary" disabled={saving}>
                {saving ? 'Salvando...' : 'Salvar lançamento'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
