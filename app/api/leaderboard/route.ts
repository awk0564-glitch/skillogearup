import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";

const fallbackLeaderboard = [
  { position: 1, name: "Ariana", wpm: 96, accuracy: 99 },
  { position: 2, name: "Daniel", wpm: 88, accuracy: 97 },
  { position: 3, name: "Priya", wpm: 84, accuracy: 95 },
  { position: 4, name: "Kofi", wpm: 79, accuracy: 93 },
  { position: 5, name: "Lina", wpm: 75, accuracy: 92 },
];

export async function GET(_request: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ leaderboard: fallbackLeaderboard });
  }

  const session = await getServerSession(authOptions);
  const userEmail = session?.user?.email;

  const entries = await prisma.leaderboardEntry.findMany({
    orderBy: { wpm: "desc" },
    take: 10,
    include: { user: true },
  });

  const leaderboard = entries.map((entry, index) => ({
    position: index + 1,
    name: entry.user.name,
    wpm: entry.wpm,
    accuracy: entry.accuracy,
  }));

  const response: { leaderboard: typeof leaderboard; yourRank?: number } = { leaderboard };

  if (userEmail) {
    const user = await prisma.user.findUnique({ where: { email: userEmail } });
    if (user) {
      const allEntries = await prisma.leaderboardEntry.findMany({
        where: { userId: user.id },
        orderBy: { wpm: "desc" },
      });
      if (allEntries.length > 0) {
        response.yourRank = await prisma.leaderboardEntry.count({
          where: { wpm: { gt: allEntries[0].wpm } },
        });
        response.yourRank += 1;
      }
    }
  }

  return NextResponse.json(response);
}
