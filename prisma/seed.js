import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const passwordHash = await bcrypt.hash("Password123!", 10);
const users = [
  {
    firstName: "Admin",
    lastName: "User",
    email: "admin@faatehbooking.com",
    phone: "+252700000002",
    role: "ADMIN",
  },
  {
    firstName: "Host",
    lastName: "Partner",
    email: "host@faatehbooking.com",
    phone: "+252700000003",
    role: "HOST",
  },
];
for (const user of users)
  await prisma.user.upsert({
    where: { email: user.email },
    update: { role: user.role },
    create: { ...user, passwordHash },
  });
for (const amenity of [
  { name: "Free Wi-Fi", slug: "free-wifi" },
  { name: "Breakfast Included", slug: "breakfast-included" },
  { name: "Air Conditioning", slug: "air-conditioning" },
  { name: "Pool", slug: "pool" },
  { name: "Parking", slug: "parking" },
])
  await prisma.amenity.upsert({
    where: { slug: amenity.slug },
    update: {},
    create: amenity,
  });
console.log("Seed complete. Admin, host, and amenities created.");
await prisma.$disconnect();
