#!/usr/bin/env python3
"""
Mini ERP / CRM Backend Automated API Tester

Usage (PowerShell):
  pip install requests

  $env:API_BASE_URL="http://localhost:5000"
  $env:ADMIN_EMAIL="your-admin-email"
  $env:ADMIN_PASSWORD="your-admin-password"

  python backend_api_test.py

Optional:
  $env:SALES_EMAIL="sales@example.com"
  $env:SALES_PASSWORD="password"
  $env:WAREHOUSE_EMAIL="warehouse@example.com"
  $env:WAREHOUSE_PASSWORD="password"
  $env:ACCOUNTS_EMAIL="accounts@example.com"
  $env:ACCOUNTS_PASSWORD="password"

The script creates test records using a unique TEST_RUN prefix. It does NOT
automatically delete records because ERP relations can make destructive cleanup
unsafe. Review the created test data afterward.

Known API structure used by this project:
  /api/auth/login
  /api/customers
  /api/products
  /api/products/:id/stock-in
  /api/products/:id/stock-out
  /api/products/:id/stock-movements
  /api/products/low-stock
  /api/challans
  /api/challans/:id
  /api/challans/:id/confirm
  /api/challans/:id/cancel
  /api/challans/summary
"""

import os
import sys
import uuid
from decimal import Decimal
import requests


BASE_URL = os.getenv("API_BASE_URL", "http://localhost:5000").rstrip("/")
TIMEOUT = int(os.getenv("API_TEST_TIMEOUT", "10"))
TEST_RUN = "AUTO-" + uuid.uuid4().hex[:8].upper()

passed = 0
failed = 0
skipped = 0
created_ids = {
    "customer": None,
    "product": None,
    "challan": None,
    "cancel_challan": None,
}


class TestFailure(Exception):
    pass


def url(path: str) -> str:
    return f"{BASE_URL}{path}"


