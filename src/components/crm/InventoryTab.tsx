import { useState, type FormEvent } from 'react';
import { Edit3, Minus, Plus, Search, Trash2, X } from 'lucide-react';
import type { InventoryItem, InventorySummary } from '../../lib/api';
import { formatCurrency, formatDateBr } from '../../lib/format';

interface InventoryTabProps {
  items: InventoryItem[];
  summary: InventorySummary;
  onCreate: (payload: Record<string, unknown>) => Promise<void>;
  onUpdate: (id: number, payload: Record<string, unknown>) => Promise<void>;
  onAdjust: (id: number, delta: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

const INVENTORY_CATEGORIES = [
  'Pele',
  'Skincare',
  'Cílios',
  'Sobrancelhas',
  'Cabelos',
  'Lábios',
  'Descartáveis',
];

function formatUnit(quantity: number, unit: string): string {
  if (quantity !== 1) return unit;
  const singularMap: Record<string, string> = {
    frascos: 'frasco',
    caixas: 'caixa',
    potes: 'pote',
    bisnagas: 'bisnaga',
    kits: 'kit',
    pacotes: 'pacote',
  };
  return singularMap[unit.toLowerCase()] ?? unit;
}

export function InventoryTab({
  items,
  summary,
  onCreate,
  onUpdate,
  onAdjust,
  onDelete,
}: InventoryTabProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('todas');
  const [lowOnly, setLowOnly] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('Pele');
  const [sku, setSku] = useState('');
  const [quantity, setQuantity] = useState('4');
  const [minQuantity, setMinQuantity] = useState('2');
  const [unit, setUnit] = useState('un');
  const [unitCost, setUnitCost] = useState('250');
  const [expiryDate, setExpiryDate] = useState('');
  const [notes, setNotes] = useState('');

  const filtered = items.filter((item) => {
    if (categoryFilter !== 'todas' && item.category !== categoryFilter) return false;
    if (lowOnly && item.quantity > item.min_quantity) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${item.name} ${item.brand} ${item.sku} ${item.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const openNew = () => {
    setEditing(null);
    setName('');
    setBrand('');
    setCategory('Pele');
    setSku('');
    setQuantity('4');
    setMinQuantity('2');
    setUnit('un');
    setUnitCost('220');
    setExpiryDate('');
    setNotes('');
    setDrawerOpen(true);
  };

  const openEdit = (item: InventoryItem) => {
    setEditing(item);
    setName(item.name);
    setBrand(item.brand);
    setCategory(item.category);
    setSku(item.sku);
    setQuantity(String(item.quantity));
    setMinQuantity(String(item.min_quantity));
    setUnit(item.unit);
    setUnitCost(String(item.unit_cost));
    setExpiryDate(item.expiry_date);
    setNotes(item.notes);
    setDrawerOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name,
        brand,
        category,
        sku,
        quantity: Number(quantity) || 0,
        min_quantity: Number(minQuantity) || 0,
        unit,
        unit_cost: Number(unitCost) || 0,
        expiry_date: expiryDate,
        notes,
      };
      if (editing) await onUpdate(editing.id, payload);
      else await onCreate(payload);
      setDrawerOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <section className="kpi-strip">
        <div className="kpi-cell">
          <span className="kpi-cell__label">Produtos cadastrados</span>
          <span className="kpi-cell__value tabular">{summary.totalSkus} itens</span>
          <span className="kpi-cell__sub">Produtos em uso no estúdio</span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-cell__label">Unidades disponíveis</span>
          <span className="kpi-cell__value tabular">{summary.totalUnits}</span>
          <span className="kpi-cell__sub">Soma total em estoque ativo</span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-cell__label">Alertas de reposição</span>
          <span className="kpi-cell__value tabular">{summary.lowStockCount}</span>
          <span className="kpi-cell__sub">Abaixo ou no limite mínimo</span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-cell__label">Valor em estoque</span>
          <span className="kpi-cell__value tabular">{formatCurrency(summary.totalValuation)}</span>
          <span className="kpi-cell__sub">Custo total imobilizado</span>
        </div>
      </section>

      <div className="crm-toolbar">
        <div className="crm-search-wrap">
          <Search size={16} strokeWidth={1.5} />
          <input
            type="search"
            className="crm-search-input"
            placeholder="Buscar produto, marca ou código SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="crm-filter-tabs">
          <select
            aria-label="Filtrar por categoria"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{
              padding: '0.5rem 0.9rem',
              border: '1px solid var(--hairline)',
              background: 'var(--obsidian)',
              color: 'var(--ivory)',
              fontSize: '0.82rem',
            }}
          >
            <option value="todas">Todas as categorias</option>
            {INVENTORY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <button
            type="button"
            className={`crm-filter-tab ${lowOnly ? 'crm-filter-tab--active' : ''}`}
            onClick={() => setLowOnly((prev) => !prev)}
          >
            Somente estoque baixo ({summary.lowStockCount})
          </button>
        </div>

        <button type="button" className="crm-btn crm-btn--primary" onClick={openNew}>
          <Plus size={16} strokeWidth={1.75} />
          <span>Cadastrar produto</span>
        </button>
      </div>

      <section className="crm-panel">
        {filtered.length === 0 ? (
          <div className="crm-empty">Nenhum produto encontrado com os filtros selecionados.</div>
        ) : (
          <div className="crm-table-wrap">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Produto e marca</th>
                  <th>Categoria</th>
                  <th>Quantidade</th>
                  <th>Status</th>
                  <th>Custo unitário</th>
                  <th>Validade</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const isCritical = item.quantity <= 1;
                  const isLow = item.quantity <= item.min_quantity;
                  const statusClass = isCritical ? 'critico' : isLow ? 'alerta' : 'ok';
                  const statusLabel = isCritical ? 'Crítico' : isLow ? 'Repor' : 'Regular';

                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="crm-table__primary">{item.name}</div>
                        <div className="crm-table__secondary">
                          {item.brand}
                          {item.sku ? ` — ${item.sku}` : ''}
                        </div>
                      </td>
                      <td>{item.category}</td>
                      <td>
                        <div className="stock-stepper">
                          <button
                            type="button"
                            onClick={() => onAdjust(item.id, -1)}
                            disabled={item.quantity <= 0}
                            aria-label={`Dar baixa de 1 unidade em ${item.name}`}
                          >
                            <Minus size={13} strokeWidth={1.75} />
                          </button>
                          <span className="tabular">
                            {item.quantity} {formatUnit(item.quantity, item.unit)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAdjust(item.id, 1)}
                            aria-label={`Adicionar 1 unidade em ${item.name}`}
                          >
                            <Plus size={13} strokeWidth={1.75} />
                          </button>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge status-badge--${statusClass}`}>
                          {statusLabel}
                        </span>
                      </td>
                      <td className="tabular">{formatCurrency(item.unit_cost)}</td>
                      <td className="tabular">{formatDateBr(item.expiry_date)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button
                            type="button"
                            className="crm-btn crm-btn--sm"
                            onClick={() => openEdit(item)}
                            aria-label={`Editar ${item.name}`}
                          >
                            <Edit3 size={14} strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            className="crm-btn crm-btn--sm crm-btn--danger"
                            onClick={() => onDelete(item.id)}
                            aria-label={`Remover ${item.name}`}
                          >
                            <Trash2 size={14} strokeWidth={1.5} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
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
                <h2 className="drawer-title">
                  {editing ? 'Editar produto' : 'Cadastrar produto no estoque'}
                </h2>
                <p className="drawer-subtitle">Controle de bancada, validade e reposição</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setDrawerOpen(false)}>
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            <form className="editorial-form" onSubmit={handleSubmit}>
              <div className="editorial-field">
                <label htmlFor="inv-name">Nome do produto</label>
                <input
                  id="inv-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex.: Base Backstage Face & Body"
                  required
                />
              </div>

              <div className="editorial-field__row">
                <div className="editorial-field">
                  <label htmlFor="inv-brand">Marca</label>
                  <input
                    id="inv-brand"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Dior, MAC, NARS..."
                    required
                  />
                </div>
                <div className="editorial-field">
                  <label htmlFor="inv-cat">Categoria</label>
                  <select
                    id="inv-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {INVENTORY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="editorial-field__row">
                <div className="editorial-field">
                  <label htmlFor="inv-qty">Quantidade atual</label>
                  <input
                    id="inv-qty"
                    type="number"
                    min="0"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                </div>
                <div className="editorial-field">
                  <label htmlFor="inv-min">Estoque mínimo (alerta)</label>
                  <input
                    id="inv-min"
                    type="number"
                    min="0"
                    value={minQuantity}
                    onChange={(e) => setMinQuantity(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="editorial-field__row">
                <div className="editorial-field">
                  <label htmlFor="inv-cost">Custo unitário (R$)</label>
                  <input
                    id="inv-cost"
                    type="number"
                    min="0"
                    step="0.01"
                    value={unitCost}
                    onChange={(e) => setUnitCost(e.target.value)}
                    required
                  />
                </div>
                <div className="editorial-field">
                  <label htmlFor="inv-unit">Unidade</label>
                  <input
                    id="inv-unit"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="frascos, caixas, un"
                    required
                  />
                </div>
              </div>

              <div className="editorial-field__row">
                <div className="editorial-field">
                  <label htmlFor="inv-sku">Código SKU</label>
                  <input
                    id="inv-sku"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="Opcional"
                  />
                </div>
                <div className="editorial-field">
                  <label htmlFor="inv-exp">Validade</label>
                  <input
                    id="inv-exp"
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="editorial-field">
                <label htmlFor="inv-notes">Observações de lote ou fornecedor</label>
                <textarea
                  id="inv-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <button type="submit" className="crm-btn crm-btn--primary" disabled={saving}>
                {saving ? 'Salvando...' : editing ? 'Salvar produto' : 'Adicionar ao estoque'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
