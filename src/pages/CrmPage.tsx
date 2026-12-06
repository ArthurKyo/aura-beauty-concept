import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarDays,
  CalendarPlus,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  RotateCcw,
  TrendingUp,
  Users,
} from 'lucide-react';
import { EDITORIAL_EASE } from '../components/motion/MotionPrimitives';
import { useAuth } from '../context/AuthContext';
import {
  api,
  ApiError,
  type Appointment,
  type ClientProfile,
  type DashboardOverview,
  type FinanceSummary,
  type InventoryItem,
  type InventorySummary,
  type ServiceItem,
  type Transaction,
} from '../lib/api';
import { formatDateBr } from '../lib/format';
import { AuraWordmark } from '../components/AuraWordmark';
import { assetUrl } from '../lib/assets';
import { OverviewTab } from '../components/crm/OverviewTab';
import { AppointmentsTab } from '../components/crm/AppointmentsTab';
import { FinanceTab } from '../components/crm/FinanceTab';
import { InventoryTab } from '../components/crm/InventoryTab';
import { ClientsTab } from '../components/crm/ClientsTab';

type CrmTab = 'visao-geral' | 'agendamentos' | 'faturamento' | 'estoque' | 'clientes';

interface ToastPayload {
  id: number;
  message: string;
  undoLabel?: string;
  onUndo?: () => Promise<void>;
}

const TAB_META: Record<CrmTab, { title: string; label: string }> = {
  'visao-geral': { title: 'Visão geral', label: 'Visão geral' },
  agendamentos: { title: 'Agenda', label: 'Agendamentos' },
  faturamento: { title: 'Faturamento e caixa', label: 'Faturamento' },
  estoque: { title: 'Estoque de produtos', label: 'Estoque' },
  clientes: { title: 'Clientes', label: 'Clientes' },
};

