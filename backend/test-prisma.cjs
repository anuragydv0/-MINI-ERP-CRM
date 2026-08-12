const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const summary = await prisma.$transaction([
      prisma.challan.count(),
      prisma.challan.count({ where: { status: "DRAFT" } }),
      prisma.challan.count({ where: { status: "CONFIRMED" } }),
      prisma.challan.count({ where: { status: "CANCELLED" } }),
      prisma.challan.aggregate({ _sum: { totalQuantity: true } }),
    ]);
    console.log("Summary success:", summary);
  } catch (e) {
    console.error("Summary error:", e);
  }

  try {
    const challans = await prisma.challan.findMany({
      take: 5,
      include: {
        customer: {
          select: { id: true, name: true, businessName: true, mobile: true },
        },
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
        items: {
          select: { id: true, productName: true, sku: true, quantity: true, unitPrice: true, total: true },
        },
      },
    });
    console.log("List success:", challans.length);
  } catch (e) {
    console.error("List error:", e);
  }
}

main().finally(() => prisma.$disconnect());
