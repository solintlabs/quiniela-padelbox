import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { CookiePrefsLink } from '@/components/CookiePrefsLink';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import './landing.css';
import { PLANS } from '@/lib/saas/plans';
import { ThemeToggle } from '@/components/ThemeToggle';
import { BrandMark } from '@/components/BrandMark';
import { LandingFX } from './LandingFX';
import { SportGlyph, type Glyph } from './SportGlyph';
import { Assistant } from './Assistant';
import { LeadForm } from './LeadForm';

export const metadata: Metadata = {
  title: 'App de quinielas y pronósticos deportivos: fútbol, NFL, NBA y más — gratis',
  description:
    'Crea la quiniela de tu grupo de fútbol, NFL, NBA, MLB, NHL o NCAA: marcador exacto, pick\'em con confianza o survivor. Resultados y tabla automáticos, web + iOS + Android. Gratis para empezar.',
  keywords: [
    'quiniela', 'prode', 'penca', 'polla de fútbol', 'porra de fútbol', 'boliche',
    'quiniela de fútbol', 'crear quiniela', 'quiniela entre amigos', 'quiniela del club',
    'app de quinielas', 'pronósticos de fútbol', 'quiniela mundial', 'quiniela online',
    'quiniela nfl', 'pick em nfl', 'survivor pool', 'quiniela nba', 'pronósticos deportivos', 'quiniela mlb',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    siteName: 'QuinielaBOX',
    title: 'Quinielas de fútbol, NFL, NBA y más · QuinielaBOX',
    description:
      'Quiniela, pick\'em o survivor para tu grupo, del deporte que quieras. iOS + Android, tabla en vivo. Gratis para empezar.',
    url: '/',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'QuinielaBOX' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Quinielas de fútbol, NFL, NBA y más · QuinielaBOX',
    description: 'Quinielas de fútbol, NFL, NBA, MLB y NHL para tu grupo. iOS + Android, gratis.',
  },
};

const jsonLdProduct = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'QuinielaBOX',
  applicationCategory: 'SportsApplication',
  operatingSystem: 'Web, iOS, Android',
  description:
    'App para crear quinielas y pronósticos deportivos con tu grupo (fútbol, NFL, NBA, MLB, NHL, NCAA): marcador exacto, pick\'em y survivor, tabla en vivo, iOS + Android.',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock',
    url: 'https://www.quinielabox.com/',
  },
  provider: { '@type': 'Organization', name: 'Solint', url: 'https://solint.cloud' },
};


/** Cinta de ligas del hero. */
const TICKER: Array<[Glyph, string]> = [
  ['soccer', 'Mundial'], ['football', 'NFL'], ['basketball', 'NBA'], ['soccer', 'Champions'],
  ['baseball', 'MLB'], ['soccer', 'Liga MX'], ['hockey', 'NHL'], ['soccer', 'Premier'],
  ['football', 'NCAA Football'], ['soccer', 'LaLiga'], ['basketball', 'WNBA'], ['soccer', 'MLS'],
  ['soccer', 'Libertadores'], ['basketball', 'NCAA Basketball'], ['soccer', 'Serie A'],
];

/** Tarjetas de deportes: deben coincidir con lib/saas/sports.ts. */
const SPORT_CARDS: Array<{ glyph: Glyph; name: string; leagues: string; mode: string }> = [
  { glyph: 'soccer', name: 'Fútbol', leagues: 'Mundial, Champions, Premier, LaLiga, Liga MX, MLS, Libertadores y más de 200 ligas', mode: 'Marcador exacto o 1X2' },
  { glyph: 'football', name: 'Fútbol americano', leagues: 'NFL y NCAA Football, con semanas y playoffs', mode: "Pick'em o survivor" },
  { glyph: 'basketball', name: 'Baloncesto', leagues: 'NBA, WNBA y NCAA Basketball', mode: "Pick'em con confianza" },
  { glyph: 'baseball', name: 'Béisbol', leagues: 'MLB, temporada y postemporada', mode: "Pick'em" },
  { glyph: 'hockey', name: 'Hockey', leagues: 'NHL, temporada y playoffs', mode: "Pick'em" },
];

/**
 * Marca de la landing. Delega en BrandMark (fuente única) para que el logo sea
 * el mismo en la web, el favicon y la app; antes era una pala de pádel que en
 * pequeño se leía como un asterisco.
 */
