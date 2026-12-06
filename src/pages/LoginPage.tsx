import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../lib/api';
import { assetUrl } from '../lib/assets';
import { AuraWordmark } from '../components/AuraWordmark';
import { EDITORIAL_EASE } from '../components/motion/MotionPrimitives';

export function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loading && user) {
    return <Navigate to="/crm" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/crm', { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível validar suas credenciais. Tente novamente.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fillOwnerDemo = () => {
    setEmail('samya@aurabeautyconcept.com.br');
    setPassword('Aura@2026');
    setError(null);
  };

  return (
    <main className="login-page">
      <section className="login-visual" aria-hidden="true">
        <motion.img
          src={assetUrl('/images/curated/lethycia-tiara-bw.jpg')}
          alt=""
          className="login-visual__img"
          initial={{ scale: 1.08, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.62 }}
          transition={{ duration: 1.15, ease: EDITORIAL_EASE }}
        />
        <div className="login-visual__scrim" />

        <motion.div
          className="login-visual__top"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
        >
          <AuraWordmark compact />
        </motion.div>

        <motion.div
          className="login-visual__bottom"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.16, ease: EDITORIAL_EASE }}
        >
          <p className="login-visual__quote">
            Agenda, faturamento, contratos de noiva e estoque em um só lugar.
          </p>
          <div className="login-visual__meta">
            Aura Beauty Concept · Campina Grande, Paraíba
          </div>
        </motion.div>
      </section>

      <section className="login-panel">
        <motion.div
          className="login-box"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.08, ease: EDITORIAL_EASE }}
        >
          <Link to="/" className="login-back">
            <ArrowLeft size={16} strokeWidth={1.5} />
            <span>Voltar ao site</span>
          </Link>

          <div>
            <h1 className="login-title">Área da equipe</h1>
            <p className="login-subtitle">
              Acesso interno à agenda e ao financeiro do Aura Beauty Concept.
            </p>
          </div>

          <form className="editorial-form" onSubmit={handleSubmit}>
            {error && <div className="editorial-alert">{error}</div>}

            <div className="login-field">
              <label htmlFor="login-email">E-mail de acesso</label>
              <input
                id="login-email"
                type="email"
                className="login-input"
                placeholder="samya@aurabeautyconcept.com.br"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="login-field">
              <label htmlFor="login-password">Senha</label>
              <div className="login-input-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="login-input"
                  placeholder="Digite sua senha"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="login-eye"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? (
                    <EyeOff size={18} strokeWidth={1.5} />
                  ) : (
                    <Eye size={18} strokeWidth={1.5} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn-maison-primary btn-maison-primary--dark"
              style={{ width: '100%' }}
              disabled={submitting}
            >
              {submitting ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <details className="login-demo-details">
            <summary>Acesso de demonstração</summary>
            <div className="login-demo-card">
              <div className="login-demo-card__row">
                <span>E-mail</span>
                <span>samya@aurabeautyconcept.com.br</span>
              </div>
              <div className="login-demo-card__row">
                <span>Senha</span>
                <span>Aura@2026</span>
              </div>
              <button type="button" className="login-demo-fill" onClick={fillOwnerDemo}>
                Preencher credenciais
              </button>
            </div>
          </details>
        </motion.div>
      </section>
    </main>
  );
}
