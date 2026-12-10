import Link from 'next/link';
import type { Metadata } from 'next';
import { GuiaShell } from '../GuiaShell';
import type { FaqItem } from '@/lib/seo';
import '../guias.css';

/**
 * Página objetivo de “polla futbolera” / “polla mundialista” — como se llama
 * la quiniela en Venezuela y Colombia. Sinónimo regional con mucha búsqueda y
 * poca competencia: cada uno es una puerta de entrada distinta al producto.
 */
const SLUG = 'polla-futbolera';
const DESCRIPTION =
  'Cómo armar una polla futbolera con tu grupo: reglas, puntos, desempates, partidos aplazados, premios sin apuestas y cómo organizarla cuando el grupo está en varios países.';

export const metadata: Metadata = {
  title: 'Polla futbolera: cómo armarla con tu grupo (guía + app gratis)',
  description: DESCRIPTION,
  keywords: [
    'polla futbolera', 'polla mundialista', 'como hacer una polla futbolera',
    'app para polla futbolera', 'polla de futbol', 'armar polla futbolera',
  ],
  alternates: { canonical: `/guias/${SLUG}` },
  openGraph: {
    title: 'Polla futbolera: cómo armarla con tu grupo',
    description: DESCRIPTION,
    type: 'article',
  },
};

const FAQ: FaqItem[] = [
  {
    q: '¿Qué es una polla futbolera?',
    a: 'Es un juego de pronósticos entre amigos, compañeros de trabajo o socios de un club: cada participante predice los marcadores de los partidos y suma puntos según acierte. Gana quien más puntos acumula. En otros países se llama quiniela, prode, penca o porra.',
  },
  {
    q: '¿Cómo se arma una polla futbolera paso a paso?',
    a: 'Define quién juega y qué se lleva el ganador, fija las reglas y los puntos antes del primer partido, recoge los pronósticos antes de que empiece cada juego y lleva la tabla actualizada. Con una app como QuinielaBOX los resultados, los puntos y la tabla se actualizan solos.',
  },
  {
    q: '¿Qué premio se pone en una polla?',
    a: 'Funciona mejor un premio simbólico que el grupo disfrute: un trofeo que pasa de mano en mano, la cena que invita el último, una camiseta o simplemente el título de campeón. Recomendamos no jugar dinero: una polla con apuestas puede estar regulada como juego de azar según el país, y además genera más discusiones que diversión.',
  },
  {
    q: '¿Cómo se organiza si los participantes están en varios países?',
    a: 'Cierra siempre los pronósticos al inicio de cada partido y nunca a una hora del día: así el cierre es el mismo instante para todos, vivan donde vivan. Si hay un premio físico, decide desde el principio cómo llega a quien vive lejos.',
  },
  {
    q: '¿Qué pasa si un partido se aplaza o se suspende?',
    a: 'Si se reprograma dentro de la misma fase del torneo, lo normal es mantener los pronósticos tal cual. Si se juega mucho después, conviene reabrirlos, porque entre tanto cambió el contexto. Y si no se juega nunca, se anula para todos y nadie suma. Escribe cuál de las tres aplica antes de que pase.',
  },
  {
    q: '¿Hay una app gratis para llevar la polla?',
    a: 'Sí. QuinielaBOX es gratis para grupos de hasta 15 jugadores: trae los resultados automáticamente, calcula los puntos y mantiene la tabla en vivo. La app no maneja dinero ni apuestas: es un juego de pronósticos por puntos.',
  },
];

