#!/usr/bin/env python3
"""Mock online store: send one order to the WMS POC app through HAP API V3.

It does what a real store, or middleware such as n8n or Zapier, does for each
new order (STATUS.md, "E-commerce order intake"):
  1. create the online order, with Status "Received";
  2. add its lines, each linked to the order;
  3. set Status to "Ready", which starts the app's intake workflow;
  4. read the order back until the workflow has handled it.

Key: an authorization key of the POC app (app menu > API Developer Docs >
Authorization Management). Set WMSPOC_APPKEY and WMSPOC_SIGN, or put the two
lines NAME=value in the file named by WMSPOC_KEYFILE, by default
~/.wmspoc/store-api.env. Never put the key in this repository.

Python 3.8 or later, standard library only. Examples:
  python store_api_order.py                    demo order with a new order ID
  python store_api_order.py --test             rehearsal: TEST customer, Test Record ticked
  python store_api_order.py --line HD-TL-DRL18:1:389.00 --line HD-PL-PVC20:10:12.50
"""
import argparse
import datetime
import json
import os
import sys
import time
import urllib.error
import urllib.request

HOST = os.environ.get("WMSPOC_HOST", "https://www.nocoly.com/api")  # HAP Server: <host>/api
ORDERS, LINES = "online_orders", "online_order_lines"  # worksheet aliases in the POC app

DEMO_CUSTOMER = ("Daniel Lim", "daniel.lim@example.com", "0123456789")
TEST_CUSTOMER = ("TEST API Customer", "test.api.customer@example.com", "0100000000")
DEMO_LINES = [("HD-TL-DRL18", 1, 389.00), ("HD-PL-PVC20", 10, 12.50)]  # SKU, quantity, unit price
DONE = ("Processed", "Duplicate", "Failed")


def load_key():
    key, sign = os.environ.get("WMSPOC_APPKEY"), os.environ.get("WMSPOC_SIGN")
    path = os.environ.get("WMSPOC_KEYFILE",
                          os.path.join(os.path.expanduser("~"), ".wmspoc", "store-api.env"))
    if not (key and sign) and os.path.exists(path):
        with open(path, encoding="utf-8-sig") as f:
            for line in f:
                name, _, value = line.strip().partition("=")
                if name == "WMSPOC_APPKEY" and not key:
                    key = value.strip()
                if name == "WMSPOC_SIGN" and not sign:
                    sign = value.strip()
    if not (key and sign):
        sys.exit(f"No key found: set WMSPOC_APPKEY and WMSPOC_SIGN, or fill in {path}")
    return key, sign


def call(method, path, body=None):
    """One API V3 request. Stops the script with the platform's message on any error."""
    key, sign = KEY
    request = urllib.request.Request(
        HOST + path, method=method,
        data=None if body is None else json.dumps(body).encode("utf-8"),
        headers={"HAP-Appkey": key, "HAP-Sign": sign, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            answer = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        sys.exit(f"   {method} {path}: HTTP {e.code} {e.read().decode('utf-8', 'replace')[:300]}")
    except urllib.error.URLError as e:
        sys.exit(f"   {method} {path}: no connection ({e.reason})")
    if not answer.get("success"):
        sys.exit(f"   {method} {path}: error {answer.get('error_code')} {answer.get('error_msg')}")
    return answer.get("data")


def fields(**values):
    return [{"id": name, "value": value} for name, value in values.items()]


def text(value):
    """Option and relation values come back as lists of objects; show their names."""
    if isinstance(value, list):
        return ", ".join(str(x.get("value") or x.get("name") or "") for x in value if isinstance(x, dict))
    return value or ""


def parse_line(spec):
    try:
        sku, qty, price = spec.split(":")
        return sku.strip(), float(qty), float(price)
    except ValueError:
        sys.exit(f"--line needs SKU:QTY:PRICE, got {spec!r}")


def main(argv=None):
    p = argparse.ArgumentParser(description="Send one online order to the WMS POC app through HAP API V3.")
    p.add_argument("--order", help="Store Order ID (default: SHOP- followed by the date and time to the second, "
                                   "so a second run never repeats an ID)")
    p.add_argument("--line", action="append", metavar="SKU:QTY:PRICE",
                   help="an order line; repeat for more lines (default: two demo lines)")
    p.add_argument("--test", action="store_true",
                   help="rehearsal: TEST customer, and Test Record ticked so the order stays out of the demo views")
    p.add_argument("--wait", type=int, default=90, help="seconds to wait for the workflow (default 90)")
    a = p.parse_args(argv)

    order_id = a.order or "SHOP-" + datetime.datetime.now().strftime("%y%m%d-%H%M%S")
    lines = [parse_line(x) for x in a.line] if a.line else DEMO_LINES
    name, email, phone = TEST_CUSTOMER if a.test else DEMO_CUSTOMER

    print(f"Mock store -> HAP API V3 at {HOST}")
    print(f"1. Create online order {order_id} for {name} <{email}>, Status Received")
    values = dict(x_store_order_id=order_id, x_platform="Mock Store", x_customer_name=name,
                  x_customer_email=email, x_customer_phone=phone, x_status="Received")
    if a.test:
        values["x_test_record"] = "1"
    data = call("POST", f"/v3/app/worksheets/{ORDERS}/rows",
                {"fields": fields(**values), "triggerWorkflow": True})
    row_id = data.get("id") if isinstance(data, dict) else data
    print(f"   created, record {row_id}")

    print(f"2. Add {len(lines)} line(s), each linked to the order")
    for sku, qty, price in lines:
        call("POST", f"/v3/app/worksheets/{LINES}/rows",
             {"fields": fields(x_sku=sku, x_qty=qty, x_price=price, x_online_order=[row_id]),
              "triggerWorkflow": True})
        print(f"   {sku} x {qty:g} at {price:.2f}")

    print("3. Set Status to Ready: the app's intake workflow starts now")
    call("PATCH", f"/v3/app/worksheets/{ORDERS}/rows/{row_id}",
         {"fields": fields(x_status="Ready"), "triggerWorkflow": True})

    print("4. Read the order back until the workflow has handled it")
    start = time.time()
    while time.time() - start < a.wait:
        time.sleep(3)
        row = call("GET", f"/v3/app/worksheets/{ORDERS}/rows/{row_id}")
        status = text(row.get("x_status"))
        if status in DONE:
            order = text(row.get("x_sales_order"))
            print(f"   {status} after {time.time() - start:.0f} s. {row.get('x_message') or ''}"
                  + (f" Sales order: {order}." if order else ""))
            return 0 if status == "Processed" else 1
    print(f"   Not handled after {a.wait} s: open Online Orders in the app and look at {order_id}.")
    return 2


if __name__ == "__main__":
    KEY = load_key()
    sys.exit(main())
