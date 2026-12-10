import Link from 'next/link';
import type { Metadata } from 'next';
import { GuiaShell } from '../GuiaShell';
import type { FaqItem } from '@/lib/seo';
import '../guias.css';

export const metadata: Metadata = {
  title: 'Cómo organizar una quiniela de fútbol paso a paso',
  description:
    'Guía completa para organizar una quiniela de fútbol: qué torneo elegir, cuánta gente, qué premio poner sin apuestas, cómo redactar el reglamento, el cierre de pronósticos, desempates y partidos aplazados.',
  alternates: { canonical: '/guias/como-organizar-una-quiniela' },
  openGraph: {
    title: 'Cómo organizar una quiniela de fútbol paso a paso',
    description:
      'Grupo, reglas, cierre de pronósticos, desempates y premios. El guion completo para que tu quiniela no se caiga a medio torneo.',
    type: 'article',
  },
};

const FAQ: FaqItem[] = [
  {
    q: '¿Cuántas personas hacen falta para montar una quiniela?',
    a: 'Con 5 ya se puede jugar, pero por debajo de 8 la clasificación se decide muy pronto. El rango más cómodo entre amigos es 10–20 personas: hay movimiento en la tabla y todo el mundo se conoce. Por encima de 40 conviene reconocer a más puestos y dejar de llevar la tabla a mano.',
  },
  {
    q: '¿Cuándo deben cerrar los pronósticos?',
    a: 'Lo habitual es al pitido inicial de cada partido, y lo más seguro es unos minutos antes. El cierre tiene que ser automático o verificable: si depende de que el organizador recoja mensajes, siempre aparece alguien que jura haber enviado el pronóstico a tiempo. Es la regla que más discusiones evita.',
  },
  {
    q: '¿Qué pasa si un partido se aplaza o se suspende?',
    a: 'Decídelo por escrito antes de empezar. La opción más limpia: si se juega en otra fecha, los pronósticos siguen válidos y se puntúa cuando se dispute; si se suspende y se reanuda, cuenta el resultado oficial final; si no se juega nunca, se anula y no suma a nadie. Lo que no funciona es improvisarlo cuando ya hay alguien beneficiado.',
  },
  {
    q: '¿Hace falta poner dinero para jugar una quiniela?',
    a: 'No, y es mejor no hacerlo. Una quiniela entre amigos funciona igual de bien con un premio simbólico: un trofeo que pasa de mano en mano, la cena que paga el último o el título de campeón. Jugar dinero convierte al organizador en cobrador y, según el país, puede estar regulado como juego de azar.',
  },
  {
    q: '¿Quién gana si hay empate a puntos?',
    a: 'Primero aplica los criterios de desempate que fijaste, normalmente más marcadores exactos acertados y después otro criterio objetivo. Si agotados todos el empate persiste, lo razonable es que los implicados compartan el puesto. Ese orden debe estar escrito antes de que empiece el torneo.',
  },
  {
    q: '¿Puede entrar alguien cuando la quiniela ya ha empezado?',
    a: 'Sí, si lo decides de antemano. Lo habitual es permitir entrar hasta una fecha límite con 0 puntos en los partidos ya jugados. Pasada esa fecha, lo sano es apuntarlo a la siguiente edición.',
  },
];

