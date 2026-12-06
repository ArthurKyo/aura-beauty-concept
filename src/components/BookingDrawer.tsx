import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { api, ApiError, type ServiceItem } from '../lib/api';
import { AURA_WHATSAPP_URL, formatCurrency, formatDateBr, getTodayIso } from '../lib/format';
import { EDITORIAL_EASE } from './motion/MotionPrimitives';
import { GhostPillButton, LuxuryAuraButton } from './motion/MotionSitesPrimitives';

interface BookingDrawerProps {
  open: boolean;
  services: ServiceItem[];
  initialService: ServiceItem | null;
  initialNotes: string;
  onClose: () => void;
}

export function BookingDrawer({
  open,
  services,
  initialService,
  initialNotes,
  onClose,
}: BookingDrawerProps) {
  const [selectedSlug, setSelectedSlug] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [date, setDate] = useState(getTodayIso());
  const [time, setTime] = useState('14:00');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{
    clientName: string;
    serviceName: string;
    date: string;
    time: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setSelectedSlug(initialService?.slug ?? services[0]?.slug ?? '');
    setNotes(initialNotes);
    setError(null);
    setConfirmed(null);
  }, [open, initialService, initialNotes, services]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const chosenService = services.find((s) => s.slug === selectedSlug) ?? services[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!chosenService) return;
    setError(null);
    setSubmitting(true);

    try {
      await api.createPublicBooking({
        client_name: clientName,
        client_phone: clientPhone,
        service_id: chosenService.id,
        service_name: chosenService.name,
        category: chosenService.category,
        date,
        time,
        price: chosenService.price,
        duration_minutes: chosenService.duration_minutes,
        notes,
      });

      setConfirmed({
        clientName,
        serviceName: chosenService.name,
        date,
        time,
      });
      setClientName('');
      setClientPhone('');
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível enviar sua solicitação. Tente novamente.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const drawerNode = (
    <AnimatePresence>
      {open && (
        <motion.div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Solicitar reserva no ateliê"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="drawer-panel"
            initial={{ x: '100%' }}
            animate={{ x: '0%' }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
          >
            <div className="drawer-header">
              <div>
                <h2 className="drawer-title">Agendar horário</h2>
                <p className="drawer-subtitle">
                  Sua solicitação entra diretamente na agenda do estúdio em Campina Grande.
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={onClose}
                aria-label="Fechar janela"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            {confirmed ? (
              <motion.div
                className="editorial-success"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
              >
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: 'var(--sage)',
                  }}
                >
                  <Check size={18} strokeWidth={1.75} />
                  <span>Solicitação registrada</span>
                </div>
                <h3 className="editorial-success__title">Pedido de horário recebido</h3>
                <p className="editorial-success__body">
                  Recebemos o pedido de <strong>{confirmed.clientName}</strong> para{' '}
                  <strong>{confirmed.serviceName}</strong> em{' '}
                  <strong>{formatDateBr(confirmed.date)}</strong> às{' '}
                  <strong>{confirmed.time}</strong>. Nossa equipe confirmará os detalhes pelo
                  WhatsApp.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginTop: '0.5rem' }}>
                  <LuxuryAuraButton href={AURA_WHATSAPP_URL} target="_blank" rel="noreferrer">
                    Confirmar no WhatsApp
                  </LuxuryAuraButton>
                  <GhostPillButton onClick={onClose}>Voltar ao site</GhostPillButton>
                </div>
              </motion.div>
            ) : (
              <form className="editorial-form" onSubmit={handleSubmit}>
                {error && <div className="editorial-alert">{error}</div>}

                <div className="editorial-field">
                  <label htmlFor="booking-service">Serviço desejado</label>
                  <select
                    id="booking-service"
                    value={selectedSlug}
                    onChange={(e) => setSelectedSlug(e.target.value)}
                    required
                  >
                    {services.map((svc) => (
                      <option key={svc.slug} value={svc.slug}>
                        {svc.name} — {formatCurrency(svc.price)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="editorial-field">
                  <label htmlFor="booking-name">Nome completo</label>
                  <input
                    id="booking-name"
                    type="text"
                    placeholder="Como prefere ser chamada"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    required
                    minLength={2}
                  />
                </div>

                <div className="editorial-field">
                  <label htmlFor="booking-phone">WhatsApp</label>
                  <input
                    id="booking-phone"
                    type="tel"
                    placeholder="(83) 99999-0000"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    required
                    minLength={8}
                  />
                </div>

                <div className="editorial-field__row">
                  <div className="editorial-field">
                    <label htmlFor="booking-date">Data preferencial</label>
                    <input
                      id="booking-date"
                      type="date"
                      min={getTodayIso()}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="editorial-field">
                    <label htmlFor="booking-time">Horário</label>
                    <select
                      id="booking-time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                    >
                      {['08:30', '09:30', '10:30', '11:30', '14:00', '15:30', '17:00', '18:30'].map(
                        (slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                </div>

                <div className="editorial-field">
                  <label htmlFor="booking-notes">Observações e preferências de estilo</label>
                  <textarea
                    id="booking-notes"
                    rows={3}
                    placeholder="Tipo de pele, referências de penteado ou detalhes do evento"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <LuxuryAuraButton type="submit" disabled={submitting} style={{ width: '100%' }}>
                  {submitting ? 'Enviando...' : 'Solicitar horário'}
                </LuxuryAuraButton>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return typeof document !== 'undefined' ? createPortal(drawerNode, document.body) : null;
}
