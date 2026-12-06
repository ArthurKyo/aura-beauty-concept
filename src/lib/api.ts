export interface ServiceItem {
  id: number;
  slug: string;
  name: string;
  category: string;
  duration_minutes: number;
  price: number;
  description: string;
  highlights: string[];
  image_url: string;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export type AppointmentStatus = 'pendente' | 'confirmado' | 'concluido' | 'cancelado';

export interface Appointment {
  id: number;
  client_id: number | null;
  client_name: string;
  client_phone: string;
  service_id: number | null;
  service_name: string;
  category: string;
  date: string;
  time: string;
  duration_minutes: number;
  price: number;
  status: AppointmentStatus;
  payment_method: string;
  source: string;
  notes: string;
  transaction_id: number | null;
  created_at: string;
}

export interface Transaction {
  id: number;
  type: 'entrada' | 'saida';
  category: string;
  description: string;
  amount: number;
  date: string;
  payment_method: string;
  appointment_id: number | null;
  client_name: string;
  notes: string;
}

export interface FinanceSummary {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  monthlyGoal: number;
  currentMonthRevenue: number;
}

export interface InventoryItem {
  id: number;
  name: string;
  brand: string;
  category: string;
  sku: string;
  quantity: number;
  min_quantity: number;
  unit: string;
  unit_cost: number;
  expiry_date: string;
  notes: string;
  updated_at: string;
}

export interface InventorySummary {
  totalSkus: number;
  totalUnits: number;
  lowStockCount: number;
  totalValuation: number;
}

export interface ClientProfile {
  id: number;
  name: string;
  phone: string;
  email: string;
  instagram: string;
  skin_profile: string;
  notes: string;
  created_at: string;
  visits_count: number;
  total_spent: number;
  last_visit: string | null;
}

export interface DashboardOverview {
  todayIso: string;
  kpis: {
    monthRevenue: number;
    monthExpenses: number;
    monthNetProfit: number;
    monthlyGoal: number;
    averageTicket: number;
    upcomingCount: number;
    onlineRequestsCount: number;
    lowStockCount: number;
    totalClients: number;
  };
  monthlySeries: Array<{
    monthKey: string;
    label: string;
    revenue: number;
    expenses: number;
  }>;
  categoryBreakdown: Array<{
    category: string;
    total: number;
  }>;
  upcomingAppointments: Appointment[];
  lowStockItems: InventoryItem[];
}

const TOKEN_STORAGE_KEY = 'aura_beauty_session_v1';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

import { handleDemoRequest } from './demoBackend';

const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (IS_DEMO_MODE) {
    return handleDemoRequest<T>(path, options);
  }

  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`/api${path}`, { ...options, headers });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;

  if (!response.ok) {
    throw new ApiError(
      response.status,
      typeof data.error === 'string' ? data.error : 'API_ERROR',
      typeof data.message === 'string' ? data.message : 'Não foi possível concluir a operação.',
    );
  }

  return data as T;
}

export const api = {
  getPublicServices: () => request<{ services: ServiceItem[] }>('/public/services'),
  createPublicBooking: (payload: {
    client_name: string;
    client_phone: string;
    service_id?: number;
    service_name: string;
    category: string;
    date: string;
    time: string;
    price: number;
    duration_minutes: number;
    source?: 'Site' | 'Contrato Noiva';
    notes?: string;
  }) =>
    request<{ appointment: Appointment; message: string }>('/public/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (email: string, password: string) =>
    request<{ token: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<{ user: AuthUser }>('/auth/me'),

  getDashboard: () => request<DashboardOverview>('/dashboard'),

  getAppointments: (params?: { status?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.status && params.status !== 'todos') query.set('status', params.status);
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return request<{ appointments: Appointment[] }>(`/appointments${qs ? `?${qs}` : ''}`);
  },
  createAppointment: (payload: Record<string, unknown>) =>
    request<{ appointment: Appointment }>('/appointments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateAppointment: (id: number, payload: Record<string, unknown>) =>
    request<{ appointment: Appointment }>(`/appointments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  completeAppointment: (id: number, payload?: { payment_method?: string; amount?: number }) =>
    request<{ appointment: Appointment; transactionId: number | null }>(
      `/appointments/${id}/complete`,
      { method: 'POST', body: JSON.stringify(payload ?? {}) },
    ),
  deleteAppointment: (id: number) =>
    request<{ deleted: boolean }>(`/appointments/${id}`, { method: 'DELETE' }),

  getTransactions: (params?: { type?: string; category?: string }) => {
    const query = new URLSearchParams();
    if (params?.type && params.type !== 'todos') query.set('type', params.type);
    if (params?.category && params.category !== 'todas') query.set('category', params.category);
    const qs = query.toString();
    return request<{ items: Transaction[]; summary: FinanceSummary }>(
      `/transactions${qs ? `?${qs}` : ''}`,
    );
  },
  createTransaction: (payload: Record<string, unknown>) =>
    request<{ transaction: Transaction }>('/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteTransaction: (id: number) =>
    request<{ deleted: boolean }>(`/transactions/${id}`, { method: 'DELETE' }),
  updateMonthlyGoal: (goal: number) =>
    request<{ monthlyGoal: number }>('/settings/monthly-goal', {
      method: 'PATCH',
      body: JSON.stringify({ goal }),
    }),

  getInventory: (params?: { category?: string; lowStock?: boolean; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'todas') query.set('category', params.category);
    if (params?.lowStock) query.set('lowStock', 'true');
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return request<{ items: InventoryItem[]; summary: InventorySummary }>(
      `/inventory${qs ? `?${qs}` : ''}`,
    );
  },
  createInventoryItem: (payload: Record<string, unknown>) =>
    request<{ item: InventoryItem }>('/inventory', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateInventoryItem: (id: number, payload: Record<string, unknown>) =>
    request<{ item: InventoryItem }>(`/inventory/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  adjustInventoryStock: (id: number, delta: number) =>
    request<{ item: InventoryItem }>(`/inventory/${id}/adjust`, {
      method: 'POST',
      body: JSON.stringify({ delta }),
    }),
  deleteInventoryItem: (id: number) =>
    request<{ deleted: boolean }>(`/inventory/${id}`, { method: 'DELETE' }),

  getClients: (search?: string) => {
    const qs = search ? `?search=${encodeURIComponent(search)}` : '';
    return request<{ clients: ClientProfile[] }>(`/clients${qs}`);
  },
  createClient: (payload: Record<string, unknown>) =>
    request<{ client: ClientProfile }>('/clients', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateClient: (id: number, payload: Record<string, unknown>) =>
    request<{ client: ClientProfile }>(`/clients/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteClient: (id: number) =>
    request<{ deleted: boolean }>(`/clients/${id}`, { method: 'DELETE' }),
};
