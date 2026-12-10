import Link from 'next/link';
import type { Metadata } from 'next';
import { GuiaShell } from '../GuiaShell';
import type { FaqItem } from '@/lib/seo';
import '../guias.css';

/**
 * Página objetivo de “porra de fútbol” (España) con el ángulo de oficina:
 * es una intención muy concreta y con poca competencia, y las empresas son
 * el cliente que más rápido pasa a Pro (grupos grandes).
 */
const SLUG = 'porra-de-futbol-oficina';
const DESCRIPTION =
  'Cómo montar la porra de fútbol de la oficina sin que se convierta en un problema: cómo proponerla, qué premios poner sin apuestas, reglamento, desempates, partidos aplazados y quién organiza. Guía práctica y app gratis.';

export const metadata: Metadata = {
  title: 'Porra de fútbol de la oficina: cómo montarla (guía + app gratis)',
  description: DESCRIPTION,
  keywords: [
    'porra de futbol', 'porra oficina', 'porra entre amigos', 'como hacer una porra de futbol',
    'app para porras', 'porra futbol trabajo', 'organizar porra',
  ],
  alternates: { canonical: `/guias/${SLUG}` },
  openGraph: {
    title: 'Porra de fútbol de la oficina: cómo montarla',
    description: DESCRIPTION,
    type: 'article',
  },
};

const FAQ: FaqItem[] = [
  {
    q: '¿Cómo se hace una porra de fútbol?',
    a: 'Reúne a los participantes, decide un premio simbólico, escribe las reglas y los puntos antes del primer partido, recoge los pronósticos antes de cada encuentro y lleva la clasificación al día. Gana quien más puntos suma al final. Una app como QuinielaBOX automatiza resultados, puntos y clasificación.',
  },
  {
    q: '¿Hay que poner dinero en una porra de oficina?',
    a: 'No hace falta y es mejor no hacerlo. Con dinero de por medio aparecen las deudas entre compañeros, la incomodidad con quien cobra menos y, en España, una porra con apuestas puede entrar en el terreno del juego regulado. Un trofeo para el ganador, la comida del viernes que paga el último o el derecho a elegir el próximo torneo funcionan igual de bien.',
  },
  {
    q: '¿Qué premios funcionan en una porra de oficina?',
    a: 'Los que se celebran delante de todos: un trofeo itinerante que pasa al ganador de cada temporada, un café invitado para el mejor de la jornada, elegir el sitio de la comida de equipo o el farolillo rojo para el último. Engancha el reconocimiento, no el importe. Lo importante es que estén escritos antes del primer partido.',
  },
  {
    q: '¿Cómo propongo la porra sin que nadie se sienta obligado a participar?',
    a: 'Propónla en un canal donde la gente pueda ignorarla sin dar explicaciones, nunca en una reunión ni preguntando uno por uno. Dilo una vez, deja claro que apuntarse es opcional y no vuelvas a insistir individualmente. Si quien la propone es jefe de alguien, mejor que organice otra persona del equipo.',
  },
  {
    q: '¿Y si alguien se apunta cuando el torneo ya ha empezado?',
    a: 'Decídelo antes de empezar y escríbelo. Lo más limpio es admitir incorporaciones hasta una fecha concreta empezando con los puntos de las jornadas ya jugadas en cero. Pasada esa fecha no se admite a nadie más, porque un participante que entra sin opciones reales acaba abandonando igual.',
  },
  {
    q: '¿Se puede jugar con compañeros de otras sedes o en teletrabajo?',
    a: 'Sí, y es uno de los mejores usos de la porra: es una de las pocas cosas que une a gente que no coincide físicamente. La clave es que el pronóstico se pueda meter desde el móvil y que la clasificación esté siempre visible, sin depender de que alguien reenvíe una hoja de cálculo cada lunes.',
  },
  {
    q: '¿Hay una app gratis para llevar la porra de la oficina?',
    a: 'Sí. QuinielaBOX es gratis hasta 15 jugadores: los resultados se actualizan solos, los puntos se calculan automáticamente y cada compañero ve la clasificación desde su móvil. La app no gestiona dinero ni apuestas: se juega por puntos.',
  },
];