export default function Page() {
  return (
    <GuiaShell
      eyebrow="Guía"
      title="Cómo organizar una quiniela de fútbol paso a paso"
      lede="Organizar una quiniela es fácil; que aguante hasta la final, no tanto. Esto es lo que marca la diferencia."
      slug="como-organizar-una-quiniela"
      description="Guía paso a paso para organizar una quiniela de fútbol: torneo, grupo, premios, reglamento, cierre de pronósticos y desempates."
      faq={FAQ}
    >
      <Link href="/guias" className="gu__back">
        ← Todas las guías
      </Link>

      <p>
        Una quiniela se monta en diez minutos y se abandona en tres semanas. Casi
        nunca falla por el fútbol: falla porque nadie decidió qué pasa cuando dos
        van empatados, porque el organizador se cansó de copiar resultados a mano o
        porque a la tercera jornada la mitad del grupo ya no podía ganar. Estas son
        todas las decisiones, en el orden en que conviene tomarlas.
      </p>

      <h2>1. Elige el torneo según cuánto quieres que dure</h2>
      <p>
        Es la primera decisión y la que condiciona todo lo demás: marca cuántos
        partidos hay que pronosticar y cuánto tiempo aguanta la atención del grupo.
      </p>
      <div className="gu__tableWrap">
        <table className="gu__table">
          <thead>
            <tr>
              <th>Torneo</th>
              <th>Cuánto dura</th>
              <th>Partidos</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Una jornada suelta de liga</td>
              <td>Un fin de semana</td>
              <td>10</td>
            </tr>
            <tr>
              <td>Fase final de copa (de cuartos a la final)</td>
              <td>3–4 semanas</td>
              <td>7</td>
            </tr>
            <tr>
              <td>Mundial 2026</td>
              <td>Un mes</td>
              <td>104</td>
            </tr>
            <tr>
              <td>Una liga completa</td>
              <td>De agosto a mayo</td>
              <td>38 jornadas</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        <strong>Si es tu primera quiniela, empieza corta.</strong> Una jornada
        suelta o una fase final te deja ver cómo responde el grupo y qué reglas se
        te han quedado cojas, sin comprometer a nadie nueve meses.
      </p>
      <p>
        En un torneo corto e intenso todo el mundo está pendiente del fútbol
        igualmente y casi nadie se olvida de jugar; lo complicado es el ritmo de
        cierres encadenados (la{' '}
        <Link href="/guias/quiniela-mundial-2026">
          guía del Mundial 2026
        </Link>{' '}
        entra en las reglas del formato de 48 selecciones). En una liga completa
        nadie se emociona en la jornada 14: lo que sostiene el grupo son las
        clasificaciones intermedias y los recordatorios, como detalla la{' '}
        <Link href="/guias/quiniela-de-laliga">guía de la quiniela de LaLiga</Link>.
      </p>
      <div className="gu__note">
        <p>
          <strong>Error frecuente:</strong> mezclar liga, copa y Champions para
          tener más partidos. Acaba en calendarios solapados, partidos que cambian
          de fecha y participantes que no siguen la mitad de los equipos. Una
          competición por quiniela.
        </p>
      </div>

      <h2>2. Decide quién juega y qué se lleva el ganador</h2>
      <p>
        Antes de nada, dos cosas: <strong>cuánta gente</strong> y{' '}
        <strong>qué premio</strong>. Una quiniela de amigos funciona con 8–15
        personas; la de un club, con 30–100.
      </p>
      <p>
        Sobre el premio, el error típico es pensar que tiene que ser dinero. Lo
        que engancha a la gente es ganar delante de los demás: un trofeo que pasa
        de campeón en campeón, la cena que paga el último o el derecho a elegir el
        próximo torneo funcionan igual de bien y no convierten al organizador en
        cobrador. Además, una quiniela con apuestas puede estar regulada como
        juego de azar según el país.
      </p>
      <div className="gu__note">
        <p>
          <strong>Regla práctica:</strong> un premio simbólico, gratis para
          entrar. Ahí es donde se apunta todo el mundo.
        </p>
      </div>

      <h3>Qué cambia según el tamaño del grupo</h3>
      <ul>
        <li>
          <strong>Menos de 8.</strong> El ganador se ve venir a media competición.
          Si no puedes juntar más gente, acorta el torneo: en siete partidos
          cualquiera gana.
        </li>
        <li>
          <strong>10 a 20.</strong> El punto dulce. Basta reconocer dos o tres puestos
          y la comunicación cabe en un grupo de mensajería.
        </li>
        <li>
          <strong>20 a 50.</strong> Ya no todos se conocen y la clasificación pública
          pasa a ser el motor. Aquí hace falta una tabla por jornada: con 40 personas,
          treinta y cinco saben en diciembre que no van a ganar la general.
        </li>
        <li>
          <strong>Más de 50.</strong> Llevarlo a mano deja de ser viable, y necesitas
          a alguien más que pueda responder dudas o todo se para cuando te
          vas de vacaciones.
        </li>
      </ul>
      <p>
        Cuanta más gente, además, más empates a puntos: con 60 participantes y un
        sistema de 3/1/0 es normal acabar con tres o cuatro personas empatadas
        arriba. Si vas a ser grande, el desempate deja de ser un formalismo.
      </p>

      <h2>3. Fija las reglas ANTES de que empiece</h2>
      <p>
        Casi todas las discusiones de una quiniela vienen de reglas que no se
        escribieron. Deja por escrito, antes del primer partido:
      </p>
      <ul>
        <li>
          <strong>Cuánto vale cada acierto</strong> (ver la{' '}
          <Link href="/guias/sistemas-de-puntos">guía de sistemas de puntos</Link>).
        </li>
        <li>
          <strong>Cuándo cierran los pronósticos.</strong> Lo normal: al empezar el
          partido, o unos minutos antes. Sin cierre automático, siempre aparece
          alguien que “ya lo tenía pensado”.
        </li>
        <li>
          <strong>Qué marcador cuenta</strong> en eliminatorias: lo habitual es el
          resultado a los 90 minutos, sin prórroga ni penales.
        </li>
        <li>
          <strong>Cómo se desempata</strong> la clasificación final.
        </li>
        <li>
          <strong>Qué premios hay</strong> y quién los recibe.
        </li>
      </ul>

      <h3>El reglamento: lo que no puede faltar</h3>
      <p>
        No hace falta un documento legal. Un mensaje fijado en el grupo con estos
        nueve puntos resueltos cubre casi todo lo discutible:
      </p>
      <ol>
        <li>
          <strong>Qué se pronostica:</strong> marcador exacto (2-1) o solo el signo.
          El marcador da más matices; el signo es más fácil para grupos poco
          futboleros.
        </li>
        <li>
          <strong>Puntuación exacta, con un ejemplo numérico al lado.</strong> Un
          ejemplo evita más dudas que tres párrafos.
        </li>
        <li>
          <strong>Hora de cierre</strong> y qué pasa si no envías pronóstico (lo
          habitual: 0 puntos en ese partido).
        </li>
        <li>
          <strong>Prórroga y penales:</strong> a los 90 minutos salvo que digas lo
          contrario.
        </li>
        <li>
          <strong>Partidos aplazados o suspendidos.</strong>
        </li>
        <li>
          <strong>Criterios de desempate, en orden.</strong>
        </li>
        <li>
          <strong>Premios y reconocimientos</strong>, por puesto y por jornada.
        </li>
        <li>
          <strong>Fecha límite para apuntarse</strong> y condiciones de quien entra
          tarde.
        </li>
        <li>
          <strong>Quién decide</strong> si pasa algo no previsto. El grupo tiene que
          saber de antemano quién tiene la última palabra.
        </li>
      </ol>
      <div className="gu__note">
        <p>
          El reglamento no se cambia con el torneo empezado, y nunca a mitad de
          jornada. Si detectas un agujero, anótalo y arréglalo en la siguiente
          edición: cambiar una regla cuando ya se sabe a quién beneficia es la forma
          más rápida de reventar el grupo.
        </p>
      </div>

      <h2>4. El cierre de pronósticos: la regla que más discusiones evita</h2>
      <p>
        Si solo te vas a tomar en serio una regla, que sea esta. Un pronóstico
        enviado después del pitido inicial no es un pronóstico, y uno enviado
        después de un gol es directamente otro juego. Tres opciones, de peor a
        mejor:
      </p>
      <ul>
        <li>
          <strong>Por confianza</strong> (“mándame el tuyo antes de que empiece”).
          Depende de que nadie mienta y de que tú recuerdes a qué hora llegó cada
          mensaje.
        </li>
        <li>
          <strong>Manual, cerrado por ti.</strong> Te obliga a estar disponible a la
          hora exacta de cada partido. Con tres partidos un sábado, eso es la tarde
          entera pendiente del móvil; y una sola vez que se te pase es una
          discusión.
        </li>
        <li>
          <strong>Automático.</strong> Los pronósticos se bloquean solos y nadie
          arbitra nada. Es lo que hace cualquier{' '}
          <Link href="/guias/aplicacion-para-quinielas">
            aplicación para quinielas
          </Link>{' '}
          y la razón principal para usar una.
        </li>
      </ul>
      <p>
        Sobre el margen: cerrar justo al pitido inicial es lo intuitivo, pero un
        cierre 5–15 minutos antes es más limpio y evita el caso del que envía el
        pronóstico con el partido rodando porque su móvil iba atrasado.
      </p>
      <p>
        Caso límite que conviene tener resuelto: <strong>el partido que se
        adelanta</strong>. Si una hora de inicio cambia, el cierre cambia con ella y
        alguien se queda sin pronosticar. Avisa en cuanto lo sepas; si no te diste
        cuenta a tiempo, es más justo anular ese partido para todos que puntuarlo
        con la mitad del grupo fuera.
      </p>

      <h2>5. Elige cómo desempatar (esto se olvida siempre)</h2>
      <p>
        Dos personas empatadas a puntos en la última jornada es más común de lo que
        parece. El criterio más aceptado es:
      </p>
      <ol>
        <li>Más puntos.</li>
        <li>Más marcadores exactos acertados.</li>
        <li>Quien se apuntó antes (o un partido de desempate acordado).</li>
      </ol>
      <p>
        Lo importante no es cuál elijas, sino que esté decidido antes de que
        empiece el torneo.
      </p>
      <p>
        Si quieres un tercer criterio con más gracia que el orden de inscripción,
        funcionan bien los que son objetivos y comprobables: menos jornadas sin
        pronosticar, mejor puntuación en la última jornada, o un pronóstico de
        desempate pedido al principio y guardado cerrado (el total de goles de la
        final, por ejemplo). Lo que hay que evitar son criterios interpretables:
        “quien lo haya hecho mejor en los partidos importantes” no es un criterio,
        es una discusión con otro nombre. Y ten un plan para el empate que sobrevive
        a todo: los implicados comparten el puesto. Poco épico, pero
        indiscutible.
      </p>

      <h2>6. Partidos aplazados, suspendidos y resultados cambiados</h2>
      <p>
        En una liga completa va a pasar seguro. Decide ahora, no cuando ocurra:
      </p>
      <ul>
        <li>
          <strong>Aplazado a otra fecha.</strong> Lo más aceptado: los pronósticos
          se mantienen tal cual y se puntúa el día que se juegue. Reabrirlos es más
          justo en teoría, pero obliga a avisar a todos otra vez.
        </li>
        <li>
          <strong>Suspendido y reanudado.</strong> Cuenta el resultado oficial final,
          no el que había cuando se paró.
        </li>
        <li>
          <strong>No se juega nunca.</strong> Se anula: no suma ni resta a nadie.
          Dejarlo como 0-0 sería regalar puntos por un resultado que no existió.
        </li>
        <li>
          <strong>Resultado cambiado por la federación</strong> (alineación
          indebida, sanción). Cuenta lo que pasó en el campo: es lo que todo el
          mundo vio.
        </li>
      </ul>
      <p>
        Comunica cualquiera de estos casos en el momento y en el mismo sitio donde
        publicas la clasificación. Que un cambio aparezca sin explicación en la
        tabla es peor que el cambio en sí.
      </p>

      <h2>7. El que se apunta tarde</h2>
      <p>
        Siempre hay alguien que se entera cuando ya han pasado dos jornadas. Es
        buena señal, pero mal gestionado molesta a los que llevan jugando desde el principio. Lo que
        funciona:
      </p>
      <ul>
        <li>
          <strong>Fecha límite anunciada desde el principio</strong> (“se puede
          entrar hasta la jornada 3”).
        </li>
        <li>
          <strong>Mismas reglas que todos.</strong> Sin excepciones ni bonus de
          bienvenida.
        </li>
        <li>
          <strong>Cero puntos en los partidos ya jugados.</strong> Entra con
          desventaja y lo sabe; si gana desde ahí, mejor historia.
        </li>
      </ul>
      <p>
        Lo que no funciona: dejarle pronosticar partidos ya disputados o darle
        una “media de puntos” de las jornadas perdidas. Lo primero es
        tramposo y lo demás te lo recordarán hasta el final. Pasada la fecha límite
        la respuesta es sencilla: apuntado para la siguiente. Una quiniela a la que
        se puede entrar en la jornada 30 no tiene clasificación, tiene lista de
        asistentes.
      </p>

      <h2>8. Que sea un juego, no una apuesta</h2>
      <p>
        Una quiniela entre amigos dura años cuando lo que está en juego es el
        orgullo. En cuanto entra dinero, el organizador pasa a ser cobrador:
        listas de quién ha pagado, transferencias sin concepto, el que paga tarde
        y la sospecha de que alguien lleva mal las cuentas. Y en España, por
        ejemplo, “quiniela” es además el nombre de una lotería oficial: un juego
        privado con apuestas puede entrar en terreno regulado.
      </p>
      <p>
        Premios que funcionan igual de bien sin mover un euro:
      </p>
      <ul>
        <li>
          <strong>Un trofeo itinerante.</strong> Una copa barata o un objeto
          absurdo que pasa de campeón en campeón y sale en la foto de cada
          edición.
        </li>
        <li>
          <strong>La comida, la cena o el café que paga el último.</strong> El
          castigo simpático mantiene jugando a los de abajo.
        </li>
        <li>
          <strong>Privilegios dentro del grupo:</strong> elegir el próximo
          torneo, el sistema de puntos de la siguiente edición o la foto del
          grupo durante una semana.
        </li>
      </ul>
      <div className="gu__note">
        <p>
          QuinielaBOX no gestiona dinero ni apuestas: lleva los pronósticos, los
          puntos y la clasificación.
        </p>
      </div>

      <h2>9. Reconoce a varios puestos para que la gente siga jugando</h2>
      <p>
        Si solo celebras al primero, a media temporada la mitad se desengancha
        porque ya no puede ganar. Reconoce varios tramos:
      </p>
      <div className="gu__tableWrap">
        <table className="gu__table">
          <thead>
            <tr>
              <th>Puesto</th>
              <th>Reconocimiento habitual</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1º</td>
              <td>Trofeo y título de campeón</td>
            </tr>
            <tr>
              <td>2º</td>
              <td>Elige el próximo torneo</td>
            </tr>
            <tr>
              <td>3º</td>
              <td>Mención de honor</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Un truco que funciona muy bien: un{' '}
        <strong>reconocimiento por jornada</strong> (mejor pronóstico de la
        semana). Da a todos algo que celebrar aunque vayan últimos. En un torneo
        corto basta con anunciarlo en el chat; en una liga de nueve meses es lo
        único que mantiene vivo a quien ya no pelea el primer puesto. Si el grupo
        pasa de cuarenta personas, añade un cuarto y un quinto puesto.
      </p>
      <p>
        En una oficina o un club funcionan las consumiciones o una camiseta. La{' '}
        <Link href="/guias/porra-de-futbol-oficina">
          guía de la porra de oficina
        </Link>{' '}
        entra más a fondo en este tipo de premios. Y hay uno que cuesta cero y
        vale mucho: el <strong>farolillo rojo</strong>. Nombrar al último da tanta
        conversación como nombrar al primero, y le da un motivo para seguir jugando
        a quien ya no tiene ninguno.
      </p>

      <h2>10. La comunicación del día a día</h2>
      <p>
        Esta es la razón número uno por la que una quiniela muere: la gente se olvida
        de pronosticar, deja de sumar puntos y abandona. Manda un aviso antes de que
        cierren los partidos, o usa una herramienta que lo haga sola. Hay tres
        preguntas que conviene contestar el primer día:
      </p>
      <ul>
        <li>
          <strong>¿Dónde se ve la clasificación?</strong> Un sitio y solo uno, con el
          enlace fijado. Si la tabla vive en una hoja que tú actualizas y envías como
          imagen, estás creando trabajo para ti y versiones antiguas circulando para
          los demás.
        </li>
        <li>
          <strong>¿Cada cuánto se actualiza?</strong> Di una regla y cúmplela: “el
          lunes” o “en cuanto termina la jornada”. La falta de puntualidad genera más
          mensajes de “¿cómo voy?” que la propia curiosidad.
        </li>
        <li>
          <strong>¿Quién avisa, y cuándo?</strong> Un recordatorio antes de cada
          cierre es suficiente. Dos al día y la gente silencia el grupo, que es lo
          contrario de lo que quieres.
        </li>
      </ul>
      <p>
        Formato que funciona para el mensaje semanal: top 3, mejor de la jornada, un
        dato con gracia y el recordatorio del siguiente cierre. Cuatro líneas. Las
        clasificaciones largas pegadas en el chat no las lee nadie.
      </p>
      <div className="gu__note">
        <p>
          <strong>Lo que no debes hacer:</strong> comentar los pronósticos de los
          demás antes del cierre. Si alguien ve lo que ha puesto el líder, la
          quiniela deja de ser de pronósticos y pasa a ser de copiar.
        </p>
      </div>

      <h2>11. Cerrar el torneo y celebrar</h2>
      <p>
        El cierre se improvisa casi siempre, y es el momento del que la gente se
        acuerda cuando decide si se apunta a la siguiente.
      </p>
      <ol>
        <li>
          <strong>Publica la clasificación final como provisional</strong> y da 24 o
          48 horas para revisar errores. Si hay un partido mal puntuado, es ahora;
          después de la entrega de premios ya no se arregla.
        </li>
        <li>
          <strong>Confirma la tabla y celebra rápido.</strong> Un organizador que tarda
          dos semanas en entregar el trofeo pierde la mitad del grupo para la siguiente
          edición.
        </li>
        <li>
          <strong>Haz el repaso.</strong> Qué regla se quedó corta, qué partido dio
          problemas, cuánta gente dejó de jugar y cuándo. Cinco minutos de notas y
          tienes el reglamento de la próxima resuelto.
        </li>
      </ol>
      <p>
        Y el mejor momento para lanzar la siguiente es justo ahí, con el ganador
        recién anunciado y el grupo todavía hablando del tema.
      </p>

      <h2>Checklist del organizador</h2>
      <p>Antes del primer partido deberías poder marcar todo esto:</p>
      <ul>
        <li>Torneo elegido y fecha de inicio conocida por todos.</li>
        <li>Lista de participantes con fecha límite de inscripción.</li>
        <li>Premio simbólico decidido y anunciado.</li>
        <li>Reglamento publicado donde todos lo vean (los nueve puntos del paso 3).</li>
        <li>Sistema de puntos con un ejemplo numérico.</li>
        <li>Hora de cierre definida y, a ser posible, automática.</li>
        <li>Criterios de desempate en orden.</li>
        <li>Reconocimientos por puesto y por jornada.</li>
        <li>Qué pasa con aplazados, suspendidos y partidos no jugados.</li>
        <li>Sitio donde vive la clasificación y día en que se actualiza.</li>
        <li>Alguien designado para decidir lo imprevisto.</li>
      </ul>

      <h2>Errores que se repiten</h2>
      <ul>
        <li>Empezar sin las reglas escritas.</li>
        <li>Llevar los pronósticos a mano en una hoja de cálculo o por chat.</li>
        <li>No cerrar los pronósticos a tiempo.</li>
        <li>Reconocer solo al ganador.</li>
        <li>Meter dinero de por medio.</li>
        <li>Cambiar una regla con el torneo empezado.</li>
        <li>Elegir un torneo de nueve meses para la primera quiniela del grupo.</li>
        <li>Tardar en entregar el premio final.</li>
      </ul>

      <h2>La misma quiniela, otros nombres</h2>
      <p>
        Todo lo anterior vale igual sea cual sea el nombre que le dé tu grupo. Si
        buscas la versión escrita con el vocabulario de tu país:{' '}
        <Link href="/guias/penca-de-futbol">penca</Link> en Uruguay,{' '}
        <Link href="/guias/polla-futbolera">polla futbolera</Link> en Venezuela y
        Colombia, <Link href="/guias/prode-como-armarlo">prode</Link> en Argentina y{' '}
        <Link href="/guias/porra-de-futbol-oficina">porra</Link> en España.
      </p>
      <p>
        Y si lo que te preocupa es el trabajo semanal (copiar resultados, sumar
        puntos, mantener la tabla y contestar “¿cómo voy?”), eso es exactamente lo
        que resuelve una{' '}
        <Link href="/guias/aplicacion-para-quinielas">
          aplicación para quinielas
        </Link>
        : tú decides las reglas y entregas el trofeo, el resto va solo.
      </p>
    </GuiaShell>
  );
}
