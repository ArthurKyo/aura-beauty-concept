import type { DatabaseSync } from 'node:sqlite';
import { HttpError } from '../utils/httpError.js';

export type AppointmentStatus = 'pendente' | 'confirmado' | 'concluido' | 'cancelado';

export interface AppointmentRecord {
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
  updated_at: string;
}

export interface CreateAppointmentInput {
  client_id?: number | null;
  client_name: string;
  client_phone: string;
  service_id?: number | null;
  service_name: string;
  category: string;
  date: string;
  time: string;
  duration_minutes?: number;
  price: number;
  status?: AppointmentStatus;
  payment_method?: string;
  source?: string;
  notes?: string;
}

export interface UpdateAppointmentInput {
  client_name?: string;
  client_phone?: string;
  service_name?: string;
  category?: string;
  date?: string;
  time?: string;
  duration_minutes?: number;
  price?: number;
  status?: AppointmentStatus;
  payment_method?: string;
  notes?: string;
}

function toHourBucket(timeStr: string): string {
  const [h] = timeStr.split(':');
  return String(Math.max(0, Math.min(23, Number(h) || 0))).padStart(2, '0');
}

function formatIsoToBr(iso: string): string {
  const [y, m, d] = iso.split('-');
  return d && m && y ? `${d}/${m}/${y}` : iso;
}

export class AppointmentService {
  constructor(private readonly db: DatabaseSync) {}

  private assertSlotAvailable(date: string, time: string, excludeId?: number): void {
    const targetHour = toHourBucket(time);
    const sameDayRows = this.db
      .prepare(
        excludeId
          ? "SELECT id, client_name, time FROM appointments WHERE date = ? AND status != 'cancelado' AND id != ?"
          : "SELECT id, client_name, time FROM appointments WHERE date = ? AND status != 'cancelado'",
      )
      .all(...(excludeId ? [date, excludeId] : [date])) as Array<{
      id: number;
      client_name: string;
      time: string;
    }>;

    const conflict = sameDayRows.find(
      (row) => row.time === time || toHourBucket(row.time) === targetHour,
    );

    if (conflict) {
      throw new HttpError(
        409,
        'TIME_SLOT_CONFLICT',
        `Horário indisponível: ${conflict.client_name} já ocupa o horário de ${conflict.time} em ${formatIsoToBr(date)}. Escolha outro horário livre.`,
      );
    }
  }

