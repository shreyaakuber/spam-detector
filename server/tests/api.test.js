// Tests the running app end to end (Express + MongoDB + Flask).
// Start the AI service and the server first, then:  npm test
const { test, after } = require("node:test");
const assert = require("node:assert");

const BASE = process.env.TEST_URL || "http://localhost:5000";
const stamp = Date.now();
const people = {};

async function call(method, path, { body, token, raw } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: raw ?? (body && JSON.stringify(body)),
  });
  return { status: res.status, data: await res.json().catch(() => null), headers: res.headers };
}

async function signUp(name) {
  const r = await call("POST", "/api/auth/register", {
    body: { name, email: `${name}_${stamp}@test.example`, password: "Secret@123" },
  });
  people[name] = r.data.token;
  return r;
}

after(async () => {
  for (const token of Object.values(people)) await call("DELETE", "/api/auth/me", { token });
});

test("health check reports database and AI up", async () => {
  const r = await call("GET", "/api/health");
  assert.deepEqual(r.data, { ok: true, database: "up", ai: "up" });
});

test("register returns a token and never the password", async () => {
  const r = await signUp("asha");
  assert.equal(r.status, 201);
  assert.ok(r.data.token);
  assert.equal(r.data.user.role, "user");
  assert.ok(!JSON.stringify(r.data).toLowerCase().includes("password"));
  await signUp("ravi");
});

test("register rejects bad input", async () => {
  const good = { name: "X", email: `x_${stamp}@test.example`, password: "Secret@123" };
  for (const bad of [{ name: "" }, { email: "nope" }, { password: "short" }, { email: { $gt: "" } }]) {
    const r = await call("POST", "/api/auth/register", { body: { ...good, ...bad } });
    assert.equal(r.status, 400);
  }
  const dup = await call("POST", "/api/auth/register", { body: { ...good, email: `ASHA_${stamp}@test.example` } });
  assert.equal(dup.status, 400);
});

test("nobody can register as admin", async () => {
  const r = await call("POST", "/api/auth/register", {
    body: { name: "Mallory", email: `mallory_${stamp}@test.example`, password: "Secret@123", role: "admin" },
  });
  people.mallory = r.data.token;
  assert.equal(r.data.user.role, "user");
});

test("login works, wrong password and injection fail", async () => {
  const email = `asha_${stamp}@test.example`;
  assert.equal((await call("POST", "/api/auth/login", { body: { email, password: "Secret@123" } })).status, 200);
  assert.equal((await call("POST", "/api/auth/login", { body: { email, password: "wrong-one" } })).status, 401);
  assert.equal((await call("POST", "/api/auth/login", { body: { email: { $ne: null }, password: { $ne: null } } })).status, 400);
});

test("protected routes need a valid token", async () => {
  for (const [m, p] of [["POST", "/api/check"], ["GET", "/api/history"], ["GET", "/api/stats"], ["POST", "/api/feedback"], ["GET", "/api/admin/overview"]]) {
    assert.equal((await call(m, p)).status, 401);
    assert.equal((await call(m, p, { token: "fake.token.here" })).status, 401);
  }
});

test("the AI gives real answers: spam AND ham", async () => {
  const spam = await call("POST", "/api/check", { token: people.asha, body: { message: "WINNER!! You have won a free prize, claim now" } });
  const ham = await call("POST", "/api/check", { token: people.asha, body: { message: "Hey, are we meeting for lunch tomorrow?" } });
  assert.equal(spam.data.label, "spam");
  assert.ok(spam.data.keywords.length > 0);
  assert.equal(ham.data.label, "ham");
  assert.ok(ham.data.checkId);
});

test("empty and oversized messages are rejected", async () => {
  for (const message of ["", "   ", "a".repeat(1001), 5, null])
    assert.equal((await call("POST", "/api/check", { token: people.asha, body: { message } })).status, 400);
  assert.equal((await call("POST", "/api/check", { token: people.asha })).status, 400);
});

test("history is newest first and private", async () => {
  const mine = await call("GET", "/api/history", { token: people.asha });
  assert.equal(mine.data.length, 2);
  assert.equal(mine.data[0].label, "ham");
  assert.equal(mine.data[0].feedback, null);
  assert.deepEqual((await call("GET", "/api/history", { token: people.ravi })).data, []);
});

test("feedback can be saved, changed, and only by the owner", async () => {
  const id = (await call("GET", "/api/history", { token: people.asha })).data[0].checkId;
  assert.deepEqual((await call("POST", "/api/feedback", { token: people.asha, body: { checkId: id, correct: true } })).data, { ok: true });
  assert.equal((await call("PUT", `/api/history/${id}`, { token: people.asha, body: { correct: false } })).status, 200);
  assert.equal((await call("GET", "/api/history", { token: people.asha })).data[0].feedback, false);
  assert.equal((await call("PUT", `/api/history/${id}`, { token: people.ravi, body: { correct: true } })).status, 404);
  assert.equal((await call("POST", "/api/feedback", { token: people.asha, body: { checkId: "bad", correct: true } })).status, 404);
  assert.equal((await call("POST", "/api/feedback", { token: people.asha, body: { checkId: id, correct: "yes" } })).status, 400);
});

test("stats add up", async () => {
  const { data } = await call("GET", "/api/stats", { token: people.asha });
  assert.equal(data.total, 2);
  assert.equal(data.spam + data.ham, 2);
  assert.equal(data.rated, 1);
  assert.equal(data.days.length, 7);
  assert.equal(data.days[6].spam + data.days[6].ham, 2);
});

test("a normal user cannot open the admin page", async () => {
  assert.equal((await call("GET", "/api/admin/overview", { token: people.asha })).status, 403);
});

test("a check can be deleted, but only by its owner", async () => {
  const id = (await call("GET", "/api/history", { token: people.asha })).data[0].checkId;
  assert.equal((await call("DELETE", `/api/history/${id}`, { token: people.ravi })).status, 404);
  assert.equal((await call("DELETE", `/api/history/${id}`, { token: people.asha })).status, 200);
  assert.equal((await call("GET", "/api/history", { token: people.asha })).data.length, 1);
});

test("name can be changed", async () => {
  const r = await call("PUT", "/api/auth/me", { token: people.asha, body: { name: "Asha R" } });
  assert.equal(r.data.user.name, "Asha R");
});

test("bad JSON, unknown routes and security headers", async () => {
  assert.equal((await call("POST", "/api/auth/login", { raw: "{oops" })).status, 400);
  assert.equal((await call("GET", "/api/nothing", { token: people.asha })).status, 404);
  const { headers } = await call("GET", "/api/health");
  assert.ok(headers.get("strict-transport-security"));
  assert.equal(headers.get("x-powered-by"), null);
});

test("a deleted account can no longer be used", async () => {
  assert.equal((await call("DELETE", "/api/auth/me", { token: people.ravi })).status, 200);
  assert.equal((await call("GET", "/api/history", { token: people.ravi })).status, 401);
  delete people.ravi;
});