function Mark() {
  return <BrandMark className="w-full h-full" ball="var(--lime)" seam="var(--paper)" />;
}

/** Balón pequeño (una tinta) para los eyebrow. */
function Ball() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6.6" stroke="currentColor" strokeWidth="1.1" />
      <polygon points="8,5.98 9.92,7.38 9.19,9.63 6.81,9.63 6.08,7.38" fill="none" stroke="currentColor" strokeWidth="0.85" strokeLinecap="round" />
      <g stroke="currentColor" strokeWidth="0.85" strokeLinecap="round">
        <line x1="8" y1="5.98" x2="8" y2="3.95" />
        <line x1="9.92" y1="7.38" x2="11.85" y2="6.75" />
        <line x1="9.19" y1="9.63" x2="10.38" y2="11.28" />
        <line x1="6.81" y1="9.63" x2="5.62" y2="11.28" />
        <line x1="6.08" y1="7.38" x2="4.15" y2="6.75" />
      </g>
    </svg>
  );
}

const AppleIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.4 1.6c.1 1-.3 2-1 2.7-.7.8-1.8 1.4-2.8 1.3-.1-1 .4-2 1-2.7.7-.8 1.9-1.4 2.8-1.3zM19.6 17c-.5 1.2-.8 1.7-1.4 2.7-.9 1.4-2.2 3.1-3.7 3.1-1.4 0-1.7-.9-3.6-.9-1.8 0-2.2.9-3.5.9-1.6 0-2.7-1.6-3.6-2.9C1.2 17.3.9 13.1 2.5 10.8c1-1.5 2.7-2.4 4.3-2.4 1.6 0 2.6.9 3.9.9 1.3 0 2-.9 3.9-.9 1.4 0 2.9.8 3.9 2.1-3.4 1.9-2.9 6.8 1.2 6.4z" /></svg>
);
const AndroidIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.6 2.3c-.3.3-.5.7-.5 1.3v16.8c0 .6.2 1 .5 1.3l.1.1L13 12.6v-.2L3.7 2.2l-.1.1zM16.3 15.9l-3.1-3.1v-.2l3.1-3.1.1.1 3.7 2.1c1 .6 1 1.6 0 2.2l-3.7 2zM15.9 16.3l-3.2-3.2-9.1 9.1c.4.4 1 .4 1.6.1l10.7-6M15.9 7.7L5.2 1.6c-.6-.3-1.2-.3-1.6.1l9.1 9.1 3.2-3.1z" /></svg>
);

// App Store ya publicada. Google Play pendiente → "Próximamente". Ambas se
// pueden sobreescribir por env (útil para tenants con su propia app), igual
// que en components/AppStoreBadges.tsx.
const APP_STORE_URL = process.env.NEXT_PUBLIC_APP_STORE_URL || 'https://apps.apple.com/app/id6770234104';
const PLAY_STORE_URL = process.env.NEXT_PUBLIC_PLAY_STORE_URL || null;

function Stores() {
  return (
    <div className="stores">
      <a className="store" href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" aria-label="Descargar en el App Store">
        {AppleIcon}
        <span><small>Descárgala en</small><b>App Store</b></span>
      </a>
      {PLAY_STORE_URL ? (
        <a className="store" href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" aria-label="Descargar en Google Play">
          {AndroidIcon}
          <span><small>Disponible en</small><b>Google Play</b></span>
        </a>
      ) : (
        <span className="store store--soon" aria-disabled="true" title="Próximamente en Google Play">
          {AndroidIcon}
          <span><small>Próximamente</small><b>Google Play</b></span>
        </span>
      )}
    </div>
  );
}

/** Lista de features de un plan, derivada de sus límites reales. */
function planFeatures(limits: (typeof PLANS)['FREE']['limits']): string[] {
  const players = limits.maxPlayers === Number.POSITIVE_INFINITY
    ? 'Jugadores ilimitados'
    : `Hasta ${limits.maxPlayers} jugadores`;
  const comps = limits.maxCompetitions === Number.POSITIVE_INFINITY
    ? 'Competencias ilimitadas'
    : `${limits.maxCompetitions} competencia${limits.maxCompetitions === 1 ? '' : 's'} a la vez`;
  const catalog = limits.espnCatalog ? 'Todos los deportes y ligas' : 'Partidos a mano o por CSV';
  const ads = limits.showsAds ? 'Con anuncios' : 'Sin anuncios';
  const brand = limits.removeBranding ? 'Sin marca ajena (white-label)' : 'Con marca QuinielaBOX';
  return [players, comps, catalog, ads, brand];
}

