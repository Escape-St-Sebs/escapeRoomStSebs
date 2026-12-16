import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";

export interface LeaderboardPlayer {
  rank: number;
  name: string;
  solved: number;
  /** When the player reached their current solve count (tie breaker) */
  lastSolvedAt: Date | null;
}

export interface LeaderboardFirstSolve {
  lockTitle: string;
  victoryLock: boolean;
  pathName: string;
  pathColor: string;
  name: string;
  solvedAt: Date;
}

export const leaderboardRouter = createTRPCRouter({
  getLeaderboard: publicProcedure.query(
    async ({
      ctx,
    }): Promise<
      | { enabled: false }
      | {
          enabled: true;
          totalLocks: number;
          players: LeaderboardPlayer[];
          firstSolves: LeaderboardFirstSolve[];
        }
    > => {
      const siteOptions = await ctx.db.siteOptions.findFirst({
        select: { leaderboardEnabled: true },
      });
      if (!siteOptions?.leaderboardEnabled) {
        return { enabled: false };
      }

      const [totalLocks, users, solves] = await Promise.all([
        ctx.db.lock.count(),
        ctx.db.user.findMany({
          where: { role: { not: "ADMIN" } },
          select: {
            name: true,
            lastSolvedAt: true,
            _count: { select: { unlockedLocks: true } },
            lockSolves: {
              select: { solvedAt: true },
              orderBy: { solvedAt: "desc" },
              take: 1,
            },
          },
        }),
        // Earliest solve of each lock by a non-admin player
        ctx.db.lockSolve.findMany({
          where: { user: { role: { not: "ADMIN" } } },
          orderBy: { solvedAt: "asc" },
          distinct: ["lockId"],
          select: {
            solvedAt: true,
            user: { select: { name: true } },
            lock: {
              select: {
                title: true,
                victoryLock: true,
                Path: { select: { name: true, color: true } },
              },
            },
          },
        }),
      ]);

      // Most solved first; on a tie, whoever got there first wins
      const sorted = users
        .map((u) => ({
          name: u.name,
          solved: u._count.unlockedLocks,
          // Admin-set / tracked time first, else the newest recorded solve
          lastSolvedAt: u.lastSolvedAt ?? u.lockSolves[0]?.solvedAt ?? null,
        }))
        .filter((u) => u.solved > 0)
        .sort((a, b) => {
          if (a.solved !== b.solved) return b.solved - a.solved;
          const aTime = a.lastSolvedAt?.getTime() ?? Infinity;
          const bTime = b.lastSolvedAt?.getTime() ?? Infinity;
          if (aTime !== bTime) return aTime - bTime;
          return a.name.localeCompare(b.name);
        });

      const players: LeaderboardPlayer[] = sorted.map((p, i) => ({
        ...p,
        rank: i + 1,
      }));

      return {
        enabled: true,
        totalLocks,
        players,
        firstSolves: solves
          .map((s) => ({
            lockTitle: s.lock.title,
            victoryLock: s.lock.victoryLock,
            pathName: s.lock.Path?.name ?? "No Path",
            pathColor: s.lock.Path?.color ?? "gray",
            name: s.user.name,
            solvedAt: s.solvedAt,
          }))
          .sort((a, b) => a.solvedAt.getTime() - b.solvedAt.getTime()),
      };
    },
  ),
});
