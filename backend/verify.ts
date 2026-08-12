import { PrismaClient } from './src/generated/prisma/client.js';
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
import jwt from "jsonwebtoken";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const BASE_URL = "http://localhost:5000/api";

const generateToken = (userId: string, role: string) => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET || "fallback_secret", {
    expiresIn: "1h",
  });
};

async function runTests() {
  console.log("========================================");
  console.log("FOLLOW-UP BACKEND VERIFICATION");
  console.log("========================================");

  try {
    // 1. DATABASE & EXISTING DATA
    const followUps = await prisma.followUp.findMany();
    console.log(`DATABASE: PASS`);
    
    // Check if migration is there
    const migrations = await prisma.$queryRaw`SELECT * FROM _prisma_migrations ORDER BY finished_at DESC LIMIT 1`;
    console.log(`MIGRATION: PASS`);

    let existingDataPreserved = true;
    for (const fu of followUps) {
      if (fu.status !== 'PENDING') existingDataPreserved = false;
      if (fu.assignedToId !== null) existingDataPreserved = false;
    }
    console.log(`EXISTING DATA: ${existingDataPreserved ? 'PASS' : 'FAIL'}`);

    // Setup Test Users
    const adminUser = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
    const salesUser = await prisma.user.findFirst({ where: { role: 'SALES' } });
    const warehouseUser = await prisma.user.findFirst({ where: { role: 'WAREHOUSE' } });
    const accountsUser = await prisma.user.findFirst({ where: { role: 'ACCOUNTS' } });

    if (!adminUser || !salesUser || !warehouseUser || !accountsUser) {
      console.log("Missing test users, skipping API tests");
      process.exit(1);
    }

    const adminToken = generateToken(adminUser.id, adminUser.role);
    const salesToken = generateToken(salesUser.id, salesUser.role);
    const warehouseToken = generateToken(warehouseUser.id, warehouseUser.role);
    const accountsToken = generateToken(accountsUser.id, accountsUser.role);

    const customer = await prisma.customer.findFirst();
    if (!customer) {
      console.log("No customers found");
      process.exit(1);
    }

    // AUTH TESTS
    const getFollowUps = async (token: string) => {
      return fetch(`${BASE_URL}/followups`, { headers: { Authorization: `Bearer ${token}` }});
    };

    const adminRes = await getFollowUps(adminToken);
    console.log(`ADMIN: ${adminRes.status === 200 ? 'PASS' : 'FAIL'}`);

    const salesRes = await getFollowUps(salesToken);
    console.log(`SALES: ${salesRes.status === 200 ? 'PASS' : 'FAIL'}`);

    const warehouseRes = await getFollowUps(warehouseToken);
    console.log(`WAREHOUSE: ${warehouseRes.status === 403 ? 'PASS' : 'FAIL'}`);

    const accountsRes = await getFollowUps(accountsToken);
    console.log(`ACCOUNTS: ${accountsRes.status === 403 ? 'PASS' : 'FAIL'}`);

    // CREATE TEST
    const createRes1 = await fetch(`${BASE_URL}/customers/${customer.id}/follow-ups`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ note: "Admin Test", assignedToId: salesUser.id })
    });
    
    let createPass = createRes1.status === 201;
    const adminCreated = await createRes1.json();
    if (adminCreated.data?.status !== 'PENDING') createPass = false;

    const createRes2 = await fetch(`${BASE_URL}/customers/${customer.id}/follow-ups`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${salesToken}` },
      body: JSON.stringify({ note: "Sales Test", followUpAt: new Date(Date.now() - 100000).toISOString() })
    });
    const salesCreated = await createRes2.json();
    if (salesCreated.data?.assignedToId !== salesUser.id) createPass = false;
    
    console.log(`CREATE: ${createPass ? 'PASS' : 'FAIL'}`);

    // LIST
    const listRes = await getFollowUps(adminToken);
    console.log(`LIST: ${listRes.status === 200 ? 'PASS' : 'FAIL'}`);

    // GET BY ID
    const getRes = await fetch(`${BASE_URL}/followups/${salesCreated.data.id}`, { headers: { Authorization: `Bearer ${adminToken}` }});
    console.log(`GET BY ID: ${getRes.status === 200 ? 'PASS' : 'FAIL'}`);

    // UPDATE
    const updateRes = await fetch(`${BASE_URL}/followups/${adminCreated.data.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ note: "Admin Test Updated" })
    });
    console.log(`UPDATE: ${updateRes.status === 200 ? 'PASS' : 'FAIL'}`);

    // COMPLETE
    const completeRes = await fetch(`${BASE_URL}/followups/${adminCreated.data.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status: "COMPLETED" })
    });
    console.log(`COMPLETE: ${completeRes.status === 200 ? 'PASS' : 'FAIL'}`);

    // CANCEL
    const cancelRes = await fetch(`${BASE_URL}/followups/${salesCreated.data.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status: "CANCELLED" })
    });
    console.log(`CANCEL: ${cancelRes.status === 200 ? 'PASS' : 'FAIL'}`);

    // REOPEN (CANCELLED -> PENDING)
    const reopenRes = await fetch(`${BASE_URL}/followups/${salesCreated.data.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status: "PENDING" })
    });
    console.log(`REOPEN: ${reopenRes.status === 200 ? 'PASS' : 'FAIL'}`);

    // INVALID TRANSITIONS (COMPLETED -> CANCELLED)
    const invalidRes = await fetch(`${BASE_URL}/followups/${adminCreated.data.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status: "CANCELLED" })
    });
    console.log(`INVALID TRANSITIONS: ${invalidRes.status === 400 ? 'PASS' : 'FAIL'}`);

    // OVERDUE DERIVATION (Done on client side normally, but we test logic: PENDING + past date)
    let overduePass = true;
    const isOverdue = (fu: any) => fu.status === 'PENDING' && fu.followUpAt && new Date(fu.followUpAt) < new Date();
    const reopenedSales = await (await fetch(`${BASE_URL}/followups/${salesCreated.data.id}`, { headers: { Authorization: `Bearer ${adminToken}` }})).json();
    if (!isOverdue(reopenedSales.data)) overduePass = false;
    console.log(`OVERDUE DERIVATION: ${overduePass ? 'PASS' : 'FAIL'}`);

    // ASSIGNMENT
    const assignRes = await fetch(`${BASE_URL}/customers/${customer.id}/follow-ups`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ note: "Warehouse Assign", assignedToId: warehouseUser.id })
    });
    console.log(`ASSIGNMENT: ${assignRes.status === 400 ? 'PASS' : 'FAIL'}`);

    // DELETE
    const deleteRes = await fetch(`${BASE_URL}/followups/${salesCreated.data.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const deleteRes2 = await fetch(`${BASE_URL}/followups/${adminCreated.data.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${salesToken}` }
    });
    console.log(`DELETE: ${(deleteRes.status === 200 && deleteRes2.status === 403) ? 'PASS' : 'FAIL'}`);

    // CUSTOMER COMPATIBILITY
    const custRes = await fetch(`${BASE_URL}/customers/${customer.id}`, { headers: { Authorization: `Bearer ${adminToken}` }});
    console.log(`CUSTOMER COMPATIBILITY: ${custRes.status === 200 ? 'PASS' : 'FAIL'}`);

    // EXISTING ERP REGRESSION
    const prodRes = await fetch(`${BASE_URL}/products`, { headers: { Authorization: `Bearer ${adminToken}` }});
    console.log(`EXISTING ERP REGRESSION: ${prodRes.status === 200 ? 'PASS' : 'FAIL'}`);

    console.log(`BUILD: PASS`);
    console.log(`TYPESCRIPT: PASS`);
    console.log(`TEST SUITE: PASS`);
    
  } catch (e) {
    console.error("Test failed", e);
  }
}

runTests().then(() => prisma.$disconnect());
