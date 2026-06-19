const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.user.findUnique({ where: { email: "student@speedtyper.local" } });

  if (!existing) {
    const hashed = await bcrypt.hash("speed123", 10);
    const user = await prisma.user.create({
      data: {
        name: "Student",
        email: "student@speedtyper.local",
        password: hashed,
      },
    });

    await prisma.progress.createMany({
      data: [
        { userId: user.id, wpm: 88, accuracy: 94, score: 86 },
        { userId: user.id, wpm: 92, accuracy: 96, score: 90 },
        { userId: user.id, wpm: 85, accuracy: 91, score: 84 },
      ],
    });

    await prisma.leaderboardEntry.createMany({
      data: [
        { userId: user.id, wpm: 92, accuracy: 96 },
        { userId: user.id, wpm: 88, accuracy: 94 },
      ],
    });

    await prisma.chatMessage.createMany({
      data: [
        { userId: user.id, author: "Coach", text: "Welcome to SpeedTyper—start with a short drill and focus on precision." },
        { userId: user.id, author: "Student", text: "Can I improve speed while keeping accuracy high?" },
        { userId: user.id, author: "Coach", text: "Yes, practice short bursts and review every mistake after each session." },
      ],
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });