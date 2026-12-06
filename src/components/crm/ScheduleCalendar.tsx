import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  CalendarSearch,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  GripVertical,
  HelpCircle,
  Lock,
  MessageCircle,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { Appointment } from '../../lib/api';
import { formatCurrency, formatDateBr, formatWhatsAppUrl, getTodayIso } from '../../lib/format';
import { EDITORIAL_EASE } from '../motion/MotionPrimitives';

interface ScheduleCalendarProps {
  appointments: Appointment[];
  /** Full unfiltered list used for strict double-booking checks & mini-calendar dots */
  allAppointments: Appointment[];
  /** Controlled focus date synced with the Agenda toolbar (YYYY-MM-DD) */
  focusDate: string;
  onFocusDateChange: (isoDate: string) => void;
  onReschedule: (appt: Appointment, newDate: string, newTime: string) => Promise<void>;
  onBlockedSlot: (occupant: Appointment, targetDate: string, targetTime: string) => void;
  onQuickCreate: (date: string, time: string) => void;
  onEdit: (appt: Appointment) => void;
  onConfirm: (id: number) => Promise<void>;
  onComplete: (id: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

const HOURS = Array.from({ length: 12 }, (_, i) => i + 8); // 08:00 -> 19:00
const SHORT_DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MINI_WEEKDAYS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const SHORT_MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const FULL_MONTHS = [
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

function parseIsoLocal(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function toIsoLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDaysIso(iso: string, delta: number): string {
  const d = parseIsoLocal(iso);
  d.setDate(d.getDate() + delta);
  return toIsoLocal(d);
}

function getWeekMondayIso(iso: string): string {
  const d = parseIsoLocal(iso);
  const dow = d.getDay();
  const diffToMonday = dow === 0 ? -6 : 1 - dow;
  d.setDate(d.getDate() + diffToMonday);
  return toIsoLocal(d);
}

function shiftTimeMinutes(timeStr: string, deltaMinutes: number): string {
  const [hStr, mStr] = timeStr.split(':');
  const total = (Number(hStr) || 9) * 60 + (Number(mStr) || 0) + deltaMinutes;
  const clamped = Math.max(8 * 60, Math.min(19 * 60 + 30, total));
  const nh = Math.floor(clamped / 60);
  const nm = clamped % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

function getHourBucket(timeStr: string): number {
  const parsed = parseInt(timeStr.slice(0, 2), 10);
  if (!Number.isFinite(parsed)) return 9;
  return Math.max(8, Math.min(19, parsed));
}

export function ScheduleCalendar({
  appointments,
  allAppointments,
  focusDate,
  onFocusDateChange,
  onReschedule,
  onBlockedSlot,
  onQuickCreate,
  onEdit,
  onConfirm,
  onComplete,
  onDelete,
}: ScheduleCalendarProps) {
  const todayIso = getTodayIso();
  const weekStartIso = useMemo(() => getWeekMondayIso(focusDate), [focusDate]);

  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [hoverSlotKey, setHoverSlotKey] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Direct cross-month move inputs inside the quick inspector
  const [moveDateInput, setMoveDateInput] = useState('');
  const [moveTimeInput, setMoveTimeInput] = useState('10:00');

  // Interactive Mini-Calendar Popover & Help Tooltip state
  const [miniOpen, setMiniOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const initialFocusDt = parseIsoLocal(focusDate);
  const [miniYear, setMiniYear] = useState(initialFocusDt.getFullYear());
  const [miniMonth, setMiniMonth] = useState(initialFocusDt.getMonth());
  const popoverWrapRef = useRef<HTMLDivElement | null>(null);
  const helpWrapRef = useRef<HTMLDivElement | null>(null);

  // Sync mini-calendar displayed month whenever focusDate jumps externally
  useEffect(() => {
    const dt = parseIsoLocal(focusDate);
    setMiniYear(dt.getFullYear());
    setMiniMonth(dt.getMonth());
  }, [focusDate]);

  // Close mini-calendar & help tooltip on outside click or Escape
  useEffect(() => {
    if (!miniOpen && !helpOpen) return;
    const onDown = (e: MouseEvent) => {
      if (popoverWrapRef.current && !popoverWrapRef.current.contains(e.target as Node)) {
        setMiniOpen(false);
      }
      if (helpWrapRef.current && !helpWrapRef.current.contains(e.target as Node)) {
        setHelpOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMiniOpen(false);
        setHelpOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [miniOpen, helpOpen]);

  const selectedAppt = useMemo(
    () => (selectedId !== null ? allAppointments.find((a) => a.id === selectedId) ?? null : null),
    [allAppointments, selectedId],
  );

  useEffect(() => {
    if (selectedAppt) {
      setMoveDateInput(selectedAppt.date);
      setMoveTimeInput(selectedAppt.time);
    } else if (selectedId !== null) {
      setSelectedId(null);
    }
  }, [selectedId, selectedAppt]);

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const iso = addDaysIso(weekStartIso, i);
      const dt = parseIsoLocal(iso);
      return {
        iso,
        dow: SHORT_DAYS[dt.getDay()],
        dayNum: String(dt.getDate()).padStart(2, '0'),
        monthShort: SHORT_MONTHS[dt.getMonth()],
        isToday: iso === todayIso,
        isSelectedDay: iso === focusDate && iso !== todayIso,
      };
    });
  }, [weekStartIso, todayIso, focusDate]);

  const weekEndIso = weekDays[6].iso;

  const weekRangeLabel = useMemo(() => {
    const first = parseIsoLocal(weekDays[0].iso);
    const last = parseIsoLocal(weekDays[6].iso);
    const fDay = String(first.getDate()).padStart(2, '0');
    const lDay = String(last.getDate()).padStart(2, '0');
    return `${fDay} ${SHORT_MONTHS[first.getMonth()]} — ${lDay} ${SHORT_MONTHS[last.getMonth()]}, ${last.getFullYear()}`;
  }, [weekDays]);

  const slotMap = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    for (const appt of appointments) {
      if (appt.date < weekStartIso || appt.date > weekEndIso) continue;
      const bucket = getHourBucket(appt.time);
      const key = `${appt.date}_${bucket}`;
      const list = map.get(key) ?? [];
      list.push(appt);
      map.set(key, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.time.localeCompare(b.time));
    }
    return map;
  }, [appointments, weekStartIso, weekEndIso]);

  const dayCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const appt of appointments) {
      if (appt.date >= weekStartIso && appt.date <= weekEndIso && appt.status !== 'cancelado') {
        counts.set(appt.date, (counts.get(appt.date) ?? 0) + 1);
      }
    }
    return counts;
  }, [appointments, weekStartIso, weekEndIso]);

