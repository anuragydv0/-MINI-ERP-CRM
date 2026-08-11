import "dotenv/config";

import bcrypt from "bcryptjs";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const adapter = new PrismaPg({
  connectionString,
});

const prisma = new PrismaClient({
  adapter,
});

const users = [
  {
    name: "System Admin",
    email: "admin@minierp.com",
    password: "Admin@123",
    role: "ADMIN" as const,
  },
  {
    name: "Sales User",
    email: "sales@minierp.com",
    password: "Sales@123",
    role: "SALES" as const,
  },
  {
    name: "Warehouse User",
    email: "warehouse@minierp.com",
    password: "Warehouse@123",
    role: "WAREHOUSE" as const,
  },
  {
    name: "Accounts User",
    email: "accounts@minierp.com",
    password: "Accounts@123",
    role: "ACCOUNTS" as const,
  },
];

async function main() {
  for (const user of users) {
    const passwordHash = await bcrypt.hash(user.password, 12);

    await prisma.user.upsert({
      where: {
        email: user.email,
      },
      update: {
        name: user.name,
        passwordHash,
        role: user.role,
      },
      create: {
        name: user.name,
        email: user.email,
        passwordHash,
        role: user.role,
      },
    });
  }

  console.log("Seed users created successfully.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });