import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  CalendarRange,
  CheckCircle2,
  Edit3,
  List,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { Appointment, AppointmentStatus, ServiceItem } from '../../lib/api';
import { formatCurrency, formatDateBr, formatWhatsAppUrl, getTodayIso } from '../../lib/format';
import { ScheduleCalendar } from './ScheduleCalendar';

interface AppointmentsTabProps {
  appointments: Appointment[];
  services: ServiceItem[];
  quickCreateSignal?: number;
  onCreate: (payload: Record<string, unknown>) => Promise<void>;
  onUpdate: (id: number, payload: Record<string, unknown>) => Promise<void>;
  onReschedule: (appt: Appointment, newDate: string, newTime: string) => Promise<void>;
  onBlockedSlot: (occupant: Appointment, targetDate: string, targetTime: string) => void;
  onComplete: (id: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

const STATUS_TABS: Array<{ key: string; label: string }> = [
  { key: 'todos', label: 'Todos' },
  { key: 'pendente', label: 'Pendentes' },
  { key: 'confirmado', label: 'Confirmados' },
  { key: 'concluido', label: 'Concluídos' },
  { key: 'cancelado', label: 'Cancelados' },
];

const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

function buildMonthOptions(appointments: Appointment[], todayIso: string) {
  const counts = new Map<string, number>();
  for (const a of appointments) {
    if (a.status === 'cancelado') continue;
    const mk = a.date.slice(0, 7);
    counts.set(mk, (counts.get(mk) ?? 0) + 1);
  }

  // Always offer 2 months back through 14 months ahead + any extra month that has appointments
  const [ty, tm] = todayIso.split('-').map(Number);
  const monthKeys = new Set<string>();
  for (let offset = -2; offset <= 14; offset++) {
    const dt = new Date(ty, (tm || 1) - 1 + offset, 1);
    monthKeys.add(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`);
  }
  for (const mk of counts.keys()) monthKeys.add(mk);

  return Array.from(monthKeys)
    .sort()
    .map((key) => {
      const [y, m] = key.split('-').map(Number);
      const count = counts.get(key) ?? 0;
      return {
        key,
        label: `${MONTH_NAMES_PT[(m || 1) - 1]} ${y}${count > 0 ? ` (${count})` : ''}`,
        count,
      };
    });
}

export function AppointmentsTab({
  appointments,
  services,
  quickCreateSignal = 0,
  onCreate,
  onUpdate,
  onReschedule,
  onBlockedSlot,
  onComplete,
  onDelete,
}: AppointmentsTabProps) {
  const todayIso = getTodayIso();
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [search, setSearch] = useState('');

  // Unified Month + Exact Date Jump & Filter Controls
  const [selectedMonth, setSelectedMonth] = useState<string>('todos'); // 'todos' or 'YYYY-MM'
  const [selectedDate, setSelectedDate] = useState<string>(''); // '' or 'YYYY-MM-DD'
  const [calendarFocusDate, setCalendarFocusDate] = useState<string>(todayIso);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [serviceName, setServiceName] = useState('');
  const [category, setCategory] = useState('Maquiagem');
  const [date, setDate] = useState(todayIso);
  const [time, setTime] = useState('14:00');
  const [price, setPrice] = useState('360');
  const [status, setStatus] = useState<AppointmentStatus>('confirmado');
  const [paymentMethod, setPaymentMethod] = useState('PIX');
  const [notes, setNotes] = useState('');

  const monthOptions = useMemo(
    () => buildMonthOptions(appointments, todayIso),
    [appointments, todayIso],
  );

  // Base search + status filter (used by both calendar & list)
  const baseFiltered = useMemo(() => {
    return appointments.filter((a) => {
      if (statusFilter !== 'todos' && a.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${a.client_name} ${a.service_name} ${a.client_phone} ${a.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [appointments, statusFilter, search]);

  // List view additionally filters directly by chosen Month or Exact Date
  const listFiltered = useMemo(() => {
    return baseFiltered.filter((a) => {
      if (selectedDate) return a.date === selectedDate;
      if (selectedMonth !== 'todos') return a.date.startsWith(selectedMonth);
      return true;
    });
  }, [baseFiltered, selectedMonth, selectedDate]);

  const handleSelectMonth = (monthKey: string) => {
    setSelectedMonth(monthKey);
    setSelectedDate('');
    if (monthKey === 'todos') {
      setCalendarFocusDate(todayIso);
      return;
    }
    const firstInMonth = appointments
      .filter((a) => a.status !== 'cancelado' && a.date.startsWith(monthKey))
      .sort((a, b) => a.date.localeCompare(b.date))[0];
    setCalendarFocusDate(firstInMonth ? firstInMonth.date : `${monthKey}-01`);
  };

  const handleSelectExactDate = (iso: string) => {
    setSelectedDate(iso);
    if (iso) {
      setSelectedMonth(iso.slice(0, 7));
      setCalendarFocusDate(iso);
    }
  };

  const clearPeriodFilter = () => {
    setSelectedMonth('todos');
    setSelectedDate('');
    setCalendarFocusDate(todayIso);
  };

  const openNew = (presetDate?: string, presetTime?: string) => {
    const first = services[0];
    setEditing(null);
    setClientName('');
    setClientPhone('');
    setServiceName(first?.name ?? 'Maquiagem Social & Editorial');
    setCategory(first?.category ?? 'Maquiagem');
    setDate(presetDate ?? (selectedDate || todayIso));
    setTime(presetTime ?? '14:00');
    setPrice(String(first?.price ?? 360));
    setStatus('confirmado');
    setPaymentMethod('PIX');
    setNotes('');
    setFormError(null);
    setDrawerOpen(true);
  };

  useEffect(() => {
    if (quickCreateSignal > 0) {
      openNew();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quickCreateSignal]);

  const openEdit = (appt: Appointment) => {
    setEditing(appt);
    setClientName(appt.client_name);
    setClientPhone(appt.client_phone);
    setServiceName(appt.service_name);
    setCategory(appt.category);
    setDate(appt.date);
    setTime(appt.time);
    setPrice(String(appt.price));
    setStatus(appt.status);
    setPaymentMethod(appt.payment_method);
    setNotes(appt.notes);
    setFormError(null);
    setDrawerOpen(true);
  };

  const handleServiceSelect = (selectedName: string) => {
    setServiceName(selectedName);
    const match = services.find((s) => s.name === selectedName);
    if (match) {
      setCategory(match.category);
      setPrice(String(match.price));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (status !== 'cancelado') {
      const targetHour = time.slice(0, 2);
      const conflict = appointments.find(
        (a) =>
          a.status !== 'cancelado' &&
          a.id !== editing?.id &&
          a.date === date &&
          a.time.slice(0, 2) === targetHour,
      );
      if (conflict) {
        setFormError(
          `Horário indisponível: ${conflict.client_name} já está agendada em ${formatDateBr(date)} às ${conflict.time}. Escolha outro horário livre.`,
        );
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        client_name: clientName,
        client_phone: clientPhone,
        service_name: serviceName,
        category,
        date,
        time,
        price: Number(price) || 0,
        status,
        payment_method: paymentMethod,
        source: editing?.source ?? 'Ateliê',
        notes,
      };
      if (editing) {
        await onUpdate(editing.id, payload);
      } else {
        await onCreate(payload);
      }
      setDrawerOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Não foi possível salvar o agendamento.');
    } finally {
      setSaving(false);
    }
  };

  const hasPeriodFilter = selectedMonth !== 'todos' || selectedDate !== '';

  return (
    <>
      <div className="crm-toolbar">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            flexWrap: 'wrap',
            flex: '1 1 320px',
          }}
        >
          {/* Calendar vs List Mode Switcher */}
          <div className="chart-segmented" role="tablist" aria-label="Visualização da agenda">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'calendar'}
              className={`chart-segmented__btn ${
                viewMode === 'calendar' ? 'chart-segmented__btn--active' : ''
              }`}
              onClick={() => setViewMode('calendar')}
            >
              {viewMode === 'calendar' && (
                <motion.span
                  layoutId="agenda-view-pill"
                  className="chart-segmented__pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <CalendarRange size={14} strokeWidth={1.8} />
              <span>Grade Arrastável</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'list'}
              className={`chart-segmented__btn ${
                viewMode === 'list' ? 'chart-segmented__btn--active' : ''
              }`}
              onClick={() => setViewMode('list')}
            >
              {viewMode === 'list' && (
                <motion.span
                  layoutId="agenda-view-pill"
                  className="chart-segmented__pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <List size={14} strokeWidth={1.8} />
              <span>Lista</span>
            </button>
          </div>

          <div className="crm-search-wrap">
            <Search size={15} strokeWidth={1.7} />
            <input
              type="search"
              className="crm-search-input"
              placeholder="Buscar cliente, serviço ou observação..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <button type="button" className="crm-btn crm-btn--primary" onClick={() => openNew()}>
          <Plus size={16} strokeWidth={1.8} />
          <span>Novo agendamento</span>
        </button>
      </div>

      {/* Dedicated Fast Month & Exact Date Jump / Filter Bar */}
      <div className="agenda-period-bar">
        <div className="agenda-period-controls">
          <div className="agenda-period-field">
            <label htmlFor="agenda-month-select">
              <Calendar size={13} strokeWidth={1.8} />
              <span>Mês</span>
            </label>
            <select
              id="agenda-month-select"
              value={selectedMonth}
              onChange={(e) => handleSelectMonth(e.target.value)}
            >
              <option value="todos">Todos os meses</option>
              {monthOptions.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="agenda-period-field">
            <label htmlFor="agenda-date-jump">
              <span>Ir para data</span>
            </label>
            <input
              id="agenda-date-jump"
              type="date"
              value={selectedDate}
              onChange={(e) => handleSelectExactDate(e.target.value)}
            />
          </div>

          {hasPeriodFilter && (
            <button
              type="button"
              className="crm-btn crm-btn--sm"
              onClick={clearPeriodFilter}
            >
              <X size={13} strokeWidth={1.8} />
              <span>Limpar período</span>
            </button>
          )}
        </div>

        <div className="crm-filter-tabs">
          {STATUS_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={`crm-filter-tab ${statusFilter === t.key ? 'crm-filter-tab--active' : ''}`}
              onClick={() => setStatusFilter(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <ScheduleCalendar
          appointments={baseFiltered}
          allAppointments={appointments}
          focusDate={calendarFocusDate}
          onFocusDateChange={(iso) => {
            setCalendarFocusDate(iso);
            if (selectedDate) setSelectedDate(iso);
            if (selectedMonth !== 'todos') setSelectedMonth(iso.slice(0, 7));
          }}
          onReschedule={onReschedule}
          onBlockedSlot={onBlockedSlot}
          onQuickCreate={(presetDate, presetTime) => openNew(presetDate, presetTime)}
          onEdit={openEdit}
          onConfirm={(id) => onUpdate(id, { status: 'confirmado' })}
          onComplete={onComplete}
          onDelete={onDelete}
        />
      ) : (
        <section className="crm-panel">
          {hasPeriodFilter && (
            <div className="agenda-list-banner">
              <span>
                Exibindo agendamentos de{' '}
                <strong>
                  {selectedDate
                    ? formatDateBr(selectedDate)
                    : monthOptions.find((o) => o.key === selectedMonth)?.label ?? selectedMonth}
                </strong>{' '}
                — <span className="tabular">{listFiltered.length}</span> registro(s)
              </span>
              <button type="button" className="crm-btn crm-btn--sm" onClick={clearPeriodFilter}>
                Ver todos os meses
              </button>
            </div>
          )}

          {listFiltered.length === 0 ? (
            <div className="crm-empty">
              Nenhum agendamento encontrado para este período/filtro.{' '}
              {selectedDate && (
                <button
                  type="button"
                  className="crm-btn crm-btn--sm crm-btn--primary"
                  style={{ marginLeft: '0.6rem' }}
                  onClick={() => openNew(selectedDate, '10:00')}
                >
                  <Plus size={14} /> Agendar em {formatDateBr(selectedDate)}
                </button>
              )}
            </div>
          ) : (
            <div className="crm-table-wrap">
              <table className="crm-table">
                <thead>
                  <tr>
                    <th>Data e hora</th>
                    <th>Cliente</th>
                    <th>Serviço</th>
                    <th>Valor</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {listFiltered.map((appt) => (
                    <tr key={appt.id}>
                      <td className="tabular">
                        <div className="crm-table__primary">{formatDateBr(appt.date)}</div>
                        <div className="crm-table__secondary">{appt.time}</div>
                      </td>
                      <td>
                        <div
                          className="crm-table__primary"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.45rem',
                            flexWrap: 'wrap',
                          }}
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
                        <div className="crm-table__secondary">
                          <a
                            href={formatWhatsAppUrl(
                              appt.client_phone,
                              `Olá ${appt.client_name}, confirmamos seu atendimento de ${appt.service_name} no Aura Beauty Concept em ${formatDateBr(appt.date)} às ${appt.time}.`,
                            )}
                            target="_blank"
                            rel="noreferrer"
                            style={{ textDecoration: 'underline', textUnderlineOffset: '3px' }}
                          >
                            {appt.client_phone}
                          </a>
                        </div>
                      </td>
                      <td>
                        <div className="crm-table__primary">{appt.service_name}</div>
                        <div className="crm-table__secondary">
                          {appt.notes || `${appt.category} · ${appt.payment_method}`}
                        </div>
                      </td>
                      <td className="tabular">{formatCurrency(appt.price)}</td>
                      <td>
                        <span className={`status-badge status-badge--${appt.status}`}>
                          {appt.status}
                        </span>
                      </td>
                      <td>
                        <div
                          style={{
                            display: 'flex',
                            gap: '0.4rem',
                            flexWrap: 'nowrap',
                            alignItems: 'center',
                          }}
                        >
                          {appt.status !== 'concluido' && appt.status !== 'cancelado' && (
                            <button
                              type="button"
                              className="crm-btn crm-btn--sm crm-btn--sage"
                              style={{ whiteSpace: 'nowrap' }}
                              onClick={() => onComplete(appt.id)}
                            >
                              <CheckCircle2 size={14} strokeWidth={1.6} />
                              <span>Faturar</span>
                            </button>
                          )}
                          <button
                            type="button"
                            className="crm-btn crm-btn--sm"
                            onClick={() => openEdit(appt)}
                            aria-label={`Editar agendamento de ${appt.client_name}`}
                          >
                            <Edit3 size={14} strokeWidth={1.6} />
                          </button>
                          <button
                            type="button"
                            className="crm-btn crm-btn--sm crm-btn--danger"
                            onClick={() => onDelete(appt.id)}
                            aria-label={`Excluir agendamento de ${appt.client_name}`}
                          >
                            <Trash2 size={14} strokeWidth={1.6} />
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
      )}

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
                <h2 className="drawer-title">
                  {editing ? 'Editar agendamento' : 'Novo agendamento'}
                </h2>
                <p className="drawer-subtitle">Agenda do estúdio</p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setDrawerOpen(false)}
                aria-label="Fechar"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            <form className="editorial-form" onSubmit={handleSubmit}>
              {formError && <div className="crm-inline-alert">{formError}</div>}
              <div className="editorial-field">
                <label htmlFor="appt-client">Nome da cliente</label>
                <input
                  id="appt-client"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  required
                />
              </div>

              <div className="editorial-field">
                <label htmlFor="appt-phone">WhatsApp</label>
                <input
                  id="appt-phone"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="(83) 99999-0000"
                  required
                />
              </div>

              <div className="editorial-field">
                <label htmlFor="appt-service">Serviço</label>
                <select
                  id="appt-service"
                  value={serviceName}
                  onChange={(e) => handleServiceSelect(e.target.value)}
                >
                  {services.map((s) => (
                    <option key={s.slug} value={s.name}>
                      {s.name} ({formatCurrency(s.price)})
                    </option>
                  ))}
                  {!services.some((s) => s.name === serviceName) && serviceName && (
                    <option value={serviceName}>{serviceName}</option>
                  )}
                </select>
              </div>

              <div className="editorial-field__row">
                <div className="editorial-field">
                  <label htmlFor="appt-date">Data</label>
                  <input
                    id="appt-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>
                <div className="editorial-field">
                  <label htmlFor="appt-time">Horário</label>
                  <input
                    id="appt-time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="editorial-field__row">
                <div className="editorial-field">
                  <label htmlFor="appt-price">Valor (R$)</label>
                  <input
                    id="appt-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="editorial-field">
                  <label htmlFor="appt-payment">Pagamento</label>
                  <select
                    id="appt-payment"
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
              </div>

              <div className="editorial-field">
                <label htmlFor="appt-status">Status</label>
                <select
                  id="appt-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AppointmentStatus)}
                >
                  <option value="pendente">Pendente</option>
                  <option value="confirmado">Confirmado</option>
                  <option value="concluido">Concluído</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </div>

              <div className="editorial-field">
                <label htmlFor="appt-notes">Dossiê técnico / observações</label>
                <textarea
                  id="appt-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Subtom de pele, referências de penteado, sinal pago..."
                />
              </div>

              <button type="submit" className="crm-btn crm-btn--primary" disabled={saving}>
                {saving ? 'Salvando...' : editing ? 'Salvar alterações' : 'Registrar agendamento'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
