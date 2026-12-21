const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

const app = require("../src/app");
const User = require("../src/models/User");

let server;
let baseUrl;
let createdId;
let authToken;
let testUserId;

before(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve();
    });
  });

  const authRes = await fetch(`${baseUrl}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Suite",
      email: `test-${Date.now()}@pulsetriage.dev`,
      password: "TestPassword123!",
    }),
  });
  const authBody = await authRes.json();
  authToken = authBody.token;
  testUserId = authBody.user?.id;
});

after(async () => {
  if (createdId && authToken) {
    await fetch(`${baseUrl}/incidents/${createdId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${authToken}` },
    });
  }
  if (testUserId) {
    await User.findByIdAndDelete(testUserId);
  }
  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
});

describe("PulseTriage API", () => {
  it("GET /api/health returns 200 ok", async () => {
    const res = await fetch(`${baseUrl}/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.status, "ok");
  });

  it("POST /api/incidents returns 401 without auth token", async () => {
    const res = await fetch(`${baseUrl}/incidents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Unauthorized attempt" }),
    });
    assert.equal(res.status, 401);
  });

  it("POST /api/incidents rejects empty payload with 400", async () => {
    const res = await fetch(`${baseUrl}/incidents`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ title: "" }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.error, "Validation failed");
    assert.ok(Array.isArray(body.details) && body.details.length > 0);
  });

  it("POST /api/incidents creates an incident and returns 201", async () => {
    const res = await fetch(`${baseUrl}/incidents`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        title: "Smoke test incident",
        description: "Created by automated node:test suite",
        service: "test-suite",
        severity: "low",
        assignee: "TestRunner",
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 201);
    assert.ok(body._id);
    createdId = body._id;
  });

  it("GET /api/incidents/:id returns 400 for invalid ObjectId", async () => {
    const res = await fetch(`${baseUrl}/incidents/not-a-valid-id`);
    assert.equal(res.status, 400);
  });

  it("GET /api/incidents/:id returns 404 for unknown valid ObjectId", async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await fetch(`${baseUrl}/incidents/${fakeId}`);
    assert.equal(res.status, 404);
  });

  it("GET /api/incidents/stats returns numeric counts", async () => {
    const res = await fetch(`${baseUrl}/incidents/stats`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(typeof body.total, "number");
    assert.equal(typeof body.open, "number");
    assert.equal(typeof body.criticalActive, "number");
  });

  it("GET /api/incidents handles repeated query params without 500", async () => {
    const res = await fetch(
      `${baseUrl}/incidents?service=auth-api&service=billing`
    );
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(body.data));
  });
});