  /** Map of dateIso -> { count, hasBridal } across ALL appointments for mini-calendar dots */
  const bookedDaysMap = useMemo(() => {
    const map = new Map<string, { count: number; hasBridal: boolean }>();
    for (const a of allAppointments) {
      if (a.status === 'cancelado') continue;
      const prev = map.get(a.date) ?? { count: 0, hasBridal: false };
      prev.count += 1;
      if (a.source === 'Contrato Noiva' || a.category === 'Noivas') prev.hasBridal = true;
      map.set(a.date, prev);
    }
    return map;
  }, [allAppointments]);

  /** Build days matrix for the interactive Mini-Calendar Popover */
  const miniMonthCells = useMemo(() => {
    const firstOfMonth = new Date(miniYear, miniMonth, 1);
    const daysInMonth = new Date(miniYear, miniMonth + 1, 0).getDate();
    const startDow = firstOfMonth.getDay(); // 0=Sun..6=Sat
    const leadingBlanks = startDow === 0 ? 6 : startDow - 1; // Monday-first grid

    const cells: Array<{ iso: string; day: number } | null> = [];
    for (let i = 0; i < leadingBlanks; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        iso: toIsoLocal(new Date(miniYear, miniMonth, d)),
        day: d,
      });
    }
    return cells;
  }, [miniYear, miniMonth]);

  /** Available years for direct selector (current year - 1 through +3 plus any booked year) */
  const selectableYears = useMemo(() => {
    const baseYear = parseIsoLocal(todayIso).getFullYear();
    const set = new Set<number>([baseYear - 1, baseYear, baseYear + 1, baseYear + 2]);
    for (const a of allAppointments) {
      const y = Number(a.date.slice(0, 4));
      if (Number.isFinite(y) && y > 2000) set.add(y);
    }
    return Array.from(set).sort((a, b) => a - b);
  }, [todayIso, allAppointments]);

  const outsideWeekAppointments = useMemo(() => {
    return appointments
      .filter((a) => (a.date < weekStartIso || a.date > weekEndIso) && a.status !== 'cancelado')
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
      .slice(0, 6);
  }, [appointments, weekStartIso, weekEndIso]);

  const findSlotOccupant = (
    dateIso: string,
    hour: number,
    excludeId?: number,
  ): Appointment | null => {
    return (
      allAppointments.find(
        (a) =>
          a.status !== 'cancelado' &&
          a.id !== excludeId &&
          a.date === dateIso &&
          getHourBucket(a.time) === hour,
      ) ?? null
    );
  };

  const tryMoveAppointment = async (appt: Appointment, targetDate: string, targetTime: string) => {
    if (appt.date === targetDate && appt.time === targetTime) return;
    if (appt.status !== 'cancelado') {
      const occupant = findSlotOccupant(targetDate, getHourBucket(targetTime), appt.id);
      if (occupant) {
        onBlockedSlot(occupant, targetDate, targetTime);
        return;
      }
    }
    await onReschedule(appt, targetDate, targetTime);
    // If moved to a different week, jump smoothly to show it in its new home
    if (targetDate < weekStartIso || targetDate > weekEndIso) {
      onFocusDateChange(targetDate);
    }
  };

  const handleDropOnSlot = async (dateIso: string, hour: number, rawId: string) => {
    setHoverSlotKey(null);
    const parsedId = Number(rawId) || draggingId;
    setDraggingId(null);
    if (!parsedId) return;

    const appt = allAppointments.find((a) => a.id === parsedId);
    if (!appt) return;

    const targetTime = `${String(hour).padStart(2, '0')}:00`;
    await tryMoveAppointment(appt, dateIso, targetTime);
  };

  const jumpToMonthYear = (year: number, monthIndex: number) => {
    setMiniYear(year);
    setMiniMonth(monthIndex);
    const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
    const firstBookedInMonth = allAppointments
      .filter((a) => a.status !== 'cancelado' && a.date.startsWith(monthPrefix))
      .sort((a, b) => a.date.localeCompare(b.date))[0];
    if (firstBookedInMonth) {
      onFocusDateChange(firstBookedInMonth.date);
    } else {
      onFocusDateChange(`${monthPrefix}-01`);
    }
  };

  const stepMiniMonth = (delta: number) => {
    const dt = new Date(miniYear, miniMonth + delta, 1);
    setMiniYear(dt.getFullYear());
    setMiniMonth(dt.getMonth());
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Top Week Navigation + Interactive Mini-Calendar Popover + Guidance */}
      <div className="agenda-top-bar">
        <div className="agenda-nav-group" ref={popoverWrapRef}>
          <div className="agenda-week-nav">
            <button
              type="button"
              className="crm-btn crm-btn--sm"
              onClick={() => onFocusDateChange(addDaysIso(focusDate, -7))}
              aria-label="Semana anterior"
            >
              <ChevronLeft size={15} strokeWidth={1.8} />
            </button>

            <button
              type="button"
              className="crm-btn crm-btn--sm"
              onClick={() => onFocusDateChange(todayIso)}
            >
              Hoje
            </button>

            <button
              type="button"
              className="agenda-week-nav__trigger"
              onClick={() => setMiniOpen((prev) => !prev)}
              aria-expanded={miniOpen}
              aria-label="Escolher mês ou data no mini-calendário"
            >
              <CalendarSearch size={14} strokeWidth={1.8} style={{ color: '#8C6453' }} />
              <span>{weekRangeLabel}</span>
              <ChevronDown
                size={14}
                strokeWidth={1.8}
                style={{
                  transform: miniOpen ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.18s ease',
                }}
              />
            </button>

            <button
              type="button"
              className="crm-btn crm-btn--sm"
              onClick={() => onFocusDateChange(addDaysIso(focusDate, 7))}
              aria-label="Próxima semana"
            >
              <ChevronRight size={15} strokeWidth={1.8} />
            </button>
          </div>

          {/* Interactive Monthly Mini-Calendar Popover */}
          <AnimatePresence>
            {miniOpen && (
              <motion.div
                className="mini-cal-popover"
                role="dialog"
                aria-label="Selecionar mês e data da agenda"
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
              >
                <div className="mini-cal-head">
                  <button
                    type="button"
                    className="crm-btn crm-btn--sm"
                    onClick={() => stepMiniMonth(-1)}
                    aria-label="Mês anterior"
                  >
                    <ChevronLeft size={14} />
                  </button>

                  <div className="mini-cal-selects">
                    <select
                      aria-label="Selecionar mês"
                      value={miniMonth}
                      onChange={(e) => jumpToMonthYear(miniYear, Number(e.target.value))}
                    >
                      {FULL_MONTHS.map((mName, idx) => (
                        <option key={mName} value={idx}>
                          {mName}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Selecionar ano"
                      value={miniYear}
                      onChange={(e) => jumpToMonthYear(Number(e.target.value), miniMonth)}
                    >
                      {selectableYears.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    className="crm-btn crm-btn--sm"
                    onClick={() => stepMiniMonth(1)}
                    aria-label="Próximo mês"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>

                <div className="mini-cal-weekdays">
                  {MINI_WEEKDAYS.map((wd, idx) => (
                    <span key={`${wd}-${idx}`}>{wd}</span>
                  ))}
                </div>

                <div className="mini-cal-grid">
                  {miniMonthCells.map((cell, idx) => {
                    if (!cell) return <span key={`blank-${idx}`} />;
                    const info = bookedDaysMap.get(cell.iso);
                    const isCurrentWeek = cell.iso >= weekStartIso && cell.iso <= weekEndIso;
                    const isFocused = cell.iso === focusDate;
                    const isTodayCell = cell.iso === todayIso;

                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        className={`mini-cal-day ${isCurrentWeek ? 'mini-cal-day--week' : ''} ${
                          isFocused ? 'mini-cal-day--focused' : ''
                        } ${isTodayCell ? 'mini-cal-day--today' : ''}`}
                        onClick={() => {
                          onFocusDateChange(cell.iso);
                          setMiniOpen(false);
                        }}
                        title={
                          info
                            ? `${formatDateBr(cell.iso)} — ${info.count} atendimento(s)`
                            : `Ir para ${formatDateBr(cell.iso)}`
                        }
                      >
                        <span>{cell.day}</span>
                        {info && (
                          <span
                            className={`mini-cal-dot ${
                              info.hasBridal ? 'mini-cal-dot--bridal' : ''
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mini-cal-legend">
                  <span>
                    <span className="mini-cal-dot" style={{ position: 'static' }} /> Com horário
                  </span>
                  <span>
                    <span className="mini-cal-dot mini-cal-dot--bridal" style={{ position: 'static' }} /> Dia da Noiva
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="agenda-help-wrap" ref={helpWrapRef}>
          <button
            type="button"
            className="agenda-help-btn"
            onClick={() => setHelpOpen((prev) => !prev)}
            aria-expanded={helpOpen}
            aria-label="Como reagendar horários"
            title="Dicas de agendamento"
          >
            <HelpCircle size={15} strokeWidth={1.7} />
            <span>Dicas</span>
          </button>

          <AnimatePresence>
            {helpOpen && (
              <motion.div
                className="agenda-help-popover"
                role="tooltip"
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
              >
                <p>
                  <strong>Arraste um horário</strong> para outro dia ou faixa livre na semana, ou
                  clique no card para mover direto para qualquer data futura.
                </p>
                <p style={{ marginTop: '0.45rem', color: '#786a62' }}>
                  Cada faixa aceita apenas 1 cliente por vez para evitar choque de horários.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Quick-Jump Ribbon for Appointments Outside the Visible Week */}
      {outsideWeekAppointments.length > 0 && (
        <div className="agenda-future-strip" aria-label="Atendimentos em outras semanas">
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              color: '#6E615A',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
            }}
          >
            <Calendar size={13} strokeWidth={1.7} />
            Outras semanas:
          </span>
          {outsideWeekAppointments.map((appt) => (
            <button
              key={appt.id}
              type="button"
              className="agenda-future-chip"
              onClick={() => {
                onFocusDateChange(appt.date);
                setSelectedId(appt.id);
              }}
            >
              {appt.source === 'Contrato Noiva' && (
                <Sparkles size={12} strokeWidth={1.8} style={{ color: '#8C6453' }} />
              )}
              <span>{appt.client_name}</span>
              <span className="tabular" style={{ color: '#8C6453', fontWeight: 600 }}>
                {formatDateBr(appt.date).slice(0, 5)} · {appt.time}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Selected Appointment Quick Action & Direct Cross-Month Move Bar */}
      <AnimatePresence>
        {selectedAppt && (
          <motion.div
            key={`quick-${selectedAppt.id}`}
            className="agenda-quick-panel"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '1rem',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '1.02rem', color: '#1C1513' }}>
                    {selectedAppt.client_name}
                  </strong>
                  <span className={`status-badge status-badge--${selectedAppt.status}`}>
                    {selectedAppt.status}
                  </span>
                  {selectedAppt.source === 'Contrato Noiva' && (
                    <span className="source-tag source-tag--bridal" style={{ marginLeft: 0 }}>
                      Contrato Noiva
                    </span>
                  )}
                </div>
                <div style={{ marginTop: '0.25rem', fontSize: '0.84rem', color: '#584B45' }}>
                  {selectedAppt.service_name} ·{' '}
                  <span className="tabular" style={{ color: '#8C6453', fontWeight: 600 }}>
                    {formatDateBr(selectedAppt.date)} às {selectedAppt.time}
                  </span>{' '}
                  · <span className="tabular">{formatCurrency(selectedAppt.price)}</span>
                </div>
                {selectedAppt.notes && (
                  <div style={{ marginTop: '0.28rem', fontSize: '0.78rem', color: '#786A62' }}>
                    {selectedAppt.notes}
                  </div>
                )}
              </div>

              <button
                type="button"
                className="crm-btn crm-btn--sm"
                onClick={() => setSelectedId(null)}
                aria-label="Fechar detalhes do atendimento"
              >
                <X size={15} strokeWidth={1.7} />
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.85rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid #EAE1DA',
              }}
            >
              {/* Direct Cross-Month Move + Quick Nudge */}
              <div className="agenda-quick-nudge">
                <form
                  className="agenda-direct-move"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (moveDateInput && moveTimeInput) {
                      void tryMoveAppointment(selectedAppt, moveDateInput, moveTimeInput);
                    }
                  }}
                >
                  <span className="agenda-direct-move__label">
                    <Clock size={13} strokeWidth={1.7} />
                    Mover para:
                  </span>
                  <input
                    type="date"
                    aria-label="Nova data do atendimento"
                    value={moveDateInput}
                    onChange={(e) => setMoveDateInput(e.target.value)}
                    required
                  />
                  <input
                    type="time"
                    aria-label="Novo horário do atendimento"
                    value={moveTimeInput}
                    onChange={(e) => setMoveTimeInput(e.target.value)}
                    required
                  />
                  <button type="submit" className="crm-btn crm-btn--sm crm-btn--primary">
                    Mover
                  </button>
                </form>

                <button
                  type="button"
                  className="crm-btn crm-btn--sm"
                  onClick={() =>
                    void tryMoveAppointment(
                      selectedAppt,
                      addDaysIso(selectedAppt.date, -1),
                      selectedAppt.time,
                    )
                  }
                >
                  -1 dia
                </button>
                <button
                  type="button"
                  className="crm-btn crm-btn--sm"
                  onClick={() =>
                    void tryMoveAppointment(
                      selectedAppt,
                      addDaysIso(selectedAppt.date, 1),
                      selectedAppt.time,
                    )
                  }
                >
                  +1 dia
                </button>
                <button
                  type="button"
                  className="crm-btn crm-btn--sm"
                  onClick={() =>
                    void tryMoveAppointment(
                      selectedAppt,
                      selectedAppt.date,
                      shiftTimeMinutes(selectedAppt.time, 60),
                    )
                  }
                >
                  +1 hora
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                <a
                  href={formatWhatsAppUrl(
                    selectedAppt.client_phone,
                    `Olá ${selectedAppt.client_name}, confirmamos seu atendimento de ${selectedAppt.service_name} no Aura Beauty Concept em ${formatDateBr(selectedAppt.date)} às ${selectedAppt.time}.`,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="crm-btn crm-btn--sm"
                >
                  <MessageCircle size={13} strokeWidth={1.7} />
                  <span>WhatsApp</span>
                </a>

                {selectedAppt.status === 'pendente' && (
                  <button
                    type="button"
                    className="crm-btn crm-btn--sm"
                    onClick={() => void onConfirm(selectedAppt.id)}
                  >
                    Confirmar
                  </button>
                )}

                {selectedAppt.status !== 'concluido' && selectedAppt.status !== 'cancelado' && (
                  <button
                    type="button"
                    className="crm-btn crm-btn--sm crm-btn--sage"
                    onClick={() => void onComplete(selectedAppt.id)}
                  >
                    <CheckCircle2 size={13} strokeWidth={1.7} />
                    <span>Concluir e Faturar</span>
                  </button>
                )}

                <button
                  type="button"
                  className="crm-btn crm-btn--sm"
                  onClick={() => onEdit(selectedAppt)}
                >
                  <Edit3 size={13} strokeWidth={1.7} />
                  <span>Editar</span>
                </button>

                <button
                  type="button"
                  className="crm-btn crm-btn--sm crm-btn--danger"
                  onClick={() => {
                    void onDelete(selectedAppt.id);
                    setSelectedId(null);
                  }}
                >
                  <Trash2 size={13} strokeWidth={1.7} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main 7-Day × 12-Hour Drag-and-Drop Grid (Strict 1 Active Client per Slot) */}
      <div className="agenda-grid-panel">
        <div className="agenda-grid-scroll">
          <div className="agenda-grid" role="grid" aria-label="Grade semanal arrastável de atendimentos">
            <div className="agenda-corner-head">Hora</div>
            {weekDays.map((day) => {
              const count = dayCounts.get(day.iso) ?? 0;
              return (
                <div
                  key={day.iso}
                  className={`agenda-day-head ${day.isToday ? 'agenda-day-head--today' : ''} ${
                    day.isSelectedDay ? 'agenda-day-head--selected' : ''
                  }`}
                >
                  <span className="agenda-day-head__dow">{day.dow}</span>
                  <span className="agenda-day-head__num">{day.dayNum}</span>
                  <span className="agenda-day-head__count">
                    {count === 0 ? day.monthShort : `${count} ${count === 1 ? 'horário' : 'horários'}`}
                  </span>
                </div>
              );
            })}

            {HOURS.map((hour) => {
              const hourLabel = `${String(hour).padStart(2, '0')}:00`;
              return (
                <div key={`row-${hour}`} style={{ display: 'contents' }}>
                  <div className="agenda-hour-label">{hourLabel}</div>

                  {weekDays.map((day) => {
                    const slotKey = `${day.iso}_${hour}`;
                    const cellEvents = slotMap.get(slotKey) ?? [];
                    const isHover = hoverSlotKey === slotKey;
                    const activeOccupant = findSlotOccupant(day.iso, hour, draggingId ?? undefined);
                    const isBlocked = draggingId !== null && activeOccupant !== null;
                    const hasAnyActiveEvent = cellEvents.some((ev) => ev.status !== 'cancelado');

                    return (
                      <div
                        key={slotKey}
                        data-slot-date={day.iso}
                        data-slot-time={hourLabel}
                        data-slot-occupied={hasAnyActiveEvent ? 'true' : 'false'}
                        className={`agenda-slot ${day.isToday ? 'agenda-slot--today' : ''} ${
                          day.isSelectedDay ? 'agenda-slot--selected' : ''
                        } ${
                          isHover
                            ? isBlocked
                              ? 'agenda-slot--blocked'
                              : 'agenda-slot--drag-over'
                            : ''
                        }`}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = isBlocked ? 'none' : 'move';
                          if (hoverSlotKey !== slotKey) setHoverSlotKey(slotKey);
                        }}
                        onDragEnter={(e) => {
                          e.preventDefault();
                          setHoverSlotKey(slotKey);
                        }}
                        onDragLeave={(e) => {
                          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                            setHoverSlotKey((prev) => (prev === slotKey ? null : prev));
                          }
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const rawId = e.dataTransfer.getData('text/plain');
                          void handleDropOnSlot(day.iso, hour, rawId);
                        }}
                      >
                        {cellEvents.map((appt) => {
                          const isDragging = draggingId === appt.id;
                          const isSelected = selectedId === appt.id;
                          const isBridal =
                            appt.source === 'Contrato Noiva' || appt.category === 'Noivas';

                          return (
                            <div
                              key={appt.id}
                              draggable
                              data-appointment-id={appt.id}
                              role="button"
                              tabIndex={0}
                              className={`agenda-event-card agenda-event-card--${appt.status} ${
                                isBridal ? 'agenda-event-card--bridal' : ''
                              } ${isDragging ? 'agenda-event-card--dragging' : ''} ${
                                isSelected ? 'agenda-event-card--selected' : ''
                              }`}
                              onDragStart={(e) => {
                                e.dataTransfer.setData('text/plain', String(appt.id));
                                e.dataTransfer.effectAllowed = 'move';
                                setDraggingId(appt.id);
                              }}
                              onDragEnd={() => {
                                setDraggingId(null);
                                setHoverSlotKey(null);
                              }}
                              onClick={() =>
                                setSelectedId((prev) => (prev === appt.id ? null : appt.id))
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setSelectedId((prev) => (prev === appt.id ? null : appt.id));
                                }
                              }}
                              title={`Arraste para mover ${appt.client_name} para um horário livre ou clique para mover para outro mês`}
                            >
                              <div className="agenda-event-card__top">
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.32rem',
                                    minWidth: 0,
                                  }}
                                >
                                  <span className="agenda-event-card__time">{appt.time}</span>
                                  {appt.source === 'Contrato Noiva' && (
                                    <span className="agenda-event-card__bridal-pill">Noiva</span>
                                  )}
                                </span>
                                <GripVertical
                                  size={12}
                                  strokeWidth={1.8}
                                  className="agenda-event-card__grip"
                                />
                              </div>
                              <div className="agenda-event-card__client">{appt.client_name}</div>
                              <div className="agenda-event-card__service">{appt.service_name}</div>
                              <div className="agenda-event-card__meta">
                                <span className="agenda-event-card__price tabular">
                                  {formatCurrency(appt.price)}
                                </span>
                              </div>
                            </div>
                          );
                        })}

                        {isHover && (
                          <div
                            className={`agenda-drop-badge ${
                              isBlocked ? 'agenda-drop-badge--blocked' : ''
                            }`}
                          >
                            {isBlocked && activeOccupant ? (
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.28rem',
                                }}
                              >
                                <Lock size={10} strokeWidth={2.2} />
                                Ocupado ({activeOccupant.client_name.split(' ')[0]})
                              </span>
                            ) : (
                              `Soltar · ${day.dow} ${hourLabel}`
                            )}
                          </div>
                        )}

                        {!isHover && !hasAnyActiveEvent && (
                          <button
                            type="button"
                            className="agenda-slot__add-btn"
                            onClick={() => onQuickCreate(day.iso, hourLabel)}
                          >
                            <Plus size={11} strokeWidth={2} style={{ verticalAlign: '-1px' }} />{' '}
                            Agendar
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
