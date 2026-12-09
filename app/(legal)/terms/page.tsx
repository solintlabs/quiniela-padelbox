export const metadata = {
  title: 'Términos de Uso',
  description:
    'Condiciones de uso de QuinielaBOX: cuentas, planes gratuito y Pro, pagos, cancelación, quinielas de los organizadores y responsabilidad.',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <article className="prose prose-invert max-w-none space-y-6 leading-relaxed">
      <header>
        <p className="text-xs uppercase tracking-[0.18em] text-muted">Legal</p>
        <h1 className="font-display text-4xl mt-1">Términos de uso</h1>
        <p className="text-sm text-muted mt-2">Última actualización: 9 de diciembre de 2026</p>
      </header>

      <p className="text-sm">
        Estos términos regulan el uso de <strong>QuinielaBOX</strong> (web www.quinielabox.com y apps para iOS y Android), un servicio de Solintlabs (S. Baldini) para crear y jugar quinielas de fútbol entre amigos, clubes y comunidades. Al usar el servicio aceptas estos términos.
      </p>

      <section>
        <h2 className="font-display text-2xl mt-8">1. Qué es QuinielaBOX</h2>
        <p className="text-sm text-muted mt-2">
          Una herramienta para organizar quinielas: el organizador crea la quiniela, elige la competición e invita a sus jugadores; los jugadores pronostican marcadores y la plataforma calcula puntos y ranking con resultados oficiales públicos. <strong className="text-ink">QuinielaBOX no es una casa de apuestas</strong>: no recibe, guarda ni reparte dinero de los botes ni de los premios.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">2. Cuentas</h2>
        <ul className="text-sm text-muted space-y-1.5 mt-2 list-disc list-inside">
          <li>Hay que tener al menos 13 años para crear una cuenta, y la mayoría de edad de tu país para organizar una quiniela con cuota o premios.</li>
          <li>Eres responsable de lo que se haga con tu cuenta. No compartas los códigos de acceso.</li>
          <li>Puedes eliminar tu cuenta cuando quieras desde la app o en <a href="/account/delete" className="text-accent underline">quinielabox.com/account/delete</a>.</li>
        </ul>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">3. Planes y precios</h2>
        <ul className="text-sm text-muted space-y-1.5 mt-2 list-disc list-inside">
          <li><span className="text-ink">Gratis</span> — con límites de jugadores y competiciones y con anuncios.</li>
          <li><span className="text-ink">Pro Mensual</span> — suscripción que se renueva automáticamente cada mes hasta que la canceles.</li>
          <li><span className="text-ink">Pro Temporada</span> — pago único que activa el plan Pro durante el periodo indicado al comprar; no se renueva.</li>
          <li><span className="text-ink">A medida</span> — condiciones acordadas por escrito con cada cliente.</li>
        </ul>
        <p className="text-sm text-muted mt-2">
          Los precios, límites y lo que incluye cada plan se muestran en la web y en la app antes de pagar, y pueden cambiar; un cambio de precio no afecta a periodos ya pagados.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">4. Pagos, renovación y cancelación</h2>
        <ul className="text-sm text-muted space-y-1.5 mt-2 list-disc list-inside">
          <li>En la web el cobro lo hace Stripe. Puedes cancelar la suscripción mensual desde el panel de tu quiniela; seguirás con Pro hasta el final del periodo ya pagado.</li>
          <li>Dentro de la app el cobro lo hacen Apple (App Store) o Google (Google Play) con tu cuenta de la tienda. La suscripción se renueva automáticamente salvo que la canceles al menos 24 horas antes del final del periodo, desde los ajustes de suscripciones de tu cuenta de Apple o Google.</li>
          <li>Los pagos no son reembolsables salvo cuando la ley aplicable lo exija. Las compras hechas en la app se reembolsan según las políticas de Apple o Google, que son quienes las gestionan.</li>
          <li>Si un pago falla o se cancela, la quiniela vuelve al plan gratuito con sus límites; no se borran los datos.</li>
        </ul>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">5. Quinielas, cuotas y premios del organizador</h2>
        <p className="text-sm text-muted mt-2">
          Cada organizador es el único responsable de su quiniela: de las reglas, de la cuota que pida a sus jugadores, de cobrarla y de entregar los premios que anuncie, y de cumplir la ley de su país sobre sorteos, juegos y premios. Esas cuotas se pagan <strong className="text-ink">fuera de QuinielaBOX</strong> y QuinielaBOX no interviene ni responde de ellas ni de disputas entre organizador y jugadores.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">6. Quiniela del club PADELBOX</h2>
        <p className="text-sm text-muted mt-2">
          La quiniela del club PADELBOX tiene además sus propias reglas, cuota y premios, publicados en <a href="/public/reglas" className="text-accent underline">/public/reglas</a> y <a href="/public/inscripcion" className="text-accent underline">/public/inscripcion</a>, y la organiza el club.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">7. Uso aceptable</h2>
        <ul className="text-sm text-muted space-y-1.5 mt-2 list-disc list-inside">
          <li>No uses nombres, logos o textos ofensivos o que infrinjan derechos de terceros.</li>
          <li>No intentes manipular el sistema, acceder a pronósticos ajenos antes del cierre ni crear cuentas duplicadas.</li>
          <li>No uses el servicio para actividades ilegales, incluidas las apuestas no autorizadas.</li>
        </ul>
        <p className="text-sm text-muted mt-2">
          Podemos suspender cuentas o quinielas que incumplan estas normas.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">8. Resultados y disponibilidad</h2>
        <p className="text-sm text-muted mt-2">
          Los resultados vienen de fuentes públicas y se actualizan de forma automática; pueden llegar con retraso o con errores, y el organizador puede corregirlos a mano. Hacemos lo razonable para que el servicio esté disponible siempre, pero no garantizamos que funcione sin interrupciones.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">9. Limitación de responsabilidad</h2>
        <p className="text-sm text-muted mt-2">
          El servicio se ofrece “tal cual”. En la medida que permita la ley, Solintlabs no responde de daños indirectos ni de pérdidas derivadas del uso del servicio, y su responsabilidad total se limita a lo que hayas pagado a QuinielaBOX en los 12 meses anteriores.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">10. Datos personales</h2>
        <p className="text-sm text-muted mt-2">
          El tratamiento de tus datos se explica en la <a href="/privacy" className="text-accent underline">Política de Privacidad</a>.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">11. Cambios y ley aplicable</h2>
        <p className="text-sm text-muted mt-2">
          Podemos actualizar estos términos; si el cambio es importante te avisaremos antes de que se aplique. Para lo no previsto aquí se aplica la ley del lugar de residencia del operador, sin perjuicio de los derechos que te reconozca la ley de consumo de tu país.
        </p>
      </section>

      <section className="rounded-xl border border-line bg-bg-elev p-5 mt-10">
        <p className="text-sm">
          <strong>Contacto:</strong>{' '}
          <a href="mailto:info@solint.cloud" className="text-accent underline">info@solint.cloud</a>
          {' · '}
          <a href="https://solint.cloud" target="_blank" rel="noopener noreferrer" className="text-accent underline">solint.cloud</a>
        </p>
      </section>
    </article>
  );
}