function Plans() {
  // Pro Temporada y Pro Mensual son DOS tarjetas: el pago único convierte
  // mejor en torneos y el mensual queda como alternativa clara, sin letra
  // pequeña. CUSTOM baja a una línea de contacto para no robar foco.
  const season = PLANS.PRO.season!;
  const cards = [
    {
      key: 'free',
      name: PLANS.FREE.name,
      tag: null as string | null,
      big: 'Gratis',
      sub: 'para siempre',
      desc: PLANS.FREE.tagline,
      feats: planFeatures(PLANS.FREE.limits),
      cta: 'Empezar gratis',
      href: '/saas/nueva',
      on: false,
    },
    {
      key: 'pro-temporada',
      name: 'Pro Temporada',
      tag: 'Recomendado',
      big: `$${season.priceUsd}`,
      sub: 'pago único · todo el torneo',
      desc: 'Un pago y listo: cubre toda la temporada de tu liga o torneo.',
      feats: planFeatures(PLANS.PRO.limits),
      cta: 'Elegir Temporada',
      href: '/saas/nueva',
      on: true,
    },
    {
      key: 'pro-mensual',
      name: 'Pro Mensual',
      tag: null,
      big: `$${PLANS.PRO.priceUsd}`,
      sub: 'al mes · cancela cuando quieras',
      desc: 'Para quinielas que no paran en todo el año.',
      feats: planFeatures(PLANS.PRO.limits),
      cta: 'Elegir Mensual',
      href: '/saas/nueva',
      on: false,
    },
  ];
  return (
    <>
      <div className="plans rise">
        {cards.map((c) => (
          <article key={c.key} className={`plan${c.on ? ' plan--on' : ''}`}>
            {c.tag && <span className="plan__tag">{c.tag}</span>}
            <h3>{c.name}</h3>
            <div className="plan__price">
              <span className="plan__n">{c.big}</span>
              <span className="small">{c.sub}</span>
            </div>
            <p className="plan__desc">{c.desc}</p>
            <ul className="plan__feats">
              {c.feats.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <Link className={`btn ${c.on ? 'btn--solid' : ''}`} href={c.href}>
              {c.cta}
            </Link>
          </article>
        ))}
      </div>
      <p className="small rise" style={{ marginTop: '1rem', textAlign: 'center' }}>
        ¿Club grande o marca propia? El plan <strong>A medida</strong> incluye white-label y
        soporte directo — <a href="#contacto">hablemos</a>.
      </p>
    </>
  );
}

function Phone({ src, alt, priority = false }: { src: string; alt: string; priority?: boolean }) {
  return (
    <div className="tilt" data-tilt>
      <div className="phone">
        <Image src={src} alt={alt} width={460} height={997} priority={priority} />
        <span className="phone__glare" aria-hidden="true" />
      </div>
    </div>
  );
}

/**
 * Video en bucle hecho con Remotion (fuente en /video). Sin sonido, sin
 * controles y con póster; LandingFX lo reproduce solo cuando está a la vista.
 */
function MotionClip({ name, label, className }: { name: string; label: string; className?: string }) {
  return (
    <video
      className={className}
      data-autoplay
      muted
      loop
      playsInline
      preload="none"
      poster={`/video/${name}.jpg`}
      aria-label={label}
    >
      <source src={`/video/${name}.mp4`} type="video/mp4" />
    </video>
  );
}

export const dynamic = 'force-dynamic';

export default async function LandingPage() {
  // Los usuarios que ya tienen sesión van directo a su quiniela; la home
  // pública es solo para visitantes.
  const session = await auth();
  if (session?.user) redirect('/mis-quinielas');

  return (
    <main className="lz">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdProduct) }} />
      {/* El verificador de AdSense busca su script en la PORTADA del dominio. */}
      <noscript>
        <style>{`.lz .rise{opacity:1;transform:none}`}</style>
      </noscript>

      <header className="lz-top" id="top">
        <div className="wrap lz-top__in">
          <a className="brand" href="#top" aria-label="QuinielaBOX, inicio" style={{ display: 'flex', alignItems: 'center', gap: '.6rem', textDecoration: 'none' }}>
            <span style={{ width: 30, height: 30, color: 'var(--ink)', flex: 'none' }}><Mark /></span>
            <span style={{ fontFamily: 'var(--display)', fontSize: '1.1rem', letterSpacing: '-0.035em' }}>
              QUINIELA<i style={{ fontStyle: 'normal', color: 'var(--lime)' }}>BOX</i>
            </span>
          </a>
          <nav>
            <a href="#deportes">Deportes</a>
            <a href="#modos">Modos de juego</a>
            <a href="#como">Cómo funciona</a>
            <a href="#precios">Precios</a>
            <Link href="/demo">Demo</Link>
            <Link href="/guias">Guías</Link>
            <a href="#contacto">Contacto</a>
          </nav>
          <div className="lz-top__cta">
            <ThemeToggle />
            <Link className="lz-top__enter" href="/login">Entrar</Link>
            <Link className="btn btn--solid btn--sm" href="/saas/nueva">Crea tu quiniela</Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="stadium hero" id="descargar">
        <div className="wrap hero__grid">
          <div className="hero__copy">
            <p className="eyebrow rise"><Ball /> Quinielas y pronósticos con tu gente</p>
            <h1 className="rise">Pronostica<br />con los tuyos<em>cualquier deporte</em></h1>
            <p className="lede rise">
              Fútbol, NFL, NBA, MLB, NHL y NCAA. Crea una quiniela, un pick&apos;em o un survivor
              para tu grupo en un minuto: los resultados entran solos y la tabla se mueve sola.
            </p>
            <div className="ticker rise" aria-label="Deportes y ligas disponibles">
              <div className="ticker__track">
                {[0, 1].map((dup) => (
                  <span className="ticker__set" key={dup} aria-hidden={dup === 1}>
                    {TICKER.map(([g, name]) => (
                      <span className="ticker__item" key={name}><SportGlyph kind={g} />{name}</span>
                    ))}
                  </span>
                ))}
              </div>
            </div>
            <div className="hero__cta rise">
              <Link className="btn btn--solid btn--lg" href="/saas/nueva">
                Crea tu quiniela gratis
                <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
              <a className="btn" href="#video">Ver cómo funciona</a>
            </div>
            <div className="hero__stores rise">
              <span className="hero__stores-label">O descárgala en tu móvil:</span>
              <Stores />
            </div>
            <p className="hero__syn rise">
              Web, iPhone y Android · gratis hasta 15 jugadores · ¿ya tienes cuenta? <Link href="/login">Entra →</Link>
            </p>
          </div>
          <div className="stage rise">
            <Phone src="/demo/dashboard.jpg" alt="Pantalla de inicio de la app: podio de los tres primeros, tu posición y el siguiente partido" priority />
            {/* Notificaciones que flotan alrededor del móvil: lo que pasa en una jornada. */}
            <div className="floaters" aria-hidden="true">
              <span className="floater floater--a"><b>+5</b> Marcador exacto</span>
              <span className="floater floater--b"><b>↑ 1º</b> Subes en la tabla</span>
              <span className="floater floater--c"><b>3</b> siguen vivos</span>
            </div>
          </div>
        </div>
      </section>

      {/* CIFRAS */}
      <section className="wrap band band--tight">
        <div className="stats rise">
          <div className="stat"><span className="stat__n" data-count="5">0</span><span className="stat__l">Deportes</span></div>
          <div className="stat"><span className="stat__n" data-count="228">0</span><span className="stat__l">Ligas y torneos</span></div>
          <div className="stat"><span className="stat__n" data-count="3">0</span><span className="stat__l">Modos de juego</span></div>
          <div className="stat"><span className="stat__n">Gratis</span><span className="stat__l">Para empezar a jugar</span></div>
        </div>
      </section>

      {/* VIDEO */}
      <section className="wrap band" id="video">
        <p className="eyebrow rise"><Ball /> En 20 segundos</p>
        <h2 className="rise">Así se juega</h2>
        <p className="lede rise">Creas la quiniela, mandas el enlace, cada uno hace su pronóstico y la tabla se actualiza sola.</p>
        <div className="reel rise">
          <MotionClip
            name="como-funciona"
            label="Animación: crear una quiniela de cualquier deporte, invitar por enlace, pronosticar, sumar puntos y subir en la tabla"
          />
        </div>
      </section>

      {/* DEPORTES */}
      <section className="wrap band" id="deportes">
        <p className="eyebrow rise"><Ball /> Deportes</p>
        <h2 className="rise">Todos los deportes<br />que sigue tu grupo</h2>
        <p className="lede rise">Calendario, marcadores en vivo y resultados oficiales, sin que tengas que cargar nada a mano.</p>
        <div className="sports rise">
          {SPORT_CARDS.map((s) => (
            <article className="sport" key={s.name}>
              <SportGlyph kind={s.glyph} className="sport__i" />
              <h3>{s.name}</h3>
              <p className="sport__leagues">{s.leagues}</p>
              <span className="sport__mode">{s.mode}</span>
            </article>
          ))}
        </div>
      </section>

      {/* MODOS */}
      <section className="wrap band" id="modos">
        <p className="eyebrow rise"><Ball /> Modos de juego</p>
        <h2 className="rise">Tres formas<br />de competir</h2>
        <p className="lede rise">Eliges el modo al crear la quiniela. Cada uno engancha a un tipo de jugador distinto.</p>
        <div className="modes rise">
          <article className="mode">
            <MotionClip className="mode__clip" name="modo-marcador" label="Animación: se pone el marcador de un partido y llegan 5 puntos por acertarlo" />
            <span className="mode__tag">El clásico</span>
            <h3>Marcador exacto</h3>
            <p>Pones el resultado de cada partido. Acertarlo vale más que acertar solo el ganador, y tú decides cuántos puntos da cada acierto.</p>
          </article>
          <article className="mode">
            <MotionClip className="mode__clip" name="modo-pickem" label="Animación: se elige el ganador de cuatro partidos y se reparte la confianza 4, 3, 2 y 1" />
            <span className="mode__tag">Ideal para NFL y NBA</span>
            <h3>Pick&apos;em con confianza</h3>
            <p>Eliges quién gana cada partido. Con confianza, repartes 4·3·2·1 y le das más peso a los partidos que ves más claros.</p>
          </article>
          <article className="mode">
            <MotionClip className="mode__clip" name="modo-survivor" label="Animación: un equipo por semana; los jugadores que fallan quedan eliminados hasta que quedan 3" />
            <span className="mode__tag">El más intenso</span>
            <h3>Survivor</h3>
            <p>Un equipo por semana y no puedes repetir. Si pierde, quedas fuera. Gana quien siga vivo al final.</p>
          </article>
        </div>
      </section>

      {/* CÓMO */}
      <section className="wrap band" id="como">
        <p className="eyebrow rise"><Ball /> Cómo funciona</p>
        <h2 className="rise">Tu quiniela<br />en 3 pasos</h2>
        <div className="steps rise">
          <article className="step"><MotionClip className="step__clip" name="paso-crea" label="Animación: se escribe el nombre de la quiniela y se eligen las ligas" /><span className="step__n">PASO <b>01</b></span><h3>Créala</h3><p>Le pones nombre, eliges deporte, liga y modo de juego. Los partidos se cargan solos.</p></article>
          <article className="step"><MotionClip className="step__clip" name="paso-invita" label="Animación: se copia el enlace y van entrando los jugadores" /><span className="step__n">PASO <b>02</b></span><h3>Invita a tu gente</h3><p>Mandas un enlace por WhatsApp. Juegan desde la web o desde la app, sin instalar nada para probar.</p></article>
          <article className="step"><MotionClip className="step__clip" name="paso-tabla" label="Animación: un jugador suma puntos y sube al primer puesto de la tabla" /><span className="step__n">PASO <b>03</b></span><h3>A competir</h3><p>Al terminar cada partido se reparten los puntos y la tabla se actualiza. Tú no calculas nada.</p></article>
        </div>
      </section>

      {/* PARA QUIÉN */}
      <section className="wrap band" id="para-quien">
        <p className="eyebrow rise"><Ball /> Para quién</p>
        <h2 className="rise">De tu grupo de amigos<br />a toda tu clientela</h2>
        <div className="who rise">
          <article className="who__card"><h3>Amigos y familia</h3><p>La quiniela de siempre, sin hojas de cálculo ni discusiones por los puntos.</p></article>
          <article className="who__card"><h3>Oficinas</h3><p>Un juego que une a todo el equipo cada jornada, desde el móvil o el ordenador.</p></article>
          <article className="who__card"><h3>Bares y negocios</h3><p>Tu quiniela con tu nombre para que los clientes vuelvan cada semana a ver la tabla.</p></article>
          <article className="who__card"><h3>Clubes, medios y creadores</h3><p>Tu comunidad compitiendo con tu marca, sin anuncios y con soporte directo.</p></article>
        </div>
      </section>

      {/* LA APP */}
      <section className="wrap band" id="app">
        <p className="eyebrow rise"><Ball /> La app</p>
        <h2 className="rise">Tus jugadores<br />la llevan encima</h2>
        <p className="lede rise">Una quiniela real funcionando en el móvil de sus jugadores, con avisos antes de cada partido.</p>
        <div className="shots">
          <figure className="shot rise">
            <Phone src="/demo/predecir.jpg" alt="Listado de partidos con botones más y menos para poner el marcador de cada equipo" />
            <figcaption><span className="shot__t">El pronóstico</span><span className="shot__d">Dos toques por partido. Se cierra solo al empezar.</span></figcaption>
          </figure>
          <figure className="shot rise">
            <Phone src="/demo/ranking.jpg" alt="Tabla de la quiniela con el jugador actual resaltado en su fila" />
            <figcaption><span className="shot__t">La tabla</span><span className="shot__d">Se actualiza sola al final de cada partido.</span></figcaption>
          </figure>
        </div>
      </section>

      {/* PRECIOS */}
      <section className="wrap band" id="precios">
        <p className="eyebrow rise"><Ball /> Planes</p>
        <h2 className="rise">Gratis para jugar.<br />Pro para crecer.</h2>
        <p className="lede rise">
          Jugar siempre es gratis. Si tu grupo crece o quieres quitar los anuncios, el organizador sube a Pro desde la web.
        </p>
        <Plans />
      </section>

      {/* CONTACTO */}
      <section className="wrap band" id="contacto">
        <p className="eyebrow rise"><Ball /> Contacto</p>
        <div className="contact">
          <div className="contact__copy rise">
            <h2>¿Montamos<br />la de tu comunidad?</h2>
            <p style={{ marginTop: '1.1rem' }}>Clubes, negocios, medios o grupos grandes: cuéntanos qué tienes en mente y la armamos contigo.</p>
            <ul className="contact__list">
              <li><svg viewBox="0 0 24 24"><path d="M4 6h16v12H4zM4 7l8 6 8-6" /></svg><span>Escríbenos a <b>info@solint.cloud</b></span></li>
              <li><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" /></svg><span>Te respondemos <b>en menos de 24 h</b></span></li>
            </ul>
          </div>
          <div className="rise"><LeadForm /></div>
        </div>
      </section>

      {/* CIERRE */}
      <section className="stadium band">
        <div className="wrap" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.4rem' }}>
          <p className="eyebrow rise"><Ball /> Empieza hoy</p>
          <h2 className="rise">¿Jugamos?</h2>
          <p className="lede rise">Tardas menos en crear tu quiniela que en discutir quién va a ganar.</p>
          <div className="rise">
            <Link className="btn btn--solid btn--lg" href="/saas/nueva">
              Crea tu quiniela gratis
              <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          </div>
          <div className="rise"><Stores /></div>
        </div>
      </section>

      <footer className="lz-foot">
        <div className="wrap lz-foot__in">
          <div>
            <span style={{ fontFamily: 'var(--display)', fontSize: '1.1rem', letterSpacing: '-0.035em' }}>
              QUINIELA<i style={{ fontStyle: 'normal', color: 'var(--lime)' }}>BOX</i>
            </span>
            <p className="small" style={{ marginTop: '.45rem' }}>Escríbenos a <a href="mailto:info@solint.cloud">info@solint.cloud</a></p>
          </div>
          <a className="lz-foot__solint" href="https://solint.cloud" target="_blank" rel="noopener noreferrer">
            <small>Hecho por</small>
            <Image src="/partners/solint.png" alt="Solint" width={1000} height={227} />
          </a>
          <p className="small mono">es · en · pt</p>
        </div>
        <div className="wrap lz-foot__legal">
          <Link href="/acerca">Acerca de</Link>
          <Link href="/privacy">Política de Privacidad</Link>
          <Link href="/terms">Términos de Uso</Link>
          <CookiePrefsLink />
          <Link href="/soporte">Soporte</Link>
          <Link href="/account/delete">Eliminar cuenta</Link>
        </div>
      </footer>

      <Assistant />
      <LandingFX />
    </main>
  );
}
