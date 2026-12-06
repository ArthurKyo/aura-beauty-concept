import type { DatabaseSync } from 'node:sqlite';
import { HttpError } from '../utils/httpError.js';

export interface InventoryRecord {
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

export interface CreateInventoryInput {
  name: string;
  brand: string;
  category: string;
  sku?: string;
  quantity: number;
  min_quantity: number;
  unit?: string;
  unit_cost: number;
  expiry_date?: string;
  notes?: string;
}

export interface UpdateInventoryInput {
  name?: string;
  brand?: string;
  category?: string;
  sku?: string;
  quantity?: number;
  min_quantity?: number;
  unit?: string;
  unit_cost?: number;
  expiry_date?: string;
  notes?: string;
}

export class InventoryService {
  constructor(private readonly db: DatabaseSync) {}

  list(filters?: { category?: string; lowStockOnly?: boolean; search?: string }): {
    items: InventoryRecord[];
    summary: {
      totalSkus: number;
      totalUnits: number;
      lowStockCount: number;
      totalValuation: number;
    };
  } {
    const allItems = this.db
      .prepare('SELECT * FROM inventory_items ORDER BY (quantity <= min_quantity) DESC, category ASC, name ASC')
      .all() as unknown as InventoryRecord[];

    let totalUnits = 0;
    let lowStockCount = 0;
    let totalValuation = 0;
    for (const item of allItems) {
      totalUnits += item.quantity;
      totalValuation += item.quantity * item.unit_cost;
      if (item.quantity <= item.min_quantity) lowStockCount += 1;
    }

    const search = filters?.search?.trim().toLowerCase() ?? '';
    const filtered = allItems.filter((item) => {
      if (filters?.category && filters.category !== 'todas' && item.category !== filters.category) {
        return false;
      }
      if (filters?.lowStockOnly && item.quantity > item.min_quantity) {
        return false;
      }
      if (search) {
        const hay = `${item.name} ${item.brand} ${item.sku} ${item.category}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    return {
      items: filtered,
      summary: {
        totalSkus: allItems.length,
        totalUnits,
        lowStockCount,
        totalValuation,
      },
    };
  }

  getById(id: number): InventoryRecord {
    const row = this.db
      .prepare('SELECT * FROM inventory_items WHERE id = ?')
      .get(id) as unknown as InventoryRecord | undefined;
    if (!row) {
      throw new HttpError(404, 'INVENTORY_ITEM_NOT_FOUND', 'Produto não encontrado no estoque.');
    }
    return row;
  }

  create(input: CreateInventoryInput): InventoryRecord {
    const result = this.db
      .prepare(`
        INSERT INTO inventory_items
          (name, brand, category, sku, quantity, min_quantity, unit, unit_cost, expiry_date, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        input.name.trim(),
        input.brand.trim(),
        input.category.trim(),
        input.sku?.trim() || '',
        input.quantity,
        input.min_quantity,
        input.unit?.trim() || 'un',
        input.unit_cost,
        input.expiry_date?.trim() || '',
        input.notes?.trim() || '',
      );

    return this.getById(Number(result.lastInsertRowid));
  }

  update(id: number, input: UpdateInventoryInput): InventoryRecord {
    const current = this.getById(id);

    this.db
      .prepare(`
        UPDATE inventory_items
        SET name = ?,
            brand = ?,
            category = ?,
            sku = ?,
            quantity = ?,
            min_quantity = ?,
            unit = ?,
            unit_cost = ?,
            expiry_date = ?,
            notes = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `)
      .run(
        input.name?.trim() ?? current.name,
        input.brand?.trim() ?? current.brand,
        input.category?.trim() ?? current.category,
        input.sku !== undefined ? input.sku.trim() : current.sku,
        input.quantity ?? current.quantity,
        input.min_quantity ?? current.min_quantity,
        input.unit?.trim() ?? current.unit,
        input.unit_cost ?? current.unit_cost,
        input.expiry_date !== undefined ? input.expiry_date.trim() : current.expiry_date,
        input.notes !== undefined ? input.notes.trim() : current.notes,
        id,
      );

    return this.getById(id);
  }

  adjustStock(id: number, delta: number): InventoryRecord {
    const current = this.getById(id);
    const nextQty = current.quantity + delta;
    if (nextQty < 0) {
      throw new HttpError(
        422,
        'INSUFFICIENT_STOCK',
        `Quantidade insuficiente em estoque. Atual: ${current.quantity} ${current.unit}.`,
      );
    }

    this.db
      .prepare(
        'UPDATE inventory_items SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      )
      .run(nextQty, id);

    return this.getById(id);
  }

  remove(id: number): void {
    this.getById(id);
    this.db.prepare('DELETE FROM inventory_items WHERE id = ?').run(id);
  }
}