export function CrmPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<CrmTab>('visao-geral');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<ToastPayload | null>(null);
  const [quickCreateApptSignal, setQuickCreateApptSignal] = useState(0);
  const toastTimerRef = useRef<number | null>(null);

  const [dashboard, setDashboard] = useState<DashboardOverview | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [financeSummary, setFinanceSummary] = useState<FinanceSummary>({
    totalRevenue: 0,
    totalExpenses: 0,
    netProfit: 0,
    monthlyGoal: 26000,
    currentMonthRevenue: 0,
  });
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [inventorySummary, setInventorySummary] = useState<InventorySummary>({
    totalSkus: 0,
    totalUnits: 0,
    lowStockCount: 0,
    totalValuation: 0,
  });
  const [clients, setClients] = useState<ClientProfile[]>([]);

  const showToast = useCallback(
    (message: string, undo?: { label: string; action: () => Promise<void> }) => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      const id = Date.now();
      setToast({
        id,
        message,
        undoLabel: undo?.label,
        onUndo: undo?.action,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, undo ? 6200 : 3600);
    },
    [],
  );

  const switchTab = useCallback((tab: CrmTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const refreshAll = useCallback(async () => {
    try {
      const [dashRes, svcRes, apptRes, txRes, invRes, cliRes] = await Promise.all([
        api.getDashboard(),
        api.getPublicServices(),
        api.getAppointments(),
        api.getTransactions(),
        api.getInventory(),
        api.getClients(),
      ]);
      setDashboard(dashRes);
      setServices(svcRes.services);
      setAppointments(apptRes.appointments);
      setTransactions(txRes.items);
      setFinanceSummary(txRes.summary);
      setInventory(invRes.items);
      setInventorySummary(invRes.summary);
      setClients(cliRes.clients);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        navigate('/login', { replace: true });
      } else {
        showToast(err instanceof ApiError ? err.message : 'Erro ao atualizar os dados do CRM.');
      }
    } finally {
      setLoading(false);
    }
  }, [logout, navigate, showToast]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const handleAction = async (fn: () => Promise<void>, successMessage: string) => {
    try {
      await fn();
      await refreshAll();
      showToast(successMessage);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Não foi possível concluir a ação.');
      throw err;
    }
  };

  /**
   * Optimistic Drag-and-Drop / Quick-Move Rescheduling:
   * Moves the appointment immediately in UI, persists PATCH /api/appointments/:id in SQLite,
   * and offers a 1-click Undo button in the toast.
   */
  const handleRescheduleAppointment = useCallback(
    async (appt: Appointment, newDate: string, newTime: string) => {
      const prevDate = appt.date;
      const prevTime = appt.time;

      setAppointments((prev) =>
        prev.map((item) =>
          item.id === appt.id ? { ...item, date: newDate, time: newTime } : item,
        ),
      );

      try {
        await api.updateAppointment(appt.id, { date: newDate, time: newTime });
        void refreshAll();
        showToast(
          `${appt.client_name} reagendada para ${formatDateBr(newDate)} às ${newTime}.`,
          {
            label: 'Desfazer',
            action: async () => {
              setAppointments((prev) =>
                prev.map((item) =>
                  item.id === appt.id ? { ...item, date: prevDate, time: prevTime } : item,
                ),
              );
              await api.updateAppointment(appt.id, { date: prevDate, time: prevTime });
              await refreshAll();
              showToast(
                `Horário de ${appt.client_name} restaurado para ${formatDateBr(prevDate)} às ${prevTime}.`,
              );
            },
          },
        );
      } catch (err) {
        // Revert optimistic update on failure
        setAppointments((prev) =>
          prev.map((item) =>
            item.id === appt.id ? { ...item, date: prevDate, time: prevTime } : item,
          ),
        );
        showToast(
          err instanceof ApiError ? err.message : 'Não foi possível mover o agendamento.',
        );
      }
    },
    [refreshAll, showToast],
  );

  const handleBlockedSlot = useCallback(
    (occupant: Appointment, targetDate: string, targetTime: string) => {
      showToast(
        `Horário bloqueado: ${occupant.client_name} já ocupa ${formatDateBr(targetDate)} às ${occupant.time} (não é permitido sobrepor ${targetTime}).`,
      );
    },
    [showToast],
  );

  const todayFormatted = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="crm-shell">
      <aside className={`crm-sidebar ${sidebarOpen ? 'crm-sidebar--open' : ''}`}>
        <div>
          <div className="crm-sidebar__brand">
            <AuraWordmark compact tone="dark" />
            <div className="crm-owner-card">
              <img src={assetUrl('/images/curated/samya-ceo.jpg')} alt={user?.name ?? 'Samya Wanderley'} />
              <div>
                <div className="crm-owner-card__name">{user?.name ?? 'Samya Wanderley'}</div>
                <div className="crm-owner-card__role">{user?.role ?? 'CEO & Diretora Criativa'}</div>
              </div>
            </div>
          </div>

          <div className="crm-nav-section-label">Gestão</div>
          <nav className="crm-nav" aria-label="Módulos do CRM">
            <button
              type="button"
              className={`crm-nav__btn ${activeTab === 'visao-geral' ? 'crm-nav__btn--active' : ''}`}
              onClick={() => switchTab('visao-geral')}
            >
              <span className="crm-nav__left">
                <LayoutDashboard size={16} strokeWidth={1.7} />
                <span>Visão geral</span>
              </span>
            </button>

            <button
              type="button"
              className={`crm-nav__btn ${activeTab === 'agendamentos' ? 'crm-nav__btn--active' : ''}`}
              onClick={() => switchTab('agendamentos')}
            >
              <span className="crm-nav__left">
                <CalendarDays size={16} strokeWidth={1.7} />
                <span>Agendamentos</span>
              </span>
              {dashboard && dashboard.kpis.onlineRequestsCount > 0 && (
                <span className="crm-nav__badge tabular">{dashboard.kpis.onlineRequestsCount}</span>
              )}
            </button>

            <button
              type="button"
              className={`crm-nav__btn ${activeTab === 'faturamento' ? 'crm-nav__btn--active' : ''}`}
              onClick={() => switchTab('faturamento')}
            >
              <span className="crm-nav__left">
                <TrendingUp size={16} strokeWidth={1.7} />
                <span>Faturamento</span>
              </span>
            </button>

            <button
              type="button"
              className={`crm-nav__btn ${activeTab === 'estoque' ? 'crm-nav__btn--active' : ''}`}
              onClick={() => switchTab('estoque')}
            >
              <span className="crm-nav__left">
                <Package size={16} strokeWidth={1.7} />
                <span>Estoque</span>
              </span>
              {inventorySummary.lowStockCount > 0 && (
                <span className="crm-nav__badge tabular">{inventorySummary.lowStockCount}</span>
              )}
            </button>

            <button
              type="button"
              className={`crm-nav__btn ${activeTab === 'clientes' ? 'crm-nav__btn--active' : ''}`}
              onClick={() => switchTab('clientes')}
            >
              <span className="crm-nav__left">
                <Users size={16} strokeWidth={1.7} />
                <span>Clientes</span>
              </span>
            </button>
          </nav>
        </div>

        <div className="crm-sidebar__footer">
          <Link to="/" className="crm-footer-link">
            <ExternalLink size={15} strokeWidth={1.7} />
            <span>Ver site</span>
          </Link>
          <button
            type="button"
            className="crm-footer-link"
            onClick={() => {
              logout();
              navigate('/login', { replace: true });
            }}
          >
            <LogOut size={15} strokeWidth={1.7} />
            <span>Encerrar sessão</span>
          </button>
        </div>
      </aside>

      <div className="crm-main">
        <header className="crm-topbar">
          <div className="crm-topbar__left">
            <button
              type="button"
              className="crm-mobile-toggle"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Abrir navegação do CRM"
            >
              <Menu size={18} strokeWidth={1.6} />
            </button>
            <div>
              <h1 className="crm-topbar__title">{TAB_META[activeTab].title}</h1>
              <div className="crm-topbar__date">{todayFormatted}</div>
            </div>
          </div>

          <div className="crm-topbar__actions">
            {activeTab !== 'agendamentos' && (
              <button
                type="button"
                className="crm-btn crm-btn--sm"
                onClick={() => switchTab('agendamentos')}
              >
                <CalendarDays size={14} strokeWidth={1.7} />
                <span>Abrir agenda</span>
              </button>
            )}
            <button
              type="button"
              className="crm-btn crm-btn--sm crm-btn--primary"
              onClick={() => {
                setActiveTab('agendamentos');
                setSidebarOpen(false);
                setQuickCreateApptSignal((n) => n + 1);
              }}
            >
              <CalendarPlus size={14} strokeWidth={1.8} />
              <span>Novo horário</span>
            </button>
          </div>
        </header>

        <main className="crm-content">
          {loading || !dashboard ? (
            <div className="crm-empty">Carregando indicadores do ateliê...</div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                style={{ display: 'flex', flexDirection: 'column', gap: '1.6rem' }}
              >
                {activeTab === 'visao-geral' && (
                  <OverviewTab
                    data={dashboard}
                    onNavigateTab={(tab) => switchTab(tab)}
                    onConfirmAppointment={(id) =>
                      handleAction(
                        async () => {
                          await api.updateAppointment(id, { status: 'confirmado' });
                        },
                        'Agendamento confirmado.',
                      )
                    }
                    onCompleteAppointment={(id) =>
                      handleAction(
                        async () => {
                          await api.completeAppointment(id);
                        },
                        'Atendimento concluído e lançado no faturamento.',
                      )
                    }
                    onQuickRestock={(itemId) =>
                      handleAction(
                        async () => {
                          await api.adjustInventoryStock(itemId, 1);
                        },
                        'Estoque atualizado (+1 unidade).',
                      )
                    }
                  />
                )}

                {activeTab === 'agendamentos' && (
                  <AppointmentsTab
                    appointments={appointments}
                    services={services}
                    quickCreateSignal={quickCreateApptSignal}
                    onCreate={(payload) =>
                      handleAction(
                        async () => {
                          await api.createAppointment(payload);
                        },
                        'Agendamento registrado na agenda.',
                      )
                    }
                    onUpdate={(id, payload) =>
                      handleAction(
                        async () => {
                          await api.updateAppointment(id, payload);
                        },
                        'Agendamento atualizado.',
                      )
                    }
                    onReschedule={handleRescheduleAppointment}
                    onBlockedSlot={handleBlockedSlot}
                    onComplete={(id) =>
                      handleAction(
                        async () => {
                          await api.completeAppointment(id);
                        },
                        'Atendimento concluído e valor registrado no caixa.',
                      )
                    }
                    onDelete={(id) =>
                      handleAction(
                        async () => {
                          await api.deleteAppointment(id);
                        },
                        'Agendamento removido.',
                      )
                    }
                  />
                )}

                {activeTab === 'faturamento' && (
                  <FinanceTab
                    transactions={transactions}
                    summary={financeSummary}
                    monthlySeries={dashboard.monthlySeries}
                    onCreate={(payload) =>
                      handleAction(
                        async () => {
                          await api.createTransaction(payload);
                        },
                        'Lançamento financeiro salvo.',
                      )
                    }
                    onDelete={(id) =>
                      handleAction(
                        async () => {
                          await api.deleteTransaction(id);
                        },
                        'Lançamento removido.',
                      )
                    }
                    onUpdateGoal={(goal) =>
                      handleAction(
                        async () => {
                          await api.updateMonthlyGoal(goal);
                        },
                        'Meta mensal atualizada.',
                      )
                    }
                  />
                )}

                {activeTab === 'estoque' && (
                  <InventoryTab
                    items={inventory}
                    summary={inventorySummary}
                    onCreate={(payload) =>
                      handleAction(
                        async () => {
                          await api.createInventoryItem(payload);
                        },
                        'Produto adicionado ao estoque.',
                      )
                    }
                    onUpdate={(id, payload) =>
                      handleAction(
                        async () => {
                          await api.updateInventoryItem(id, payload);
                        },
                        'Produto atualizado.',
                      )
                    }
                    onAdjust={(id, delta) =>
                      handleAction(
                        async () => {
                          await api.adjustInventoryStock(id, delta);
                        },
                        delta > 0 ? 'Entrada registrada no estoque.' : 'Baixa registrada no estoque.',
                      )
                    }
                    onDelete={(id) =>
                      handleAction(
                        async () => {
                          await api.deleteInventoryItem(id);
                        },
                        'Produto removido do estoque.',
                      )
                    }
                  />
                )}

                {activeTab === 'clientes' && (
                  <ClientsTab
                    clients={clients}
                    onCreate={(payload) =>
                      handleAction(
                        async () => {
                          await api.createClient(payload);
                        },
                        'Cliente adicionada ao dossiê.',
                      )
                    }
                    onUpdate={(id, payload) =>
                      handleAction(
                        async () => {
                          await api.updateClient(id, payload);
                        },
                        'Dossiê da cliente atualizado.',
                      )
                    }
                    onDelete={(id) =>
                      handleAction(
                        async () => {
                          await api.deleteClient(id);
                        },
                        'Cadastro da cliente removido.',
                      )
                    }
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="crm-toast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
          >
            <span>{toast.message}</span>
            {toast.undoLabel && toast.onUndo && (
              <button
                type="button"
                className="crm-toast__undo"
                onClick={() => {
                  const fn = toast.onUndo;
                  setToast(null);
                  if (fn) void fn();
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.32rem' }}>
                  <RotateCcw size={12} strokeWidth={2} />
                  {toast.undoLabel}
                </span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
