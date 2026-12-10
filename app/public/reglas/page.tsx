import { prisma } from '@/lib/db';

export const metadata = {
  // Página interna del club (cuota y pagos del Mundial 2026): fuera del
  // índice para que no se confunda con el contenido público del sitio.
  robots: { index: false, follow: false },
  title: 'Reglas de la Quiniela del Mundial 2026',
  description:
    'Cómo se juega la Quiniela PADELBOX × DELISH del Mundial 2026: sistema de puntos 3/1/0, bonus de +25 por el campeón, plazos, cuota y premios semanales.',
  alternates: { canonical: '/public/reglas' },
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    siteName: 'QuinielaBOX',
    title: 'Reglas · Quiniela del Mundial 2026 · PADELBOX × DELISH',
    description: 'Sistema 3/1/0, +25 puntos por acertar al campeón, premios semanales.',
    url: '/public/reglas',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'QuinielaBOX' }],
  },
};
export const dynamic = 'force-dynamic';

export default async function PublicReglasPage() {
  const rules = await prisma.rules.findUnique({ where: { id: 1 } });
  const pe = rules?.pointsExact ?? 3;
  const pw = rules?.pointsWinner ?? 1;
  const pc = rules?.pointsChampion ?? 25;
  const lock = rules?.lockOffsetMin ?? 15;

  return (
    <article className="max-w-2xl mx-auto space-y-10 leading-relaxed">
      <header>
        <p className="text-xs uppercase tracking-[0.18em] text-muted">Cómo funciona</p>
        <h1 className="font-display text-4xl mt-1">Reglas de la Quiniela</h1>
        <p className="text-sm text-muted mt-3">
          Quiniela del Mundial 2026 patrocinada por PADELBOX.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="font-display text-2xl">Puntuación</h2>
        <div className="rounded-xl border border-line bg-bg-elev overflow-hidden">
          <div className="flex items-center gap-4 p-4">
            <div className="font-display text-xl tabular-nums w-20 text-success">+{pe} pts</div>
            <div className="flex-1">
              <p className="font-semibold">Marcador exacto</p>
              <p className="text-xs text-muted mt-0.5">
                Aciertas resultado y diferencia (ej. predices 2-1, sale 2-1).
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 border-t border-line">
            <div className="font-display text-xl tabular-nums w-20 text-warning">+{pw} pt</div>
            <div className="flex-1">
              <p className="font-semibold">Ganador correcto</p>
              <p className="text-xs text-muted mt-0.5">
                Aciertas quién gana (o empate) pero no el marcador exacto.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 border-t border-line">
            <div className="font-display text-xl tabular-nums w-20 text-muted">0 pts</div>
            <div className="flex-1">
              <p className="font-semibold">Fallo</p>
              <p className="text-xs text-muted mt-0.5">
                Te equivocas de ganador (o no predijiste).
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-warning/30 bg-warning/5 p-5">
          <p className="font-semibold mb-2">⏱️ Todo se cuenta a los 90 minutos</p>
          <p className="text-sm text-muted">
            Los marcadores valen por el resultado al final de los <span className="text-ink font-semibold">90
            minutos reglamentarios</span>. En eliminatorias, la <span className="text-ink font-semibold">prórroga
            y los penales NO cuentan</span>: si va 1-1 a los 90 min y se define en prórroga, para la quiniela es empate 1-1.
          </p>
        </div>
        <div className="rounded-xl border border-accent/30 bg-accent/5 p-5">
          <p className="font-semibold mb-2">🏆 Bonus campeón del Mundial</p>
          <p className="text-sm text-muted">
            Si aciertas al campeón del Mundial 2026, sumas <span className="text-accent font-semibold">+{pc} pts</span> extra.
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl">Cierre de pronósticos</h2>
        <p className="text-sm text-muted">
          Cada partido cierra <span className="text-ink font-semibold">{lock} minutos antes del kickoff</span>. Antes del cierre puedes ajustar
          cuantas veces quieras — solo cuenta la última versión.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl">Inscripción</h2>
        <p className="text-sm text-muted">
          Para enviar pronósticos hay que pagar la cuota única. Métodos aceptados: Pago Móvil, Banesco, Zelle, Binance Pay.{' '}
          <a href="/public/inscripcion" className="text-accent underline">Ver métodos →</a>
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl">Privacidad de los pronósticos</h2>
        <p className="text-sm text-muted">
          Los pronósticos del resto de participantes solo son visibles tras el cierre del partido.
          Sin trampas posibles: nadie puede modificar tras el cierre.
        </p>
      </section>
    </article>
  );
}
