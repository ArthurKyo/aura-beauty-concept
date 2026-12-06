import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import { createAuthMiddleware, type AuthenticatedRequest } from '../middleware/auth.js';
import { AuthService } from '../services/authService.js';
import { AppointmentService } from '../services/appointmentService.js';
import { FinanceService } from '../services/financeService.js';
import { InventoryService } from '../services/inventoryService.js';
import { ClientService } from '../services/clientService.js';
import { DashboardService } from '../services/dashboardService.js';
import { HttpError } from '../utils/httpError.js';

const loginSchema = z.object({
  email: z.string().email('Informe um e-mail válido.'),
  password: z.string().min(4, 'Informe sua senha de acesso.'),
});

const publicBookingSchema = z.object({
  client_name: z.string().min(2, 'Informe seu nome completo.'),
  client_phone: z.string().min(8, 'Informe um WhatsApp ou telefone válido.'),
  service_id: z.number().int().positive().optional(),
  service_name: z.string().min(2, 'Selecione um protocolo.'),
  category: z.string().min(2).default('Maquiagem'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Informe a data no formato AAAA-MM-DD.'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Informe o horário no formato HH:MM.'),
  price: z.number().nonnegative().default(0),
  duration_minutes: z.number().int().positive().default(90),
  source: z.enum(['Site', 'Contrato Noiva']).optional(),
  notes: z.string().max(900).optional(),
});

const createAppointmentSchema = publicBookingSchema.extend({
  client_id: z.number().int().positive().nullable().optional(),
  status: z.enum(['pendente', 'confirmado', 'concluido', 'cancelado']).optional(),
  payment_method: z.string().min(2).max(40).optional(),
  source: z.string().min(2).max(40).optional(),
});

const updateAppointmentSchema = createAppointmentSchema.partial();

const completeAppointmentSchema = z.object({
  payment_method: z.string().min(2).max(40).optional(),
  amount: z.number().nonnegative().optional(),
});

const createTransactionSchema = z.object({
  type: z.enum(['entrada', 'saida']),
  category: z.string().min(2, 'Informe a categoria.'),
  description: z.string().min(2, 'Descreva o lançamento.'),
  amount: z.number().positive('O valor deve ser maior que zero.'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida.'),
  payment_method: z.string().min(2).max(40).optional(),
  client_name: z.string().max(120).optional(),
  notes: z.string().max(500).optional(),
});

const createInventorySchema = z.object({
  name: z.string().min(2, 'Informe o nome do produto.'),
  brand: z.string().min(1, 'Informe a marca.'),
  category: z.string().min(2, 'Informe a categoria.'),
  sku: z.string().max(60).optional(),
  quantity: z.number().int().nonnegative('Quantidade não pode ser negativa.'),
  min_quantity: z.number().int().nonnegative('Estoque mínimo inválido.'),
  unit: z.string().min(1).max(24).optional(),
  unit_cost: z.number().nonnegative('Custo unitário inválido.'),
  expiry_date: z.string().max(20).optional(),
  notes: z.string().max(400).optional(),
});

const updateInventorySchema = createInventorySchema.partial();

const adjustStockSchema = z.object({
  delta: z.number().int().refine((v) => v !== 0, 'O ajuste deve ser diferente de zero.'),
});

const createClientSchema = z.object({
  name: z.string().min(2, 'Informe o nome da cliente.'),
  phone: z.string().min(8, 'Informe o telefone/WhatsApp.'),
  email: z.string().max(120).optional(),
  instagram: z.string().max(80).optional(),
  skin_profile: z.string().max(160).optional(),
  notes: z.string().max(600).optional(),
});

const updateClientSchema = createClientSchema.partial();

const monthlyGoalSchema = z.object({
  goal: z.number().positive('A meta mensal deve ser maior que zero.'),
});

function parseIdParam(raw: string | string[] | undefined): number {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, 'INVALID_ID', 'Identificador inválido na rota.');
  }
  return id;
}

