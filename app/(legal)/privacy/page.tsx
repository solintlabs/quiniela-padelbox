export const metadata = {
  title: 'Política de Privacidad',
  description:
    'Qué datos recoge QuinielaBOX (web y app), para qué los usa, con quién los comparte y cómo ejercer tus derechos.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <article className="prose prose-invert max-w-none space-y-6 leading-relaxed">
      <header>
        <p className="text-xs uppercase tracking-[0.18em] text-muted">Legal</p>
        <h1 className="font-display text-4xl mt-1">Política de Privacidad</h1>
        <p className="text-sm text-muted mt-2">Última actualización: 9 de diciembre de 2026</p>
      </header>

      <p className="text-sm">
        Esta política explica cómo <strong>QuinielaBOX</strong> (web www.quinielabox.com y apps para iOS y Android), operada por Solintlabs (S. Baldini), recoge, usa y protege los datos personales de quienes crean una quiniela (organizadores) y de quienes juegan en ella (jugadores). Incluye también la quiniela del club PADELBOX, que funciona sobre la misma plataforma.
      </p>

      <section>
        <h2 className="font-display text-2xl mt-8">1. Qué datos recogemos</h2>
        <ul className="text-sm text-muted space-y-1.5 mt-2 list-disc list-inside">
          <li><span className="text-ink">Email</span> — para crear tu cuenta, enviarte el código o enlace de acceso y los avisos de tus quinielas.</li>
          <li><span className="text-ink">Nombre o apodo y, si lo das, teléfono</span> — el nombre se muestra en el ranking y en los pronósticos de la quiniela; el teléfono solo lo ve el organizador para gestionar la inscripción.</li>
          <li><span className="text-ink">Inicio de sesión con Apple o Google</span> — si lo usas, recibimos de Apple o Google tu email (o el email de reenvío de Apple) y tu nombre. No recibimos tu contraseña.</li>
          <li><span className="text-ink">Pronósticos, puntos y elección de campeón</span> — lo que juegas en cada quiniela.</li>
          <li><span className="text-ink">Datos de la quiniela del organizador</span> — nombre, logo, portada, colores, reglas, premios descritos por el organizador y la lista de jugadores y su estado de inscripción.</li>
          <li><span className="text-ink">Datos de compra</span> — si compras un plan de pago guardamos qué plan, cuándo y su estado (activo, renovado, cancelado). No vemos ni guardamos los datos de tu tarjeta: los gestiona Stripe en la web, o Apple y Google en la app.</li>
          <li><span className="text-ink">Token de notificaciones push</span> — solo si concedes permiso. Sirve para enviar avisos a tu dispositivo.</li>
          <li><span className="text-ink">Datos técnicos</span> — dirección IP y datos básicos del navegador o dispositivo, usados para seguridad (límite de intentos de acceso) y para el funcionamiento del servicio.</li>
        </ul>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">2. Qué datos NO recogemos</h2>
        <ul className="text-sm text-muted space-y-1.5 mt-2 list-disc list-inside">
          <li>Ubicación / GPS</li>
          <li>Contactos del teléfono</li>
          <li>Números de tarjeta ni datos bancarios</li>
          <li>Datos biométricos</li>
        </ul>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">3. Para qué usamos tus datos</h2>
        <ul className="text-sm text-muted space-y-1.5 mt-2 list-disc list-inside">
          <li>Darte acceso con código, enlace mágico o inicio de sesión con Apple/Google.</li>
          <li>Hacer funcionar las quinielas: calcular puntos, mostrar el ranking y, tras el cierre de cada partido, los pronósticos de los jugadores.</li>
          <li>Gestionar los planes de pago del organizador y activar las funciones que corresponden a cada plan.</li>
          <li>Enviar emails transaccionales (códigos, recordatorios de cierre, avisos de la quiniela) y, si nos das permiso, notificaciones push. Puedes darte de baja de los recordatorios desde el enlace de cada email y desactivar las push en los ajustes del teléfono.</li>
          <li>Mostrar anuncios en las páginas públicas y en las quinielas del plan gratuito (ver punto 5).</li>
          <li>Prevenir abusos y mantener la seguridad del servicio.</li>
        </ul>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">4. Con quién compartimos tus datos</h2>
        <p className="text-sm text-muted mt-2">
          No vendemos tus datos. Solo los tratan los proveedores que el servicio necesita para funcionar, cada uno para su función:
        </p>
        <ul className="text-sm text-muted space-y-1.5 mt-2 list-disc list-inside">
          <li><span className="text-ink">Neon</span> — base de datos (servidores en Estados Unidos).</li>
          <li><span className="text-ink">Vercel</span> — alojamiento de la web y de la API (Estados Unidos).</li>
          <li><span className="text-ink">Resend</span> — envío de emails.</li>
          <li><span className="text-ink">Stripe</span> — cobro de los planes de pago en la web.</li>
          <li><span className="text-ink">Apple App Store, Google Play y RevenueCat</span> — cobro y verificación de las compras hechas dentro de la app.</li>
          <li><span className="text-ink">Apple y Google</span> — inicio de sesión, si eliges usarlo.</li>
          <li><span className="text-ink">Expo</span> — envío de notificaciones push a la app.</li>
          <li><span className="text-ink">Google AdSense</span> — anuncios (ver punto 5).</li>
          <li><span className="text-ink">Vercel Web Analytics</span> — estadísticas de visitas, sin cookies (ver punto 5).</li>
          <li><span className="text-ink">ESPN</span> — solo consultamos resultados públicos de partidos; no reciben datos tuyos.</li>
        </ul>
        <p className="text-sm text-muted mt-2">
          Dentro de cada quiniela, el organizador ve el nombre, email y teléfono (si lo diste) de sus jugadores para gestionar la inscripción. Los demás jugadores solo ven tu nombre o apodo, tus puntos y, tras el cierre de cada partido, tus pronósticos.
        </p>
      </section>

      <section id="cookies">
        <h2 className="font-display text-2xl mt-8">5. Anuncios, cookies y analítica</h2>
        <p className="text-sm text-muted mt-2">
          Usamos cookies técnicas necesarias para mantener tu sesión iniciada. Además, las páginas públicas de la web y las quinielas del plan gratuito muestran anuncios de <strong className="text-ink">Google AdSense</strong>. Google y sus socios usan cookies para servir anuncios basados en tus visitas a este y otros sitios web. Puedes desactivar los anuncios personalizados en <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-accent underline">Configuración de anuncios de Google</a> y consultar cómo usa Google los datos en <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-accent underline">policies.google.com/technologies/partner-sites</a>. Las quinielas con plan Pro no muestran anuncios. Si visitas la web desde el Espacio Económico Europeo, Reino Unido o Suiza, te pediremos tu consentimiento antes de usar cookies publicitarias, y puedes cambiarlo cuando quieras desde el enlace «Cookies» del pie de página. Para contar visitas usamos Vercel Web Analytics, que no usa cookies ni guarda datos que te identifiquen.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">6. Cuánto tiempo guardamos los datos</h2>
        <p className="text-sm text-muted mt-2">
          Mientras tu cuenta esté activa. Si eliminas tu cuenta (desde la app, en Perfil → Eliminar cuenta, o en <a href="/account/delete" className="text-accent underline">quinielabox.com/account/delete</a>) borramos tus datos en un plazo máximo de 30 días, salvo los registros de compras que la normativa fiscal o contable obligue a conservar.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">7. Tus derechos</h2>
        <p className="text-sm text-muted mt-2">
          Puedes pedir acceso, rectificación, supresión, oposición, portabilidad y limitación del tratamiento de tus datos, así como retirar tu consentimiento en cualquier momento, escribiendo a <a href="mailto:info@solint.cloud" className="text-accent underline">info@solint.cloud</a>. Si estás en la Unión Europea también puedes reclamar ante tu autoridad de protección de datos; si resides en California tienes además los derechos de la CCPA, y no vendemos ni compartimos tus datos para publicidad entre contextos fuera de lo descrito en el punto 5.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">8. Menores</h2>
        <p className="text-sm text-muted mt-2">
          QuinielaBOX no está dirigida a menores de 13 años y no recogemos a sabiendas datos de menores de esa edad. Si crees que un menor nos ha dado sus datos, escríbenos y los borraremos.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">9. Seguridad</h2>
        <p className="text-sm text-muted mt-2">
          No usamos contraseñas: el acceso es por códigos de un solo uso, enlaces mágicos o Apple/Google. Las comunicaciones van siempre por HTTPS y las credenciales sensibles están cifradas. Los pronósticos de otros jugadores solo se muestran tras el cierre de cada partido.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl mt-8">10. Cambios en esta política</h2>
        <p className="text-sm text-muted mt-2">
          Si hacemos cambios importantes te avisaremos por email o dentro de la app. La versión vigente está siempre en esta URL.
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
