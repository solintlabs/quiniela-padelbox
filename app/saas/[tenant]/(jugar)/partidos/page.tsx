import { describeScoring, scoringOf } from '@/lib/saas/scoring';
import { loadTenantPlayer, loadActiveCompetition, loadFixtureVMs, loadGameInfo } from '@/lib/saas/playerView';
import { TenantFixtures } from '../../TenantFixtures';
import { PendingBanner, NoCompetition } from '../../PlayerBits';

export const dynamic = 'force-dynamic';

/** Todos los partidos de la competición, con los pronósticos del jugador. */
export default async function PartidosPage({ params }: { params: { tenant: string } }) {
  const { tenant, membershipId, memberSince, isAdmin, hasPaid, canPredict } = await loadTenantPlayer(
    params.tenant,
  );
  const competition = await loadActiveCompetition(tenant.id);
  if (!competition) return <NoCompetition slug={tenant.slug} isAdmin={isAdmin} />;

  const [fixtures, game] = await Promise.all([
    loadFixtureVMs(tenant.id, competition, membershipId, 60),
    loadGameInfo(competition, membershipId, memberSince),
  ]);

  return (
    <div className="space-y-4">
      {!hasPaid && <PendingBanner entryFee={tenant.entryFee} />}

      <div className="flex items-baseline justify-between gap-3 flex-wrap">
        <h2 className="font-display text-xl">{competition.name}</h2>
        <ul className="flex flex-wrap gap-1.5">
          {describeScoring(scoringOf(competition)).map((line) => (
            <li key={line} className="text-[11px] rounded-full border border-line px-2 py-0.5 text-muted">
              {line}
            </li>
          ))}
        </ul>
      </div>

      <TenantFixtures slug={tenant.slug} canPredict={canPredict} fixtures={fixtures} game={game} />
    </div>
  );
}