  list(filters?: { status?: string; search?: string; date?: string }): AppointmentRecord[] {
    const conditions: string[] = [];
    const params: (string | number)[] = [];

    if (filters?.status && filters.status !== 'todos') {
      conditions.push('status = ?');
      params.push(filters.status);
    }
    if (filters?.date) {
      conditions.push('date = ?');
      params.push(filters.date);
    }
    if (filters?.search && filters.search.trim()) {
      const q = `%${filters.search.trim()}%`;
      conditions.push('(client_name LIKE ? OR service_name LIKE ? OR client_phone LIKE ? OR notes LIKE ?)');
      params.push(q, q, q, q);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `SELECT * FROM appointments ${whereClause} ORDER BY date ASC, time ASC, id DESC`;
    return this.db.prepare(sql).all(...params) as unknown as AppointmentRecord[];
  }

  getById(id: number): AppointmentRecord {
    const row = this.db
      .prepare('SELECT * FROM appointments WHERE id = ?')
      .get(id) as unknown as AppointmentRecord | undefined;
    if (!row) {
      throw new HttpError(404, 'APPOINTMENT_NOT_FOUND', 'Agendamento não encontrado.');
    }
    return row;
  }

  create(input: CreateAppointmentInput): AppointmentRecord {
    const nextStatus = input.status ?? 'pendente';
    if (nextStatus !== 'cancelado') {
      this.assertSlotAvailable(input.date, input.time);
    }

    let clientId = input.client_id ?? null;

    if (!clientId) {
      const existingClient = this.db
        .prepare('SELECT id FROM clients WHERE phone = ? OR LOWER(name) = LOWER(?) LIMIT 1')
        .get(input.client_phone.trim(), input.client_name.trim()) as { id: number } | undefined;

      if (existingClient) {
        clientId = existingClient.id;
      } else {
        const clientResult = this.db
          .prepare('INSERT INTO clients (name, phone, notes) VALUES (?, ?, ?)')
          .run(input.client_name.trim(), input.client_phone.trim(), input.notes?.trim() || '');
        clientId = Number(clientResult.lastInsertRowid);
      }
    }

    const result = this.db
      .prepare(`
        INSERT INTO appointments
          (client_id, client_name, client_phone, service_id, service_name, category, date, time, duration_minutes, price, status, payment_method, source, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        clientId,
        input.client_name.trim(),
        input.client_phone.trim(),
        input.service_id ?? null,
        input.service_name.trim(),
        input.category.trim(),
        input.date,
        input.time,
        input.duration_minutes ?? 90,
        input.price,
        input.status ?? 'pendente',
        input.payment_method ?? 'PIX',
        input.source ?? 'Ateliê',
        input.notes?.trim() ?? '',
      );

    return this.getById(Number(result.lastInsertRowid));
  }

  update(id: number, input: UpdateAppointmentInput): AppointmentRecord {
    const current = this.getById(id);
    const nextDate = input.date ?? current.date;
    const nextTime = input.time ?? current.time;
    const nextStatus = input.status ?? current.status;

    if (nextStatus !== 'cancelado') {
      this.assertSlotAvailable(nextDate, nextTime, id);
    }

    this.db
      .prepare(`
        UPDATE appointments
        SET client_name = ?,
            client_phone = ?,
            service_name = ?,
            category = ?,
            date = ?,
            time = ?,
            duration_minutes = ?,
            price = ?,
            status = ?,
            payment_method = ?,
            notes = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `)
      .run(
        input.client_name?.trim() ?? current.client_name,
        input.client_phone?.trim() ?? current.client_phone,
        input.service_name?.trim() ?? current.service_name,
        input.category?.trim() ?? current.category,
        input.date ?? current.date,
        input.time ?? current.time,
        input.duration_minutes ?? current.duration_minutes,
        input.price ?? current.price,
        input.status ?? current.status,
        input.payment_method ?? current.payment_method,
        input.notes !== undefined ? input.notes.trim() : current.notes,
        id,
      );

    return this.getById(id);
  }

  completeAndBill(
    id: number,
    options?: { payment_method?: string; amount?: number },
  ): { appointment: AppointmentRecord; transactionId: number | null } {
    const current = this.getById(id);
    const paymentMethod = options?.payment_method || current.payment_method || 'PIX';
    const finalAmount = options?.amount ?? current.price;

    if (current.status === 'concluido' && current.transaction_id) {
      return { appointment: current, transactionId: current.transaction_id };
    }

    let transactionId = current.transaction_id;
    if (!transactionId && finalAmount > 0) {
      const txResult = this.db
        .prepare(`
          INSERT INTO transactions
            (type, category, description, amount, date, payment_method, appointment_id, client_name, notes)
          VALUES ('entrada', ?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .run(
          current.category,
          `${current.service_name} — ${current.client_name}`,
          finalAmount,
          current.date,
          paymentMethod,
          current.id,
          current.client_name,
          'Lançamento automático ao concluir atendimento no CRM',
        );
      transactionId = Number(txResult.lastInsertRowid);
    }

    this.db
      .prepare(`
        UPDATE appointments
        SET status = 'concluido',
            payment_method = ?,
            price = ?,
            transaction_id = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `)
      .run(paymentMethod, finalAmount, transactionId, id);

    return { appointment: this.getById(id), transactionId };
  }

  remove(id: number): void {
    this.getById(id);
    this.db.prepare('DELETE FROM appointments WHERE id = ?').run(id);
  }
}
