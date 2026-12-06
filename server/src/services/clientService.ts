import type { DatabaseSync } from 'node:sqlite';
import { HttpError } from '../utils/httpError.js';

export interface ClientWithStats {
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

export interface CreateClientInput {
  name: string;
  phone: string;
  email?: string;
  instagram?: string;
  skin_profile?: string;
  notes?: string;
}

export class ClientService {
  constructor(private readonly db: DatabaseSync) {}

  list(search?: string): ClientWithStats[] {
    const q = search?.trim() ? `%${search.trim()}%` : null;
    const where = q ? 'WHERE c.name LIKE ? OR c.phone LIKE ? OR c.instagram LIKE ? OR c.skin_profile LIKE ?' : '';
    const params = q ? [q, q, q, q] : [];

    return this.db
      .prepare(`
        SELECT
          c.id,
          c.name,
          c.phone,
          c.email,
          c.instagram,
          c.skin_profile,
          c.notes,
          c.created_at,
          COUNT(a.id) AS visits_count,
          COALESCE(SUM(CASE WHEN a.status IN ('concluido', 'confirmado') THEN a.price ELSE 0 END), 0) AS total_spent,
          MAX(a.date) AS last_visit
        FROM clients c
        LEFT JOIN appointments a ON a.client_id = c.id
        ${where}
        GROUP BY c.id
        ORDER BY total_spent DESC, c.name ASC
      `)
      .all(...params) as unknown as ClientWithStats[];
  }

  getById(id: number): ClientWithStats {
    const row = this.db
      .prepare(`
        SELECT
          c.id, c.name, c.phone, c.email, c.instagram, c.skin_profile, c.notes, c.created_at,
          COUNT(a.id) AS visits_count,
          COALESCE(SUM(CASE WHEN a.status IN ('concluido', 'confirmado') THEN a.price ELSE 0 END), 0) AS total_spent,
          MAX(a.date) AS last_visit
        FROM clients c
        LEFT JOIN appointments a ON a.client_id = c.id
        WHERE c.id = ?
        GROUP BY c.id
      `)
      .get(id) as unknown as ClientWithStats | undefined;

    if (!row) {
      throw new HttpError(404, 'CLIENT_NOT_FOUND', 'Cliente não encontrada.');
    }
    return row;
  }

  create(input: CreateClientInput): ClientWithStats {
    const result = this.db
      .prepare(`
        INSERT INTO clients (name, phone, email, instagram, skin_profile, notes)
        VALUES (?, ?, ?, ?, ?, ?)
      `)
      .run(
        input.name.trim(),
        input.phone.trim(),
        input.email?.trim() || '',
        input.instagram?.trim() || '',
        input.skin_profile?.trim() || '',
        input.notes?.trim() || '',
      );

    return this.getById(Number(result.lastInsertRowid));
  }

  update(id: number, input: Partial<CreateClientInput>): ClientWithStats {
    const current = this.getById(id);

    this.db
      .prepare(`
        UPDATE clients
        SET name = ?,
            phone = ?,
            email = ?,
            instagram = ?,
            skin_profile = ?,
            notes = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `)
      .run(
        input.name?.trim() ?? current.name,
        input.phone?.trim() ?? current.phone,
        input.email !== undefined ? input.email.trim() : current.email,
        input.instagram !== undefined ? input.instagram.trim() : current.instagram,
        input.skin_profile !== undefined ? input.skin_profile.trim() : current.skin_profile,
        input.notes !== undefined ? input.notes.trim() : current.notes,
        id,
      );

    return this.getById(id);
  }

  remove(id: number): void {
    this.getById(id);
    this.db.prepare('DELETE FROM clients WHERE id = ?').run(id);
  }
}
