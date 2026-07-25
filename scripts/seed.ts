import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "../src/db";
import { users, tracks } from "../src/db/schema";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("Seeding database…");

  const adminEmail = "admin@prepai.dev";
  const studentEmail = "student@prepai.dev";
  const password = await bcrypt.hash("password123", 12);

  const [existingAdmin] = await db.select().from(users).where(eq(users.email, adminEmail));
  const admin =
    existingAdmin ??
    (
      await db
        .insert(users)
        .values({ name: "Admin User", email: adminEmail, passwordHash: password, role: "ADMIN" })
        .returning()
    )[0];

  const [existingStudent] = await db.select().from(users).where(eq(users.email, studentEmail));
  if (!existingStudent) {
    await db.insert(users).values({
      name: "Student User",
      email: studentEmail,
      passwordHash: password,
      role: "STUDENT",
    });
  }

  const existingTracks = await db.select().from(tracks);
  if (existingTracks.length === 0) {
    await db.insert(tracks).values([
      {
        title: "Frontend Engineer — React",
        description: "Covers React fundamentals, state management, performance, and component design.",
        role: "Software Developer",
        skills: ["React", "TypeScript", "CSS", "Performance"],
        difficulty: "MEDIUM",
        createdById: admin.id,
      },
      {
        title: "Backend Engineer — Node.js & SQL",
        description: "APIs, databases, authentication, and system design fundamentals.",
        role: "Software Developer",
        skills: ["Node.js", "SQL", "REST APIs", "System Design"],
        difficulty: "MEDIUM",
        createdById: admin.id,
      },
      {
        title: "Full-Stack Developer — Onsite Role",
        description: "General full-stack round covering React, Node.js, databases, and behavioral questions.",
        role: "Software Developer (Onsite)",
        skills: ["React", "Node.js", "MySQL", "System Design", "Communication"],
        difficulty: "HARD",
        createdById: admin.id,
      },
    ]);
  }

  console.log("Seed complete.");
  console.log(`Admin login:   ${adminEmail} / password123`);
  console.log(`Student login: ${studentEmail} / password123`);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
