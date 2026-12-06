import { useState, type FormEvent } from 'react';
import { Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import type { ClientProfile } from '../../lib/api';
import { formatCurrency, formatDateBr, formatWhatsAppUrl } from '../../lib/format';

interface ClientsTabProps {
  clients: ClientProfile[];
  onCreate: (payload: Record<string, unknown>) => Promise<void>;
  onUpdate: (id: number, payload: Record<string, unknown>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export function ClientsTab({ clients, onCreate, onUpdate, onDelete }: ClientsTabProps) {
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<ClientProfile | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [instagram, setInstagram] = useState('');
  const [skinProfile, setSkinProfile] = useState('');
  const [notes, setNotes] = useState('');

  const filtered = clients.filter((c) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return `${c.name} ${c.phone} ${c.instagram} ${c.skin_profile} ${c.notes}`
      .toLowerCase()
      .includes(q);
  });

  const openNew = () => {
    setEditing(null);
    setName('');
    setPhone('');
    setEmail('');
    setInstagram('');
    setSkinProfile('');
    setNotes('');
    setDrawerOpen(true);
  };

  const openEdit = (c: ClientProfile) => {
    setEditing(c);
    setName(c.name);
    setPhone(c.phone);
    setEmail(c.email);
    setInstagram(c.instagram);
    setSkinProfile(c.skin_profile);
    setNotes(c.notes);
    setDrawerOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name,
        phone,
        email,
        instagram,
        skin_profile: skinProfile,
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
      <div className="crm-toolbar">
        <div className="crm-search-wrap">
          <Search size={16} strokeWidth={1.5} />
          <input
            type="search"
            className="crm-search-input"
            placeholder="Buscar cliente, WhatsApp ou pele..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button type="button" className="crm-btn crm-btn--primary" onClick={openNew}>
          <Plus size={16} strokeWidth={1.75} />
          <span>Cadastrar cliente</span>
        </button>
      </div>

      <section className="crm-panel">
        {filtered.length === 0 ? (
          <div className="crm-empty">Nenhuma cliente localizada para esta busca.</div>
        ) : (
          <div className="crm-table-wrap">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Perfil de pele e notas</th>
                  <th>Atendimentos</th>
                  <th>Investimento total</th>
                  <th>Última visita</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="crm-table__primary">{c.name}</div>
                      <div className="crm-table__secondary">
                        <a
                          href={formatWhatsAppUrl(c.phone)}
                          target="_blank"
                          rel="noreferrer"
                          style={{ textDecoration: 'underline', textUnderlineOffset: '3px' }}
                        >
                          {c.phone}
                        </a>
                        {c.instagram ? ` — ${c.instagram}` : ''}
                      </div>
                    </td>
                    <td>
                      <div className="crm-table__primary">
                        {c.skin_profile || 'Perfil de pele a registrar'}
                      </div>
                      {c.notes && <div className="crm-table__secondary">{c.notes}</div>}
                    </td>
                    <td className="tabular">{c.visits_count}</td>
                    <td className="tabular" style={{ color: 'var(--cashmere-bright)' }}>
                      {formatCurrency(c.total_spent)}
                    </td>
                    <td className="tabular">{formatDateBr(c.last_visit)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          type="button"
                          className="crm-btn crm-btn--sm"
                          onClick={() => openEdit(c)}
                          aria-label={`Editar ficha de ${c.name}`}
                        >
                          <Edit3 size={14} strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          className="crm-btn crm-btn--sm crm-btn--danger"
                          onClick={() => onDelete(c.id)}
                          aria-label={`Excluir ficha de ${c.name}`}
                        >
                          <Trash2 size={14} strokeWidth={1.5} />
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
                  {editing ? 'Editar dossiê da cliente' : 'Nova cliente VIP'}
                </h2>
                <p className="drawer-subtitle">Histórico de pele, preferências e contato</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setDrawerOpen(false)}>
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            <form className="editorial-form" onSubmit={handleSubmit}>
              <div className="editorial-field">
                <label htmlFor="cli-name">Nome completo</label>
                <input
                  id="cli-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="editorial-field__row">
                <div className="editorial-field">
                  <label htmlFor="cli-phone">WhatsApp</label>
                  <input
                    id="cli-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(83) 99999-0000"
                    required
                  />
                </div>
                <div className="editorial-field">
                  <label htmlFor="cli-ig">Instagram</label>
                  <input
                    id="cli-ig"
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    placeholder="@usuario"
                  />
                </div>
              </div>

              <div className="editorial-field">
                <label htmlFor="cli-email">E-mail</label>
                <input
                  id="cli-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="editorial-field">
                <label htmlFor="cli-skin">Perfil de pele e subtom</label>
                <input
                  id="cli-skin"
                  value={skinProfile}
                  onChange={(e) => setSkinProfile(e.target.value)}
                  placeholder="Ex.: Pele mista, subtom neutro dourado"
                />
              </div>

              <div className="editorial-field">
                <label htmlFor="cli-notes">Preferências e alergias</label>
                <textarea
                  id="cli-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <button type="submit" className="crm-btn crm-btn--primary" disabled={saving}>
                {saving ? 'Salvando...' : editing ? 'Atualizar dossiê' : 'Salvar cliente'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
