import { requireUserApi } from '@/lib/permissions';
import { requireSaasEnabled } from '@/lib/saas/flags';
import {
  catalogIsFallback,
  curatedLeaguesFor,
  filterLeagues,
  listLeagues,
  popularLeagues,
} from '@/lib/saas/providers/espn';
import { isSportId } from '@/lib/saas/sports';

/**
 * GET /api/saas/leagues?q=liga — catálogo de ligas de ESPN para el wizard.
 *
 * Exige sesión: el catálogo es barato de servir pero no hay motivo para
 * dejarlo abierto a cualquiera. ESPN solo se llama desde el servidor.
 */
export const dynamic = 'force-dynamic';

const MAX_RESULTS = 40;

export async function GET(req: Request): Promise<Response> {
  const off = requireSaasEnabled();
  if (off) return off;

  const user = await requireUserApi(req);
  if (user instanceof Response) return user;

  const params = new URL(req.url).searchParams;
  const query = params.get('q') ?? '';
  const sportParam = params.get('sport');
  const sport = isSportId(sportParam) ? sportParam : 'soccer';

  // NFL, NBA…: lista corta y fija, sin depender de ESPN.
  if (sport !== 'soccer') {
    const matches = filterLeagues(curatedLeaguesFor(sport), query);
    return Response.json({ total: matches.length, leagues: matches, popular: true });
  }

  try {
    const all = await listLeagues();
    // Sin texto: las ligas más buscadas, para no enseñar un buscador vacío.
    const matches = query.trim() ? filterLeagues(all, query) : popularLeagues(all);
    return Response.json({
      total: matches.length,
      leagues: matches.slice(0, MAX_RESULTS),
      popular: !query.trim(),
      ...(catalogIsFallback()
        ? {
            warning:
              'El catálogo completo no responde ahora mismo: te enseñamos las ligas principales. Si no está la tuya, prueba en unos minutos o créala a mano.',
          }
        : {}),
    });
  } catch (e) {
    console.error('[saas/leagues] ESPN no responde:', e);
    // ESPN caído no debe romper el alta: el organizador siempre puede tirar
    // de modo manual o CSV.
    return Response.json(
      {
        total: 0,
        leagues: [],
        warning: 'El catálogo de ligas no está disponible ahora mismo. Puedes crear la competición a mano.',
      },
      { status: 200 },
    );
  }
}
