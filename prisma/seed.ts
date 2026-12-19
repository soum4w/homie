import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set in environment.");
}

const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL ?? "admin@homie.local")
    .trim()
    .toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? "Admin12345!";

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      role: "ADMIN",
      isBanned: false,
      bannedUntil: null,
    },
    create: {
      email,
      passwordHash,
      role: "ADMIN",
      name: "Homie Admin",
      onboardingCompleted: true,
      isVisible: false,
      city: "HQ",
      livingStatus: "LOOKING_TO_MOVE_IN",
    },
    select: { id: true, email: true, role: true },
  });

  console.log("Seeded admin account:", admin);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
