import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { hash } from "bcryptjs";
import { z } from "zod";

const RegisterSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(100),
});

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parse = RegisterSchema.safeParse(body);
  if (!parse.success) {
    return NextResponse.json({ error: "Invalid registration data.", details: parse.error.format() }, { status: 400 });
  }

  const { name, email, password } = parse.data;

  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    return NextResponse.json({ error: "A user with that email already exists." }, { status: 400 });
  }

  const hashed = await hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashed,
    },
  });

  return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name } });
}
