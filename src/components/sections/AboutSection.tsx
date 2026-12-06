import { AnimatedText, FadeIn, LuxuryAuraButton } from '../motion/MotionSitesPrimitives';
import { assetUrl } from '../../lib/assets';
import { AURA_INSTAGRAM_URL, AURA_WHATSAPP_URL } from '../../lib/format';

interface AboutSectionProps {
  onOpenBooking: () => void;
}

/**
 * Authentic 2-Column Editorial Spread for Samya Wanderley & the Studio.
 * Replaces the old 3D-template 4-corner layout with real photography and quiet confidence.
 */
export function AboutSection({ onOpenBooking }: AboutSectionProps) {
  return (
    <section id="atelie" className="about-editorial">
      <div className="editorial-inner about-editorial__grid">
        {/* Left: Real Editorial Diptych (Exclusive to About — never repeated in Hero/Noivas) */}
        <FadeIn delay={0} y={20} className="about-editorial__media">
          <figure className="about-editorial__main-photo">
            <img
              src={assetUrl('/images/curated/samya-at-work-bw.jpg')}
              alt="Samya Wanderley finalizando maquiagem de noiva no estúdio"
              loading="lazy"
            />
            <figcaption>Samya Wanderley durante o preparo de noiva no estúdio</figcaption>
          </figure>

          <figure className="about-editorial__side-photo">
            <img
              src={assetUrl('/images/curated/samya-ceo.jpg')}
              alt="Samya Wanderley, fundadora do Aura Beauty Concept"
              loading="lazy"
            />
          </figure>
        </FadeIn>

        {/* Right: Genuine Human Story + Real Studio Info */}
        <div className="about-editorial__copy">
          <FadeIn delay={0.05} y={18}>
            <p className="editorial-kicker">Sobre o estúdio</p>
            <h2 className="about-editorial__title">
              Assinado por Samya Wanderley
            </h2>
          </FadeIn>

          <AnimatedText
            text="No Aura Beauty Concept, cada produção começa escutando quem você é. Sem fórmulas prontas nem maquiagem pesada: trabalhamos com preparação de pele leve, penteados que sustentam a noite inteira e um ambiente calmo em Campina Grande para você aproveitar o seu momento sem pressa."
            className="about-editorial__lead"
          />

          <FadeIn delay={0.12} y={16} className="about-editorial__facts">
            <div className="about-fact">
              <span className="about-fact__label">Cidade</span>
              <strong className="about-fact__value">Campina Grande, Paraíba</strong>
            </div>
            <div className="about-fact">
              <span className="about-fact__label">Funcionamento</span>
              <strong className="about-fact__value">Terça a sábado, 08h30 às 19h</strong>
            </div>
            <div className="about-fact">
              <span className="about-fact__label">Noivas</span>
              <strong className="about-fact__value">Sala reservada e contrato formal</strong>
            </div>
            <div className="about-fact">
              <span className="about-fact__label">Instagram</span>
              <strong className="about-fact__value">
                <a href={AURA_INSTAGRAM_URL} target="_blank" rel="noreferrer">
                  @aurabeautyconcept_
                </a>
              </strong>
            </div>
          </FadeIn>

          <FadeIn delay={0.16} y={14} className="about-editorial__actions">
            <LuxuryAuraButton onClick={onOpenBooking}>Agendar horário</LuxuryAuraButton>
            <a
              href={AURA_WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="about-editorial__text-link"
            >
              Falar no WhatsApp
            </a>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
