import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";
import { z } from "zod";

// Simple in-memory rate limiter per IP for dev
const rateMap = new Map();
function checkRate(ip: string, limit = 6, windowMs = 60_000) {
  const now = Date.now();
  const entry = rateMap.get(ip) || { count: 0, start: now };
  if (now - entry.start > windowMs) {
    entry.count = 1;
    entry.start = now;
  } else {
    entry.count += 1;
  }
  rateMap.set(ip, entry);
  return entry.count <= limit;
}

const TypingSchema = z.object({
  wpm: z.number().int().nonnegative(),
  accuracy: z.number().int().min(0).max(100),
  score: z.number().int().min(0).max(100),
  moduleName: z.string().min(1),
  passage: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!checkRate(request.ip || "unknown")) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  if (!session?.user?.email) {
    return NextResponse.json(
      { error: "Please sign in to save your typing result." },
      { status: 401 },
    );
  }

  const body = await request.json();
  const parse = TypingSchema.safeParse(body);
  if (!parse.success) {
    return NextResponse.json({ error: "Invalid typing payload." }, { status: 400 });
  }
  const { wpm, accuracy, score, moduleName, passage } = parse.data;
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });

  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const progress = await prisma.progress.create({
    data: {
      userId: user.id,
      wpm,
      accuracy,
      score,
    },
  });

  await prisma.leaderboardEntry.create({
    data: {
      userId: user.id,
      wpm,
      accuracy,
    },
  });

  return NextResponse.json({ progress });
}
