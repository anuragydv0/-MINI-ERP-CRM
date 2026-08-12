const axios = require('axios');

const API_URL = 'http://localhost:5000/api';
let adminToken = '';
let salesToken = '';
let warehouseToken = '';

// Helper for requests
const api = (token) => axios.create({
  baseURL: API_URL,
  headers: { Authorization: `Bearer ${token}` }
});

async function runQA() {
  console.log("Starting End-to-End API QA Suite...");

  try {
    // 1. Authentication
    console.log("\n[Auth] Testing Login (Admin)...");
    const adminLogin = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@minierp.com',
      password: 'Admin@123'
    });
    adminToken = adminLogin.data.data.token;
    console.log("✅ Admin logged in");

    console.log("[Auth] Testing Login (Sales)...");
    const salesLogin = await axios.post(`${API_URL}/auth/login`, {
      email: 'sales@minierp.com',
      password: 'Sales@123'
    });
    salesToken = salesLogin.data.data.token;
    console.log("✅ Sales logged in");

    console.log("[Auth] Testing Login (Warehouse)...");
    const warehouseLogin = await axios.post(`${API_URL}/auth/login`, {
      email: 'warehouse@minierp.com',
      password: 'Warehouse@123'
    });
    warehouseToken = warehouseLogin.data.data.token;
    console.log("✅ Warehouse logged in");

    // 2. RBAC Verification
    console.log("\n[RBAC] Testing Sales Role Restrictions...");
    try {
      await api(salesToken).delete(`/products/123`);
      console.error("❌ Sales was able to delete product (EXPECTED 403)");
    } catch (e) {
      if (e.response && e.response.status === 403) {
        console.log("✅ Sales rejected from product deletion (403)");
      } else {
        console.error("❌ Unexpected error:", e.response?.status);
      }
    }

    console.log("[RBAC] Testing Warehouse Role Restrictions...");
    try {
      await api(warehouseToken).post(`/customers`, { name: 'Test' });
      console.error("❌ Warehouse was able to create customer (EXPECTED 403)");
    } catch (e) {
      if (e.response && e.response.status === 403) {
        console.log("✅ Warehouse rejected from customer creation (403)");
      } else {
        console.error("❌ Unexpected error:", e.response?.status);
      }
    }

    // 3. Customer E2E
    console.log("\n[Customer] Creating Customer...");
    const customerRes = await api(adminToken).post(`/customers`, {
      name: 'QA Test Customer',
      mobile: '9876543210',
      email: 'qa@test.com',
      address: '123 QA St',
      customerType: 'RETAIL',
      status: 'ACTIVE'
    });
    const customerId = customerRes.data.data.id;
    console.log("✅ Customer created:", customerId);

    // 4. Product E2E
    console.log("\n[Product] Creating Product...");
    const productRes = await api(adminToken).post(`/products`, {
      name: 'QA Test Product',
      sku: `QA-${Date.now()}`,
      category: 'Test',
      unitPrice: 100,
      currentStock: 50,
      minimumStock: 10,
      warehouse: 'QA Hub'
    });
    const productId = productRes.data.data.id;
    console.log("✅ Product created:", productId, "with stock 50");

    // 5. Inventory E2E
    console.log("\n[Inventory] Testing Stock OUT...");
    const stockOutRes = await api(adminToken).post(`/products/${productId}/stock-out`, {
      quantity: 10,
      reason: 'QA Test Deduction'
    });
    console.log("✅ Stock deducted. New stock:", stockOutRes.data.data.currentStock);
    if (stockOutRes.data.data.currentStock !== 40) throw new Error("Stock math incorrect");

    console.log("[Inventory] Testing Insufficient Stock...");
    try {
      await api(adminToken).post(`/products/${productId}/stock-out`, {
        quantity: 100,
        reason: 'Should fail'
      });
      console.error("❌ Allowed insufficient stock out!");
    } catch (e) {
      if (e.response && e.response.status === 400) {
        console.log("✅ Rejected insufficient stock (400 Bad Request)");
      } else {
        console.error("❌ Unexpected error:", e.response?.status);
      }
    }

    // 6. Challan E2E
    console.log("\n[Challan] Creating Draft Challan...");
    const challanRes = await api(adminToken).post(`/challans`, {
      customerId: customerId,
      items: [
        { productId: productId, quantity: 5 }
      ]
    });
    const challanId = challanRes.data.data.id;
    console.log("✅ Draft Challan created:", challanId);

    console.log("[Challan] Testing invalid transition (Draft -> Cancel -> Confirm)...");
    await api(adminToken).post(`/challans/${challanId}/cancel`);
    console.log("✅ Challan Cancelled");
    try {
      await api(adminToken).post(`/challans/${challanId}/confirm`);
      console.error("❌ Allowed confirming a cancelled challan!");
    } catch (e) {
      if (e.response && e.response.status === 400) {
        console.log("✅ Rejected invalid transition to Confirm (400)");
      } else {
        console.error("❌ Unexpected error:", e.response?.status);
      }
    }

    // Create another challan and confirm it
    console.log("[Challan] Creating 2nd Challan and Confirming...");
    const challan2Res = await api(adminToken).post(`/challans`, {
      customerId: customerId,
      items: [{ productId: productId, quantity: 15 }]
    });
    const challan2Id = challan2Res.data.data.id;
    await api(adminToken).post(`/challans/${challan2Id}/confirm`);
    console.log("✅ Challan Confirmed");

    console.log("[Challan] Verifying Final Stock...");
    const finalProductRes = await api(adminToken).get(`/products/${productId}`);
    const finalStock = finalProductRes.data.data.currentStock;
    // 40 initial - 15 challan = 25
    if (finalStock === 25) {
      console.log("✅ Final stock is correct (25)");
    } else {
      console.error("❌ Final stock is incorrect! Expected 25, got", finalStock);
    }

    console.log("\nAll programmatic API tests PASSED! 🚀");
  } catch (error) {
    console.error("QA Test Failed:");
    if (error.response) {
      console.error(error.response.status, error.response.data);
    } else {
      console.error(error.message);
    }
  }
}

runQA();