export function createApiRouter(db: DatabaseSync, authSecret: string): Router {
  const router = Router();
  const requireAuth = createAuthMiddleware(authSecret);

  const authService = new AuthService(db, authSecret);
  const appointmentService = new AppointmentService(db);
  const financeService = new FinanceService(db);
  const inventoryService = new InventoryService(db);
  const clientService = new ClientService(db);
  const dashboardService = new DashboardService(db);

  router.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'aura-beauty-concept-api' });
  });

  // Public site catalog & online booking concierge
  router.get('/public/services', (_req, res) => {
    const rows = db
      .prepare('SELECT * FROM services WHERE active = 1 ORDER BY id ASC')
      .all() as Array<{
      id: number;
      slug: string;
      name: string;
      category: string;
      duration_minutes: number;
      price: number;
      description: string;
      highlights_json: string;
      image_url: string;
    }>;

    const services = rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      category: row.category,
      duration_minutes: row.duration_minutes,
      price: row.price,
      description: row.description,
      highlights: JSON.parse(row.highlights_json) as string[],
      image_url: row.image_url,
    }));
    res.json({ services });
  });

  router.post('/public/bookings', (req, res, next) => {
    try {
      const parsed = publicBookingSchema.parse(req.body);
      const created = appointmentService.create({
        ...parsed,
        status: 'pendente',
        source: parsed.source ?? 'Site',
        payment_method: parsed.source === 'Contrato Noiva' ? 'Sinal 30% em contrato' : 'A definir no ateliê',
      });
      res.status(201).json({
        appointment: created,
        message:
          parsed.source === 'Contrato Noiva'
            ? 'Pré-contrato de noiva registrado no ateliê. Samya Wanderley confirmará a disponibilidade da data pelo WhatsApp.'
            : 'Solicitação de reserva registrada no ateliê. Entraremos em contato pelo WhatsApp.',
      });
    } catch (err) {
      next(err);
    }
  });

  // Authentication
  router.post('/auth/login', (req, res, next) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      const session = authService.login(email, password);
      res.json(session);
    } catch (err) {
      next(err);
    }
  });

  router.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res, next) => {
    try {
      const user = authService.getUserById(req.user!.sub);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  });

  // Protected CRM routes
  router.use(requireAuth);

  router.get('/dashboard', (_req, res, next) => {
    try {
      res.json(dashboardService.getOverview());
    } catch (err) {
      next(err);
    }
  });

  // Appointments
  router.get('/appointments', (req, res, next) => {
    try {
      const status = typeof req.query.status === 'string' ? req.query.status : undefined;
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const date = typeof req.query.date === 'string' ? req.query.date : undefined;
      res.json({ appointments: appointmentService.list({ status, search, date }) });
    } catch (err) {
      next(err);
    }
  });

  router.post('/appointments', (req, res, next) => {
    try {
      const payload = createAppointmentSchema.parse(req.body);
      const appointment = appointmentService.create(payload);
      res.status(201).json({ appointment });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/appointments/:id', (req, res, next) => {
    try {
      const id = parseIdParam(req.params.id);
      const payload = updateAppointmentSchema.parse(req.body);
      const appointment = appointmentService.update(id, payload);
      res.json({ appointment });
    } catch (err) {
      next(err);
    }
  });

  router.post('/appointments/:id/complete', (req, res, next) => {
    try {
      const id = parseIdParam(req.params.id);
      const payload = completeAppointmentSchema.parse(req.body ?? {});
      const result = appointmentService.completeAndBill(id, payload);
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  router.delete('/appointments/:id', (req, res, next) => {
    try {
      const id = parseIdParam(req.params.id);
      appointmentService.remove(id);
      res.json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  // Financial transactions & monthly revenue goal
  router.get('/transactions', (req, res, next) => {
    try {
      const type = typeof req.query.type === 'string' ? req.query.type : undefined;
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;
      const month = typeof req.query.month === 'string' ? req.query.month : undefined;
      res.json(financeService.list({ type, category, month }));
    } catch (err) {
      next(err);
    }
  });

  router.post('/transactions', (req, res, next) => {
    try {
      const payload = createTransactionSchema.parse(req.body);
      const transaction = financeService.create(payload);
      res.status(201).json({ transaction });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/transactions/:id', (req, res, next) => {
    try {
      const id = parseIdParam(req.params.id);
      financeService.remove(id);
      res.json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/settings/monthly-goal', (req, res, next) => {
    try {
      const { goal } = monthlyGoalSchema.parse(req.body);
      const updatedGoal = financeService.setMonthlyGoal(goal);
      res.json({ monthlyGoal: updatedGoal });
    } catch (err) {
      next(err);
    }
  });

  // Inventory
  router.get('/inventory', (req, res, next) => {
    try {
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const lowStockOnly = req.query.lowStock === 'true';
      res.json(inventoryService.list({ category, search, lowStockOnly }));
    } catch (err) {
      next(err);
    }
  });

  router.post('/inventory', (req, res, next) => {
    try {
      const payload = createInventorySchema.parse(req.body);
      const item = inventoryService.create(payload);
      res.status(201).json({ item });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/inventory/:id', (req, res, next) => {
    try {
      const id = parseIdParam(req.params.id);
      const payload = updateInventorySchema.parse(req.body);
      const item = inventoryService.update(id, payload);
      res.json({ item });
    } catch (err) {
      next(err);
    }
  });

  router.post('/inventory/:id/adjust', (req, res, next) => {
    try {
      const id = parseIdParam(req.params.id);
      const { delta } = adjustStockSchema.parse(req.body);
      const item = inventoryService.adjustStock(id, delta);
      res.json({ item });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/inventory/:id', (req, res, next) => {
    try {
      const id = parseIdParam(req.params.id);
      inventoryService.remove(id);
      res.json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  // Clients
  router.get('/clients', (req, res, next) => {
    try {
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      res.json({ clients: clientService.list(search) });
    } catch (err) {
      next(err);
    }
  });

  router.post('/clients', (req, res, next) => {
    try {
      const payload = createClientSchema.parse(req.body);
      const client = clientService.create(payload);
      res.status(201).json({ client });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/clients/:id', (req, res, next) => {
    try {
      const id = parseIdParam(req.params.id);
      const payload = updateClientSchema.parse(req.body);
      const client = clientService.update(id, payload);
      res.json({ client });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/clients/:id', (req, res, next) => {
    try {
      const id = parseIdParam(req.params.id);
      clientService.remove(id);
      res.json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
