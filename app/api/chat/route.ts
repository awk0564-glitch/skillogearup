import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../lib/auth";
import { z } from "zod";

const rateMap = new Map();
function checkRate(ip: string, limit = 8, windowMs = 60_000) {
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

const ChatSchema = z.object({
  author: z.string().min(1),
  text: z.string().min(1).max(2000),
});

type Message = {
  id: number;
  author: string;
  text: string;
  time: string;
};

function getCoachReply(text: string) {
  const query = text.toLowerCase();

  if (query.includes("speed") && query.includes("accuracy")) {
    return "Focus on short practice sprints, then review each mistake carefully to keep accuracy high while increasing speed.";
  }
  if (query.includes("accuracy")) {
    return "Slow down for one or two sessions and concentrate on each letter. Accuracy gains will help your speed later.";
  }
  if (query.includes("speed")) {
    return "Try short, timed drills and relax your hands. Consistency will raise your words-per-minute without extra strain.";
  }
  if (query.includes("soft skills")) {
    return "Soft skills come from consistent practice, good posture, focus, and learning from every session.";
  }
  return "Great question! Keep practicing daily, and I’ll help you refine your drills and goals.";
}

export async function GET() {
  const messages = await prisma.chatMessage.findMany({
    orderBy: { createdAt: "asc" },
    take: 100,
    include: { user: true },
  });

  const out: Message[] = messages.map((m) => ({
    id: m.id,
    author: m.author,
    text: m.text,
    time: new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  }));

  return NextResponse.json({ messages: out });
}

export async function POST(request: NextRequest) {
  if (!checkRate(request.ip || "unknown")) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const session = await getServerSession(authOptions);
  const body = await request.json();
  const parse = ChatSchema.safeParse(body);
  if (!parse.success) {
    return NextResponse.json({ error: "Invalid chat payload." }, { status: 400 });
  }
  const { author, text } = parse.data;

  let userId: number | undefined = undefined;
  if (session?.user?.email) {
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (user) userId = user.id;
  }

  const userMessage = await prisma.chatMessage.create({
    data: {
      userId: userId ?? undefined,
      author,
      text,
    },
  });

  const coachText = getCoachReply(text);
  const coachMessage = await prisma.chatMessage.create({
    data: {
      author: "Coach",
      text: coachText,
    },
  });

  const out: Message[] = [userMessage, coachMessage].map((m) => ({
    id: m.id,
    author: m.author,
    text: m.text,
    time: new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  }));

  return NextResponse.json({ messages: out });
}
