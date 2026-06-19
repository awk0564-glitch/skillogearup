import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";

const sampleProgress = {
  accuracy: 93,
  softSkillScore: 87,
  progressRate: 74,
  academicGrowth: 82,
  lastUpdated: new Date().toISOString(),
};

export async function GET(_request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return NextResponse.json({ progress: sampleProgress });
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });

  if (!user) {
    return NextResponse.json({ progress: sampleProgress });
  }

  const latest = await prisma.progress.findFirst({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  if (!latest) {
    return NextResponse.json({ progress: sampleProgress });
  }

  return NextResponse.json({
    progress: {
      accuracy: latest.accuracy,
      softSkillScore: latest.score,
      progressRate: Math.min(100, Math.round((latest.wpm / 120) * 100)),
      academicGrowth: Math.min(100, latest.accuracy),
      lastUpdated: latest.createdAt.toISOString(),
    },
  });
}