export default function Page() {
  return (
    <GuiaShell
      eyebrow="Guía"
      title="Polla futbolera: cómo armarla con tu grupo"
      lede="Armar la polla es fácil. Que llegue viva hasta la última fecha, sin discusiones y sin que el organizador termine harto de un Excel, es otra cosa."
      slug={SLUG}
      description={DESCRIPTION}
      faq={FAQ}
    >
      <Link href="/guias" className="gu__back">
        ← Todas las guías
      </Link>

      <h2>Qué es una polla futbolera</h2>
      <p>
        Una <strong>polla futbolera</strong> es un juego de pronósticos: cada
        participante predice los marcadores de los partidos y suma puntos según
        lo que acierte. Al final, quien más puntos tiene se queda con el título
        de campeón (y el premio simbólico que el grupo haya acordado).
      </p>
      <p>
        Es lo mismo que en otros países llaman <strong>quiniela</strong> (México,
        España), <strong>prode</strong> (Argentina), <strong>penca</strong>{' '}
        (Uruguay) o <strong>porra</strong> (España). Cambia el nombre, no el
        juego.
      </p>
      <p>
        En Venezuela y Colombia la polla casi siempre nace en dos sitios: la
        oficina y la familia. Conviene saber cuál estás armando antes de
        escribir la primera regla.
      </p>
      <ul>
        <li>
          <strong>La polla de oficina</strong> es grande (20, 40, 80 personas),
          la gente se conoce poco y buena parte no ve fútbol. Necesita reglas
          simples, un premio sencillo y un sitio público donde ver la tabla.
        </li>
        <li>
          <strong>La polla de familia o del grupo de pana</strong> es pequeña
          (8 a 15) y lo más probable es que la mitad viva fuera del país.
          Aguanta reglas más finas, pero el reto es la distancia: coordinar
          horarios entre gente que está en tres países distintos.
        </li>
      </ul>

      <h2>Elige el torneo antes de elegir las reglas</h2>
      <p>
        El torneo manda: uno que se juega casi a diario y otro con parones de
        meses no se organizan igual, aunque los puntos sean los mismos.
      </p>
      <div className="gu__tableWrap">
        <table className="gu__table">
          <thead>
            <tr>
              <th>Torneo</th>
              <th>Ritmo</th>
              <th>Lo que se complica</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Liga BetPlay (Apertura y Clausura)</td>
              <td>Fecha cada semana, con cuadrangulares y final al cierre</td>
              <td>Sostener el interés tantas semanas, y los cambios de horario sobre la marcha</td>
            </tr>
            <tr>
              <td>Eliminatorias de Conmebol</td>
              <td>Fechas dobles separadas por meses</td>
              <td>El parón enfría el grupo: hay que reactivarlo cada vez</td>
            </tr>
            <tr>
              <td>Copa América</td>
              <td>Casi a diario durante unas semanas</td>
              <td>Los alargues y penales de la fase final: la regla de los 90 minutos tiene que estar clarísima</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Si es tu primera polla, empieza por un torneo corto: en unas
        eliminatorias o en una Copa América el grupo no tiene tiempo de
        aburrirse y tú no tienes tiempo de arrepentirte de una regla mal puesta.
        Para una liga completa conviene armarla con más cuidado, y ahí ayuda la{' '}
        <Link href="/guias/como-organizar-una-quiniela">guía general de cómo organizar una quiniela</Link>.
      </p>

      <h2>1. Define el grupo y el premio</h2>
      <p>
        Dos cosas antes que nada: cuánta gente juega y qué se lleva el ganador.
        Una polla entre amigos funciona con 8–15 personas; la de un club o una
        empresa, con 30–100.
      </p>
      <div className="gu__note">
        <p>
          <strong>Consejo:</strong> elige un premio simbólico que le haga gracia
          al grupo: un trofeo barato que pasa de campeón en campeón, la cena que
          invita el último o el derecho a elegir el próximo torneo. Lo que
          engancha es presumir en el chat, no el premio.
        </p>
      </div>
      <p>
        Un detalle que no suele preverse: <strong>el grupo crece solo</strong>.
        Si lo anuncias en el chat de la oficina, el mensaje se reenvía y
        aparecen primos y cuñados. Eso es bueno, pero pon un tope de
        participantes y una fecha de cierre de inscripciones, para que la tabla
        arranque con todos a la vez.
      </p>

      <h2>2. Escribe las reglas antes del primer partido</h2>
      <p>
        Casi todas las peleas de una polla vienen de reglas que nadie escribió.
        Deja claro desde el principio:
      </p>
      <ul>
        <li>
          <strong>Cuánto vale cada acierto.</strong> Lo estándar: 3 puntos por
          marcador exacto, 1 por acertar el ganador, 0 si fallas. Más opciones en
          la <Link href="/guias/sistemas-de-puntos">guía de sistemas de puntos</Link>.
        </li>
        <li>
          <strong>Hasta cuándo se puede pronosticar.</strong> Lo normal es cerrar
          al pitazo inicial de cada partido, no al inicio de la fecha. Dilo con
          esas palabras: si un partido de la fecha se juega el viernes y otro el
          domingo, alguien va a asumir que la fecha entera cerró el viernes y va
          a reclamar.
        </li>
        <li>
          <strong>Qué marcador cuenta</strong> si hay alargue o penales: casi
          siempre el de los 90 minutos. Un 1-1 que se va a penales se puntúa
          como 1-1, aunque el tablero diga 4-2. Parece obvio hasta la primera
          semifinal.
        </li>
        <li>
          <strong>Cómo se desempata</strong> si dos terminan con los mismos
          puntos.
        </li>
        <li>
          <strong>Qué premios hay</strong> y cuándo se entregan.
        </li>
        <li>
          <strong>Quién decide</strong> cuando pasa algo que las reglas no
          cubren. Suena autoritario darle la última palabra al organizador, pero
          la alternativa es un juicio de tres días en el chat del grupo.
        </li>
      </ul>

      <h2>El reglamento de desempates</h2>
      <p>
        En una polla de 40 personas con 3/1/0, los empates en lo alto de la tabla
        no son raros: son lo esperable. Un orden de criterios que funciona:
      </p>
      <ol>
        <li>Quien tenga más marcadores exactos.</li>
        <li>Quien tenga más ganadores acertados.</li>
        <li>
          Quien acertó el campeón del torneo, si pusiste pronóstico de campeón.
        </li>
        <li>
          Si siguen iguales, comparten el puesto. No es una derrota: es la
          salida más limpia.
        </li>
      </ol>
      <div className="gu__note">
        <p>
          <strong>Importante:</strong> no importa tanto qué criterio eliges como
          que esté escrito antes de empezar. Un desempate decidido cuando ya sabes
          quiénes están empatados siempre parece hecho a la medida de alguien, y
          con razón.
        </p>
      </div>
      <p>
        Un <strong>pronóstico de campeón</strong> que valga bastantes puntos (25,
        por ejemplo) y que se congele al empezar el torneo hace dos cosas a la
        vez: reduce los empates y mantiene la tabla abierta hasta la última
        fecha.
      </p>

      <h2>Partidos suspendidos, aplazados o cambiados de horario</h2>
      <p>
        Pasa más de lo que uno espera: lluvia, problemas de estadio, un cambio de
        calendario. Hay tres salidas y conviene elegir una antes de necesitarla:
      </p>
      <ul>
        <li>
          <strong>Se anula para todos</strong> y nadie suma. Simple, aunque el
          que tenía ese marcador clavado se va a quejar.
        </li>
        <li>
          <strong>Se mantiene el pronóstico</strong> para la nueva fecha. Es lo
          razonable cuando el partido se reprograma pocos días o semanas después.
        </li>
        <li>
          <strong>Se reabren los pronósticos</strong> si se juega mucho más
          tarde. Un juego recuperado dos meses después se juega en otro contexto
          —lesiones distintas, equipos ya clasificados—, y mantener el pronóstico
          viejo premia la suerte, no el criterio.
        </li>
      </ul>
      <p>
        Regla práctica que cubre casi todo: si se reprograma dentro de la misma
        fase, se mantiene el pronóstico; si se juega después de que esa fase
        terminó, se reabre; si no se juega nunca, se anula. Un cambio de horario
        no cambia nada: el cierre sigue siendo el pitazo inicial.
      </p>

      <h2>El que se suma tarde</h2>
      <p>
        Siempre hay alguien que se entera en la tercera fecha. Déjalo entrar
        —más gente es más ambiente—, pero no a una tabla que ya lleva
        puntos corriendo. Las tres formas que se usan:
      </p>
      <ul>
        <li>
          <strong>0 puntos</strong> en las fechas que se perdió. Lo más limpio
          y lo más común. Dile de frente que empieza en desventaja, para que no
          lo descubra en la tabla.
        </li>
        <li>
          <strong>Los puntos del último de la tabla</strong> en las fechas que
          se perdió. Más amable con el recién llegado; sirve en grupos pequeños
          y de confianza.
        </li>
        <li>
          <strong>Solo a la tabla por fecha</strong>, fuera de la general. Es la
          mejor opción en torneos cortos, donde perderse dos fechas ya es
          irrecuperable.
        </li>
      </ul>
      <p>
        Y pon un límite: pasada la mitad del torneo, no entra nadie más a la
        general. Si no, terminas con gente apuntada que ya no puede ganar y que
        deja de jugar a la semana.
      </p>

      <h2>3. Que sea un juego, no una apuesta</h2>
      <p>
        La polla funciona mejor cuando lo que está en juego es el orgullo. En
        cuanto entra dinero, cambian las conversaciones: aparecen las deudas,
        los que pagan tarde y las sospechas sobre quién lleva las cuentas. Y en
        muchos países una polla con apuestas puede considerarse juego de azar y
        estar regulada, así que mejor no complicarse.
      </p>

      <h3>Premios que funcionan sin poner dinero</h3>
      <ul>
        <li>
          <strong>Un trofeo itinerante</strong>: una copa barata, un balón
          firmado o cualquier objeto absurdo que pasa de campeón en campeón y
          sale en la foto de cada temporada.
        </li>
        <li>
          <strong>La cena o el café que invita el último</strong>. El castigo
          simpático mantiene jugando a los de abajo tanto como el premio a los
          de arriba.
        </li>
        <li>
          <strong>Privilegios dentro del grupo</strong>: elegir el próximo
          torneo, poner la foto del grupo durante una semana o decidir el
          sistema de puntos de la siguiente polla.
        </li>
      </ul>
      <div className="gu__note">
        <p>
          <strong>QuinielaBOX no gestiona dinero ni apuestas.</strong> La app
          lleva los pronósticos, los puntos y la tabla; es un juego entre
          amigos, gratis para grupos pequeños.
        </p>
      </div>

      <h2>Cuando el grupo está repartido entre varios países</h2>
      <p>
        Es lo normal en una polla venezolana o colombiana: parte del grupo en el
        país y el resto en Panamá, España, Estados Unidos o Chile. Dos
        detalles, y los dos se resuelven con una frase escrita a tiempo.
      </p>
      <p>
        <strong>El premio.</strong> Si es algo físico, decide desde el principio
        cómo llega a quien vive lejos: un envío, una foto con el trofeo en la
        próxima reunión o una videollamada de entrega. Si nadie lo decide, el
        campeón que vive fuera se queda sin su momento.
      </p>
      <p>
        <strong>Los horarios.</strong> Un partido a las 3 de la tarde en Bogotá
        es a las 9 de la noche en Madrid. Si el cierre es el pitazo inicial no
        hay problema: es el mismo instante para todos. El lío aparece cuando el
        cierre es una hora del día —&ldquo;me los mandan antes del
        mediodía&rdquo;—, porque el mediodía de quién. Cierra siempre por el
        inicio del partido, nunca por una hora.
      </p>

      <h2>4. Reconoce a más de uno para que nadie se desenganche</h2>
      <p>
        Si solo celebras al primero, a mitad de torneo la mitad del grupo deja
        de jugar porque ya no puede ganar. Un reparto de reconocimientos que
        funciona:
      </p>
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
            <tr><td>2º</td><td>Elige el próximo torneo</td></tr>
            <tr><td>3º</td><td>Mención de honor en el chat</td></tr>
            <tr><td>Último</td><td>Invita el café</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        Y añade un <strong>reconocimiento por fecha</strong> (el mejor de la
        jornada): así todos tienen algo que celebrar cada semana.
      </p>
      <p>
        En una polla de oficina de 40 personas o más, estira las menciones a
        cuatro o cinco puestos: quedar cuarto después de cuatro meses es un
        logro. Si el grupo es de ocho, al contrario: basta con el campeón y el
        último.
      </p>

      <h2>Mantener viva la polla en la recta final</h2>
      <p>
        El problema real de toda polla larga: llega un punto en que media tabla
        ya no puede ganar y deja de meter pronósticos. Lo que funciona:
      </p>
      <ul>
        <li>
          <strong>Mini-tabla de la segunda mitad.</strong> Una clasificación
          aparte que solo cuenta de una fecha en adelante, con su propio premio.
          Resucita al grupo cuando el líder ya saca mucha ventaja.
        </li>
        <li>
          <strong>Manda la tabla al chat después de cada fecha.</strong> Suena
          tonto y es lo que más engancha: si nadie ve la tabla, nadie juega.
        </li>
        <li>
          <strong>No castigues al que falla.</strong> Los puntos negativos
          espantan a la gente que entró por el ambiente y no por el fútbol, que
          es justo la que sostiene la polla de oficina.
        </li>
      </ul>

      <h2>5. No la lleves a mano</h2>
      <p>
        Aquí es donde mueren casi todas las pollas: el organizador termina
        copiando marcadores en una hoja, sumando puntos a mano y respondiendo
        “¿cómo voy?” por WhatsApp veinte veces. A la tercera fecha lo deja.
      </p>
      <p>
        Y con la hoja de cálculo pasan siempre tres cosas. Un error de dedo en un
        marcador que nadie detecta hasta tres fechas después y obliga a
        recalcular todo. El organizador también juega, así que ve los pronósticos
        de los demás antes del partido: no hace falta que haga nada raro, basta
        con que alguien lo insinúe. Y la tabla solo existe cuando el organizador
        tiene tiempo de actualizarla, que es cuando el grupo ya preguntó tres
        veces.
      </p>
      <p>
        Con una <Link href="/guias/aplicacion-para-quinielas">aplicación para quinielas</Link>{' '}
        los resultados entran solos, los puntos se calculan solos, los
        pronósticos quedan ocultos hasta el cierre y la tabla está siempre
        actualizada. Tú solo entregas el trofeo al final.
      </p>

      <h2>Errores típicos del organizador</h2>
      <ul>
        <li>Empezar sin reglas escritas.</li>
        <li>Aceptar pronósticos después de que empiece el partido, aunque sea una sola vez: ya es jurisprudencia.</li>
        <li>Meter dinero de por medio: convierte un juego entre amigos en una fuente de deudas y discusiones.</li>
        <li>Dejar el desempate sin escribir y decidirlo cuando ya hay empate.</li>
        <li>Cerrar los pronósticos a una hora del día con el grupo repartido en varios países.</li>
        <li>Reconocer solo al primer lugar en un torneo de meses.</li>
        <li>Dejar de publicar la tabla justo en la recta final.</li>
        <li>Llevar la tabla en Excel o por chat.</li>
      </ul>
    </GuiaShell>
  );
}