export default function Page() {
  return (
    <GuiaShell
      eyebrow="Guía"
      title="La porra de fútbol de la oficina: cómo montarla"
      lede="La porra del trabajo es el mejor invento para una temporada larga. También la que peor acaba cuando alguien la lleva en un Excel compartido."
      slug={SLUG}
      description={DESCRIPTION}
      faq={FAQ}
    >
      <Link href="/guias" className="gu__back">
        ← Todas las guías
      </Link>

      <h2>Por qué la porra de oficina funciona tan bien</h2>
      <p>
        Da conversación todas las semanas, mezcla a gente de departamentos que no
        se hablan y no exige saber de fútbol: cualquiera puede acertar un 1-0. Por
        eso funciona mejor que casi cualquier actividad de equipo.
      </p>
      <p>
        Lo que la mata no es el interés, es la <strong>gestión</strong>: alguien
        acaba copiando resultados a mano y respondiendo “¿cómo voy?” cada lunes.
        El segundo motivo, menos evidente, es social: una porra mal planteada
        incomoda a quien no quiere jugar y pasa a ser una cosa más de la que estar
        pendiente en el trabajo. Esta guía va sobre las dos cosas.
      </p>

      <h2>1. Cómo proponerla sin que nadie se sienta obligado</h2>
      <p>
        Esta es la parte que casi nadie piensa y la que más determina si la porra
        sale bien. En un grupo de amigos apuntarse o no es irrelevante; en el
        trabajo, decir “no” cuesta más de lo que parece, sobre todo si lo propone
        alguien con galones.
      </p>
      <ul>
        <li>
          <strong>Propónla por escrito, no en persona.</strong> Un mensaje en un
          canal se puede ignorar sin dar explicaciones. Una pregunta directa en
          una reunión, no.
        </li>
        <li>
          <strong>Dilo una vez.</strong> Un anuncio y un recordatorio antes de
          cerrar inscripciones. Nada de insistir en privado: quien quiere jugar se
          apunta solo.
        </li>
        <li>
          <strong>Que no organice un jefe directo.</strong> Si el que organiza
          la porra es quien firma tus vacaciones, participar deja de ser una
          decisión libre. Mejor que organice alguien del equipo, aunque el jefe
          juegue.
        </li>
        <li>
          <strong>Sin lista pública de quien no juega.</strong> La clasificación
          es pública; quién decidió no entrar, no es asunto de nadie.
        </li>
      </ul>
      <div className="gu__note">
        <p>
          <strong>Señal de alarma:</strong> si tienes que convencer a alguien más
          de una vez, ese alguien no quiere jugar. Una porra con quince personas
          enganchadas funciona mucho mejor que una con treinta de las que diez
          están por no quedar mal.
        </p>
      </div>

      <h2>2. Sin dinero de por medio: premios que funcionan</h2>
      <p>
        En una oficina lo que importa es que <strong>entre todo el mundo</strong>,
        y el dinero es lo que más gente deja fuera. Para alguien que acaba de
        entrar en prácticas no es lo mismo que para un veterano, y nadie va a
        decir en voz alta que le parece caro. Además, en cuanto hay un bote, el
        organizador pasa a ser cobrador de sus compañeros, y en España una porra
        con apuestas puede entrar en el terreno del juego regulado. La regla
        práctica:{' '}
        <strong>gratis para entrar y premios que se celebran, no que se cobran</strong>.
      </p>
      <div className="gu__tableWrap">
        <table className="gu__table">
          <thead>
            <tr>
              <th>Tamaño del grupo</th>
              <th>Premio que funciona</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>6–12 personas</td><td>El último invita a un café al resto</td></tr>
            <tr><td>13–25 personas</td><td>Trofeo itinerante para el campeón</td></tr>
            <tr><td>26–50 personas</td><td>Trofeo + elegir el sitio de la comida de equipo</td></tr>
            <tr><td>Más de 50</td><td>Trofeo + mención en la comunicación interna</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        Si la empresa quiere implicarse, puede aportar el premio (una camiseta,
        una tarde libre, una comida): así nadie pone nada y la porra se convierte
        en una actividad de equipo de verdad.
      </p>
      <div className="gu__note">
        <p>
          <strong>Importante:</strong> plantéala siempre como lo que es, un juego
          entre compañeros. QuinielaBOX no gestiona dinero ni apuestas: lleva
          los pronósticos, los puntos y la clasificación. Es lo que hace que la
          porra dure años.
        </p>
      </div>

      <h2>3. Elige el torneo según el calendario laboral</h2>
      <p>
        No todos los torneos encajan igual en una oficina, y elegir mal apaga la
        porra a las tres semanas.
      </p>
      <ul>
        <li>
          <strong>Mundial o Europeo (un mes).</strong> La mejor para empezar:
          partidos casi a diario, formato corto y en verano, cuando la carga de
          trabajo suele bajar.
        </li>
        <li>
          <strong>Champions por eliminatorias.</strong> Pocas jornadas, muy
          espaciadas y de noche. La de menos mantenimiento.
        </li>
        <li>
          <strong>Una temporada de liga completa.</strong> Da nueve meses de
          conversación, pero exige constancia y un parón previsto en Navidad.
          Detalles en la{' '}
          <Link href="/guias/quiniela-de-laliga">guía de la quiniela de LaLiga</Link>
          .
        </li>
      </ul>
      <p>
        Y un detalle que solo aplica al trabajo: evita arrancar en la semana del
        cierre trimestral o justo antes de las vacaciones de agosto. La porra
        necesita dos o tres jornadas para coger inercia, y si caen en el peor
        momento del año, no la coge nunca.
      </p>

      <h2>4. Un canal aparte, siempre</h2>
      <p>
        La porra genera muchísimos mensajes: pique, capturas de la clasificación,
        lamentos del domingo por la noche. En el canal general del equipo eso es
        ruido para quien no juega y para quien está intentando trabajar.
      </p>
      <ul>
        <li>
          <strong>Canal o grupo dedicado</strong>, al que se entra por decisión
          propia y del que se puede salir sin que sea un gesto.
        </li>
        <li>
          <strong>Nunca en el canal de trabajo</strong>, ni “solo para avisar del
          cierre”. El aviso del cierre lo da la app, no una persona.
        </li>
        <li>
          <strong>Nada de menciones a todo el canal</strong> para recordar que
          falta meter pronósticos.
        </li>
        <li>
          <strong>Respeta el horario.</strong> El pique del domingo por la noche
          es parte de la diversión, pero no en el móvil del trabajo de quien ya ha
          cerrado el portátil.
        </li>
      </ul>

      <h2>5. Reglas en un sitio donde todos las vean</h2>
      <p>
        Las reglas tienen que estar escritas <em>antes</em> del primer partido. No
        porque alguien vaya a hacer trampas, sino porque sin texto cualquier caso
        raro se resuelve a criterio del organizador — y entonces el organizador
        parece parcial, haga lo que haga.
      </p>
      <ul>
        <li>
          <strong>Puntos.</strong> El estándar: 3 por marcador exacto, 1 por
          acertar el ganador, 0 si fallas. Variantes en la{' '}
          <Link href="/guias/sistemas-de-puntos">guía de sistemas de puntos</Link>.
        </li>
        <li>
          <strong>Cierre:</strong> al empezar cada partido. Sin excepciones, o
          alguien siempre llega tarde “pero ya lo tenía pensado”.
        </li>
        <li>
          <strong>Prórroga y penaltis:</strong> normalmente cuenta el resultado a
          los 90 minutos. Escríbelo igual: en la primera eliminatoria que se vaya
          a la prórroga, alguien lo va a preguntar.
        </li>
        <li>
          <strong>Quien no pronostica</strong> suma cero en ese partido. La
          alternativa (repetir el último pronóstico, poner 0-0 automático) tiene
          que estar escrita, nunca improvisada.
        </li>
        <li>
          <strong>Desempate</strong> y <strong>premios</strong>, los dos
          detallados más abajo.
        </li>
      </ul>

      <h3>Reglamento de desempates</h3>
      <p>
        Con treinta personas y veinte jornadas, el empate en lo alto de la tabla
        pasa. Y resolverlo <em>después</em> es imposible sin que alguien sienta
        que se le ha quitado algo. Define una cadena de criterios en orden:
      </p>
      <ol>
        <li>Más marcadores exactos acertados en todo el torneo.</li>
        <li>Más puntos en la última jornada disputada.</li>
        <li>Más jornadas en las que se pronosticó completo.</li>
        <li>Si sigue el empate, los empatados comparten el puesto.</li>
      </ol>
      <p>
        El cuarto punto es el importante: cierra la cadena y evita inventar un
        criterio nuevo en el último momento. Los sorteos entre los empatados
        suenan divertidos, pero generan más discusión que el propio empate.
      </p>

      <h3>Partidos aplazados y suspendidos</h3>
      <p>
        Pasa en todas las ligas: niebla, una final de copa que mueve una jornada,
        un partido que se juega un miércoles tres semanas después. La regla
        sencilla y que no falla:{' '}
        <strong>
          el partido puntúa cuando se juega, con los pronósticos que ya estaban
          enviados
        </strong>
        . Si se reabre el pronóstico, quien ya había acertado se siente
        estafado; si se anula el partido, se pierden puntos que la gente ya daba
        por suyos. Y si uno se suspende a mitad y se da por terminado, cuenta el
        marcador de ese momento.
      </p>

      <h2>6. Inscripciones cerradas antes del primer partido</h2>
      <p>
        Es la regla que más disgustos ahorra. Quien se apunta después de ver la
        clasificación juega con ventaja o sin opciones, y las dos cosas generan
        quejas. En el trabajo, además, hay que hacerlo sin presionar a nadie.
      </p>
      <ul>
        <li>
          <strong>Una lista de apuntados, no de ausentes.</strong> Quién decidió
          no jugar no es asunto de nadie.
        </li>
        <li>
          <strong>Un único recordatorio general</strong> dos días antes del
          cierre, en el canal de la porra, sin nombres.
        </li>
        <li>
          <strong>Fecha límite clara.</strong> Quien no se apuntó a tiempo, a la
          siguiente. Así no hay excepciones que negociar.
        </li>
        <li>
          <strong>Premios anunciados el primer día</strong>, para que nadie
          piense que se deciden a medida del ganador.
        </li>
      </ul>

      <h2>7. Quién organiza y cómo no quemarlo</h2>
      <p>
        La porra de oficina casi siempre muere por agotamiento de una persona. Las
        tres tareas son: montar el torneo y escribir las reglas, animar el canal
        y mantener la clasificación al día. Conviene separar las dos primeras
        entre dos personas, mejor de departamentos distintos: así nadie lo lleva
        todo solo y, si uno se va de vacaciones o cambia de empresa, la
        porra no se queda huérfana a mitad de temporada.
      </p>
      <p>
        La tercera es la que consume tiempo todas las semanas, y es justo la que
        no debería hacer ningún humano. Una temporada de liga son 38 jornadas: si
        cada semana hay que copiar marcadores, sumar puntos y actualizar una hoja,
        la porra no llega a Navidad. Con una{' '}
        <Link href="/guias/aplicacion-para-quinielas">app para porras y quinielas</Link>{' '}
        cada compañero mete sus pronósticos desde el móvil, los resultados entran
        solos y la clasificación se actualiza sin que nadie toque nada. Eso
        elimina la tarea semanal y los errores de suma, que son la otra fuente
        clásica de discusión. El montaje paso a paso está en la{' '}
        <Link href="/guias/como-organizar-una-quiniela">
          guía de cómo organizar una quiniela
        </Link>
        .
      </p>

      <h2>8. Gente en otras sedes y en teletrabajo</h2>
      <p>
        Aquí la porra tiene valor real: es una de las pocas cosas que hace que
        alguien de otra sede, o que trabaja desde casa, aparezca en una
        conversación informal sin que nadie organice nada. Para que funcione en
        un grupo repartido:
      </p>
      <ul>
        <li>
          <strong>Todo desde el móvil.</strong> Si hay que pedirle la hoja a
          alguien, los de fuera no juegan.
        </li>
        <li>
          <strong>Clasificación visible 24/7</strong>, no un pantallazo que se
          publica los lunes a media mañana.
        </li>
        <li>
          <strong>Horarios y husos.</strong> Si hay compañeros en América, el
          cierre al pitido inicial es la única regla que no genera agravios.
        </li>
        <li>
          <strong>El premio, resuelto a distancia.</strong> Decide antes cómo
          recibe el trofeo o el reconocimiento quien no pasa por la oficina.
        </li>
      </ul>

      <h2>9. Reconoce a varios puestos</h2>
      <div className="gu__tableWrap">
        <table className="gu__table">
          <thead>
            <tr>
              <th>Puesto</th>
              <th>Reconocimiento</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>1º</td><td>Trofeo y título de campeón</td></tr>
            <tr><td>2º</td><td>Elige el sitio de la comida</td></tr>
            <tr><td>3º</td><td>Mención en el canal</td></tr>
            <tr><td>Mejor de cada jornada</td><td>Café invitado</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        En una temporada larga, el{' '}
        <strong>reconocimiento por jornada</strong> es lo que evita que en
        noviembre ya solo jueguen cuatro. Un café invitado, elegir el sitio de la
        comida del viernes o simplemente salir nombrado en el canal funcionan
        igual. Engancha el reconocimiento, no el importe.
      </p>

      <h2>10. Mantener la participación en la recta final</h2>
      <p>
        A partir de la mitad del torneo, la mayoría ya sabe que no puede ganar.
        Ahí es donde se pierde la gente, y una porra con cuatro jugadores activos
        ya no da conversación. Lo que funciona:
      </p>
      <ul>
        <li>
          <strong>Reconocimiento por jornada</strong>, que da a cualquiera algo que celebrar
          esta semana aunque vaya último.
        </li>
        <li>
          <strong>Mini-clasificación del último mes</strong>, un torneo dentro del
          torneo que vuelve a poner a todos a cero.
        </li>
        <li>
          <strong>El farolillo rojo</strong>, pequeño y con gracia: quita
          el estigma de ir último.
        </li>
        <li>
          <strong>Un resumen corto los lunes</strong>: líder, mejor de la jornada
          y el fallo más llamativo. Dos líneas; si parece una newsletter, nadie la
          lee.
        </li>
      </ul>

      <h2>Errores típicos</h2>
      <ul>
        <li>Que las reglas vivan en la cabeza del organizador.</li>
        <li>Proponerla preguntando uno por uno, o en una reunión de equipo.</li>
        <li>Meter dinero de por medio entre compañeros.</li>
        <li>Usar el canal de trabajo para el pique y los avisos.</li>
        <li>Aceptar pronósticos tarde “por esta vez”.</li>
        <li>No tener escrito el desempate hasta que ya hay dos empatados.</li>
        <li>Improvisar qué pasa con un partido aplazado.</li>
        <li>Insistir en privado a quien no quiere jugar.</li>
        <li>Reconocer solo al ganador en un torneo de 38 jornadas.</li>
        <li>Dejar toda la gestión semanal en manos de una sola persona.</li>
      </ul>
      <p>
        Resumido en una frase: la porra de la oficina sale bien cuando apuntarse
        es fácil, salirse no cuesta nada y nadie tiene que sumar puntos a mano.
      </p>
    </GuiaShell>
  );
}
