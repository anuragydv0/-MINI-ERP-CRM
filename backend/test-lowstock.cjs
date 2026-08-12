const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const allProducts = await prisma.product.findMany();
  
  try {
    const lowStock = await prisma.product.findMany({
      where: {
        currentStock: {
          lte: prisma.product.fields.minimumStock,
        },
      },
    });
    console.log('Low Stock Prisma Query:', lowStock.length);
  } catch (e) {
    console.log('ERROR:', e.message);
  }
  
  console.log('All Products:', allProducts.length);
  
  const manualLowStock = allProducts.filter(p => p.currentStock <= p.minimumStock);
  console.log('Manual Low Stock:', manualLowStock.length);
  if (manualLowStock.length > 0) {
    console.log('Manual Low Stock Items:', manualLowStock.map(p => p.name));
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