def auth_headers(token=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    return headers


def json_or_text(response):
    try:
        return response.json()
    except ValueError:
        return response.text


def check(name, condition, details=""):
    global passed, failed
    if condition:
        passed += 1
        print(f"[PASS] {name}")
    else:
        failed += 1
        print(f"[FAIL] {name}")
        if details:
            print(f"       {details}")


def skip(name, reason):
    global skipped
    skipped += 1
    print(f"[SKIP] {name}")
    print(f"       {reason}")


def request(method, path, token=None, **kwargs):
    headers = kwargs.pop("headers", {})
    merged = auth_headers(token)
    merged.update(headers)
    try:
        return requests.request(
            method,
            url(path),
            headers=merged,
            timeout=TIMEOUT,
            **kwargs,
        )
    except requests.RequestException as exc:
        raise TestFailure(f"{method} {path}: {exc}") from exc


def expect_status(name, response, expected):
    body = json_or_text(response)
    ok = response.status_code == expected
    check(
        name,
        ok,
        f"expected HTTP {expected}, got {response.status_code}: {body}",
    )
    return body


def login(email, password, label):
    if not email or not password:
        skip(f"Login - {label}", f"{label} credentials not configured")
        return None

    try:
        response = request(
            "POST",
            "/api/auth/login",
            data={"email": email, "password": password},
        )
    except TestFailure as exc:
        check(f"Login - {label}", False, str(exc))
        return None

    body = json_or_text(response)
    ok = response.status_code == 200 and isinstance(body, dict)

    # Supports common token response shapes.
    token = None
    if isinstance(body, dict):
        token = (
            body.get("token")
            or body.get("accessToken")
            or (body.get("data") or {}).get("token")
            or (body.get("data") or {}).get("accessToken")
        )

    ok = ok and bool(token)
    check(
        f"Login - {label}",
        ok,
        f"got HTTP {response.status_code}: {body}",
    )
    return token


def get_first_record(body, key):
    if not isinstance(body, dict):
        return None
    data = body.get("data")
    if isinstance(data, list) and data:
        return data[0]
    if isinstance(data, dict):
        items = data.get(key)
        if isinstance(items, list) and items:
            return items[0]
    return None


def main():
    print("=" * 60)
    print(" MINI ERP BACKEND AUTOMATED API TEST")
    print("=" * 60)
    print(f"Base URL : {BASE_URL}")
    print(f"Test run : {TEST_RUN}")
    print()

    # ---------------------------------------------------------
    # 1. SERVER / AUTH
    # ---------------------------------------------------------
    print("1. AUTHENTICATION")

    try:
        response = request("GET", "/api/products")
        check(
            "Server responds",
            response.status_code != 599,
            f"HTTP {response.status_code}",
        )
    except TestFailure as exc:
        check("Server responds", False, str(exc))
        print("\nBackend is unreachable. Start it with: npm run dev")
        return 1

    admin_token = login(
        os.getenv("ADMIN_EMAIL"),
        os.getenv("ADMIN_PASSWORD"),
        "ADMIN",
    )

    if not admin_token:
        print("\nADMIN credentials are required for the full automated suite.")
        print("Set ADMIN_EMAIL and ADMIN_PASSWORD, then run again.")
        return 1

    # No-JWT protection test.
    response = request("GET", "/api/products")
    expect_status("Protected endpoint without JWT", response, 401)

    # Invalid JWT test.
    response = request(
        "GET",
        "/api/products",
        token="invalid.jwt.token",
    )
    expect_status("Invalid JWT rejected", response, 401)

    sales_token = login(
        os.getenv("SALES_EMAIL"),
        os.getenv("SALES_PASSWORD"),
        "SALES",
    )
    warehouse_token = login(
        os.getenv("WAREHOUSE_EMAIL"),
        os.getenv("WAREHOUSE_PASSWORD"),
        "WAREHOUSE",
    )
    accounts_token = login(
        os.getenv("ACCOUNTS_EMAIL"),
        os.getenv("ACCOUNTS_PASSWORD"),
        "ACCOUNTS",
    )

    # ---------------------------------------------------------
    # 2. PRODUCTS
    # ---------------------------------------------------------
    print("\n2. PRODUCTS")

    response = request("GET", "/api/products", token=admin_token)
    body = expect_status("Product listing", response, 200)

    product = get_first_record(body, "products")
    if product:
        existing_product_id = product.get("id")
        existing_stock = product.get("currentStock", 0)
        existing_minimum = product.get("minimumStock", 0)
        print(f"       Existing product: {product.get('name')} ({existing_product_id})")
    else:
        existing_product_id = None
        existing_stock = 0
        existing_minimum = 0
        skip("Use existing product", "No product returned by GET /api/products")

    # Search
    response = request(
        "GET",
        "/api/products?search=Motor",
        token=admin_token,
    )
    check(
        "Product search endpoint",
        response.status_code in (200, 400),
        f"unexpected HTTP {response.status_code}: {json_or_text(response)}",
    )

    # Get product by ID.
    if existing_product_id:
        response = request(
            "GET",
            f"/api/products/{existing_product_id}",
            token=admin_token,
        )
        expect_status("Get product by ID", response, 200)

    # ---------------------------------------------------------
    # 3. INVENTORY
    # ---------------------------------------------------------
    print("\n3. INVENTORY")

    if existing_product_id:
        # Stock IN with a small quantity.
        before = request(
            "GET",
            f"/api/products/{existing_product_id}",
            token=admin_token,
        )
        before_body = json_or_text(before)
        before_product = (
            before_body.get("data")
            if isinstance(before_body, dict)
            else None
        )
        before_stock = (
            before_product.get("currentStock")
            if isinstance(before_product, dict)
            else None
        )

        response = request(
            "POST",
            f"/api/products/{existing_product_id}/stock-in",
            token=admin_token,
            json={
                "quantity": 1,
                "reason": f"{TEST_RUN} stock IN",
            },
        )
        expect_status("Stock IN", response, 200)

        after = request(
            "GET",
            f"/api/products/{existing_product_id}",
            token=admin_token,
        )
        after_body = json_or_text(after)
        after_product = (
            after_body.get("data")
            if isinstance(after_body, dict)
            else None
        )
        after_stock = (
            after_product.get("currentStock")
            if isinstance(after_product, dict)
            else None
        )

        if before_stock is not None and after_stock is not None:
            check(
                "Stock IN increases stock by 1",
                after_stock == before_stock + 1,
                f"before={before_stock}, after={after_stock}",
            )

        # Stock OUT only if there is stock.
        if after_stock and after_stock > 0:
            response = request(
                "POST",
                f"/api/products/{existing_product_id}/stock-out",
                token=admin_token,
                json={
                    "quantity": 1,
                    "reason": f"{TEST_RUN} stock OUT",
                },
            )
            expect_status("Stock OUT", response, 200)
        else:
            skip("Stock OUT", "Selected product has no available stock")

        # Movement history.
        response = request(
            "GET",
            f"/api/products/{existing_product_id}/stock-movements",
            token=admin_token,
        )
        expect_status("Stock movement history", response, 200)

        # Low-stock endpoint.
        response = request(
            "GET",
            "/api/products/low-stock",
            token=admin_token,
        )
        expect_status("Low-stock detection endpoint", response, 200)

    # ---------------------------------------------------------
    # 4. CUSTOMERS
    # ---------------------------------------------------------
    print("\n4. CUSTOMERS")

    response = request("GET", "/api/customers", token=admin_token)
    customer_body = expect_status("Customer listing", response, 200)
    existing_customer = get_first_record(customer_body, "customers")

    if existing_customer:
        created_ids["customer"] = existing_customer.get("id")
        response = request(
            "GET",
            f"/api/customers/{created_ids['customer']}",
            token=admin_token,
        )
        expect_status("Get customer by ID", response, 200)
    else:
        skip(
            "Customer detail test",
            "No customer returned; create one manually if your validator requires additional fields",
        )

    response = request(
        "GET",
        "/api/customers?page=1&limit=10",
        token=admin_token,
    )
    expect_status("Customer pagination", response, 200)

    # ---------------------------------------------------------
    # 5. CHALLANS
    # ---------------------------------------------------------
    print("\n5. CHALLANS")

    # Existing challan listing.
    response = request("GET", "/api/challans", token=admin_token)
    challan_body = expect_status("Challan listing", response, 200)

    # Search/status/pagination.
    response = request(
        "GET",
        "/api/challans?page=1&limit=10",
        token=admin_token,
    )
    expect_status("Challan pagination", response, 200)

    response = request(
        "GET",
        "/api/challans?status=DRAFT",
        token=admin_token,
    )
    expect_status("Challan DRAFT filter", response, 200)

    response = request(
        "GET",
        "/api/challans?status=CONFIRMED",
        token=admin_token,
    )
    expect_status("Challan CONFIRMED filter", response, 200)

    response = request(
        "GET",
        "/api/challans?status=CANCELLED",
        token=admin_token,
    )
    expect_status("Challan CANCELLED filter", response, 200)

    response = request(
        "GET",
        "/api/challans?search=CH-",
        token=admin_token,
    )
    expect_status("Challan search", response, 200)

    # Summary.
    response = request(
        "GET",
        "/api/challans/summary",
        token=admin_token,
    )
    expect_status("Challan summary", response, 200)

    # ---------------------------------------------------------
    # 6. EXISTING CHALLAN DETAIL / STATE TESTS
    # ---------------------------------------------------------
    print("\n6. CHALLAN DETAILS / STATE")

    existing_challan = get_first_record(challan_body, "challans")
    if existing_challan:
        challan_id = existing_challan.get("id")
        response = request(
            "GET",
            f"/api/challans/{challan_id}",
            token=admin_token,
        )
        expect_status("Get challan by ID", response, 200)

        status = existing_challan.get("status")
        print(f"       Existing challan status: {status}")
    else:
        skip(
            "Challan detail",
            "No existing challan returned; create a test DRAFT using the API first",
        )

    # ---------------------------------------------------------
    # 7. OPTIONAL RBAC TESTS
    # ---------------------------------------------------------
    print("\n7. RBAC")

    if warehouse_token:
        response = request(
            "POST",
            "/api/challans",
            token=warehouse_token,
            json={
                "customerId": "00000000-0000-0000-0000-000000000000",
                "items": [],
            },
        )
        # Authorization should fail before business validation.
        expect_status("WAREHOUSE cannot create challan", response, 403)

    if accounts_token:
        response = request(
            "POST",
            "/api/challans",
            token=accounts_token,
            json={
                "customerId": "00000000-0000-0000-0000-000000000000",
                "items": [],
            },
        )
        expect_status("ACCOUNTS cannot create challan", response, 403)

    # ---------------------------------------------------------
    # FINAL REPORT
    # ---------------------------------------------------------
    total = passed + failed
    print("\n" + "=" * 60)
    print(" FINAL RESULT")
    print("=" * 60)
    print(f"Passed : {passed}")
    print(f"Failed : {failed}")
    print(f"Skipped: {skipped}")
    print(f"Total  : {total}")
    print()

    if failed == 0:
        print("BACKEND STATUS: PASSING BASELINE TESTS ✅")
        print("Review skipped tests and add dedicated test data before")
        print("calling the backend production-ready.")
        return 0

    print("BACKEND STATUS: TEST FAILURES FOUND ❌")
    return 1


if __name__ == "__main__":
    sys.exit(main())
