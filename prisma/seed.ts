import { PrismaClient, Category } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create user
  const hashedPassword = await bcrypt.hash("kk21kk21", 12);

  const user = await prisma.user.upsert({
    where: { username: "hitesh" },
    update: {},
    create: {
      username: "hitesh",
      password: hashedPassword,
    },
  });

  console.log(`✅ User created: ${user.username}`);

  // Create settings
  await prisma.settings.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      salary: 11250,
      geminiKey: "AIzaSyB1M5y48xPgFWtASVXzPDwppOi3mHHq57s",
      currency: "INR",
    },
  });

  console.log("✅ Settings created");

  // Seed some sample expenses for the current month
  const now = new Date();
  const sampleExpenses = [
    { amount: 250, category: Category.FOOD, description: "Lunch at canteen", daysAgo: 1 },
    { amount: 50, category: Category.TRAVEL, description: "Auto rickshaw", daysAgo: 1 },
    { amount: 180, category: Category.FOOD, description: "Dinner - Dominos", daysAgo: 2 },
    { amount: 1200, category: Category.BILLS, description: "Mobile recharge", daysAgo: 3 },
    { amount: 350, category: Category.ENTERTAINMENT, description: "Netflix subscription", daysAgo: 4 },
    { amount: 120, category: Category.FOOD, description: "Breakfast & tea", daysAgo: 5 },
    { amount: 200, category: Category.TRAVEL, description: "Uber ride", daysAgo: 5 },
    { amount: 500, category: Category.OTHERS, description: "Stationery", daysAgo: 6 },
    { amount: 300, category: Category.FOOD, description: "Groceries", daysAgo: 7 },
    { amount: 150, category: Category.ENTERTAINMENT, description: "Movie ticket", daysAgo: 8 },
    { amount: 80, category: Category.TRAVEL, description: "Bus pass", daysAgo: 9 },
    { amount: 400, category: Category.FOOD, description: "Weekend outing dinner", daysAgo: 10 },
    { amount: 600, category: Category.BILLS, description: "Electricity bill", daysAgo: 12 },
    { amount: 220, category: Category.FOOD, description: "Cafe coffee & snacks", daysAgo: 13 },
    { amount: 100, category: Category.OTHERS, description: "Medicines", daysAgo: 15 },
  ];

  for (const exp of sampleExpenses) {
    const date = new Date(now);
    date.setDate(date.getDate() - exp.daysAgo);
    await prisma.expense.create({
      data: {
        userId: user.id,
        amount: exp.amount,
        category: exp.category,
        description: exp.description,
        date,
      },
    });
  }

  console.log(`✅ ${sampleExpenses.length} sample expenses created`);

  // Seed income for current month
  const incomeDate = new Date(now.getFullYear(), now.getMonth(), 1);
  await prisma.income.upsert({
    where: { id: "seed-income-1" },
    update: {},
    create: {
      id: "seed-income-1",
      userId: user.id,
      amount: 11250,
      description: "Monthly Stipend",
      date: incomeDate,
    },
  });

  console.log("✅ Income seeded");
  console.log("🎉 Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
