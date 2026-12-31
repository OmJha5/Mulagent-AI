import process from "node:process";
import { Buffer } from "node:buffer";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import axios from "axios";
import { razorpay } from "../config/razorpay.ts";
import { Payment } from "../models/payment.model.ts";
import {
  createOrder,
  paymentWebhook,
  verifyPayment,
} from "../controllers/billing.controller.ts";

Object.assign(process.env, {
  RAZORPAY_KEY_SECRET: "test-checkout",
  RAZORPAY_WEBHOOK_SECRET: "test-webhook",
  AUTH_SERVICE_URL: "https://auth.invalid",
  INTERNAL_SERVICE_SECRET: "test-internal",
});

const userId = "a".repeat(24);
const order = { id: "order_test", currency: "INR", amount: 19900 };
const captured = {
  id: "pay_test",
  order_id: order.id,
  amount: order.amount,
  currency: order.currency,
  status: "captured",
};

function sign(body, key) {
  return createHmac("sha256", key).update(body).digest("hex");
}

const checkout = {
  razorpay_order_id: order.id,
  razorpay_payment_id: captured.id,
  razorpay_signature: sign("order_test|pay_test", "test-checkout"),
};
// Preserve indentation so parsing and re-serializing the payload would break the signature.
const payload = Buffer.from(
  JSON.stringify(
    {
      event: "payment.captured",
      payload: { payment: { entity: captured } },
    },
    null,
    2,
  ),
);

function call(handler, body, headers = { "x-user-id": userId }) {
  const req = { body, get: (key) => headers[key] };
  const res = {
    code: 200,
    status(code) {
      this.code = code;
      return this;
    },
    json(data) {
      return { code: this.code, data };
    },
  };
  return handler(req, res);
}

const webhook = () =>
  call(paymentWebhook, payload, {
    "x-razorpay-signature": sign(payload, "test-webhook"),
  });

function fixture(t) {
  const payment = new Payment({
    userId,
    orderId: order.id,
    plan: "starter",
    amount: 199,
    credits: 500,
  });
  t.mock.method(payment, "save", async () => payment);
  t.mock.method(Payment, "findOne", (query) => {
    if (query.createdAt) return { sort: async () => payment };
    return query.orderId === order.id &&
      (!query.userId || query.userId === userId)
      ? payment
      : null;
  });
  t.mock.method(razorpay.payments, "fetch", async () => captured);
  t.mock.method(razorpay.orders, "create", async () => order);
  t.mock.method(Payment, "create", async () => payment);
  const grant = t.mock.method(axios, "post", async () => ({
    data: { success: true },
  }));
  return { payment, grant };
}

test("a new checkout uses the server price and signed-in user", async (t) => {
  fixture(t);
  Payment.findOne.mock.mockImplementationOnce(() => ({
    sort: async () => null,
  }));
  const result = await call(createOrder, {
    plan: "starter",
    amount: 1,
    userId: "ignored",
  });
  assert.equal(result.data.status, "checkout");
  assert.equal(razorpay.orders.create.mock.calls[0].arguments[0].amount, 19900);
  assert.deepEqual(Payment.create.mock.calls[0].arguments[0], {
    userId,
    orderId: order.id,
    status: "created",
    plan: "starter",
    amount: 199,
    currency: "INR",
    credits: 500,
  });
});

test("reopens a matching recent order and blocks an authorized payment", async (t) => {
  fixture(t);
  const remote = { ...order, status: "created" };
  t.mock.method(razorpay.orders, "fetch", async () => remote);
  const items = [{ ...captured, status: "authorized" }];
  t.mock.method(razorpay.orders, "fetchPayments", async () => ({ items }));
  const create = () => call(createOrder, { plan: "starter" });
  assert.equal((await create()).data.order.id, order.id);
  const query = Payment.findOne.mock.calls[0].arguments[0];
  assert.equal(query.userId, userId);
  assert.equal(query.plan, "starter");
  assert.equal(query.status, "created");
  assert.ok(Math.abs(Date.now() - query.createdAt.$gte - 900000) < 1000);
  remote.status = "attempted";
  assert.equal((await create()).code, 409);
  items[0].status = "failed";
  assert.equal((await create()).data.order.id, order.id);
  items[0].status = "captured";
  remote.status = "paid";
  assert.equal((await create()).data.status, "paid");
  assert.equal(razorpay.orders.create.mock.callCount(), 0);
  assert.equal(Payment.create.mock.callCount(), 0);
});

// Either channel can arrive first. Replay both against the same stored order.
for (const first of ["webhook", "handler"]) {
  test(`${first} arrives first, repeated confirmations grant once`, async (t) => {
    const { grant, payment } = fixture(t);
    const verify = () => call(verifyPayment, checkout);
    const calls = first === "webhook" ? [webhook, verify] : [verify, webhook];
    for (const confirm of [...calls, ...calls]) {
      assert.equal((await confirm()).data.status, "paid");
    }
    assert.equal(grant.mock.callCount(), 1);
    assert.equal(grant.mock.calls[0].arguments[1].orderId, order.id);
    assert.equal(payment.paymentId, captured.id);
  });
}

test("a failed grant stays retryable", async (t) => {
  const { grant, payment } = fixture(t);
  grant.mock.mockImplementationOnce(async () => {
    throw Error("Auth offline");
  });
  assert.equal((await webhook()).code, 502);
  assert.equal(payment.status, "created");
  assert.equal((await webhook()).code, 200);
  assert.equal(payment.status, "paid");
});

test("rejects bad input, wrong ownership, invalid signatures and unconfirmed amounts", async (t) => {
  const { grant } = fixture(t);
  assert.equal((await call(createOrder, { plan: "free" })).code, 400);
  assert.equal((await call(verifyPayment, {})).code, 400);
  assert.equal(
    (await call(verifyPayment, checkout, { "x-user-id": "b".repeat(24) })).code,
    404,
  );
  assert.equal(
    (
      await call(verifyPayment, {
        ...checkout,
        razorpay_signature: "0".repeat(64),
      })
    ).code,
    400,
  );
  assert.equal(
    (
      await call(paymentWebhook, Buffer.concat([payload, Buffer.from(" ")]), {
        "x-razorpay-signature": sign(payload, "test-webhook"),
      })
    ).code,
    400,
  );
  razorpay.payments.fetch.mock.mockImplementationOnce(async () => ({
    ...captured,
    status: "authorized",
  }));
  assert.equal((await call(verifyPayment, checkout)).code, 409);
  razorpay.payments.fetch.mock.mockImplementationOnce(async () => ({
    ...captured,
    amount: 1,
  }));
  assert.equal((await call(verifyPayment, checkout)).code, 400);
  assert.equal(grant.mock.callCount(), 0);
});
