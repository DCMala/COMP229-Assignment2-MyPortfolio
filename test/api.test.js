import "dotenv/config";
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { once } from "node:events";
import { execFileSync } from "node:child_process";
import { after, before, test } from "node:test";
import mongoose from "mongoose";
import { createServer } from "node:http";
import handler from "../api/index.js";
import User from "../server/models/user.model.js";
import Revocation from "../server/models/revocation.model.js";

const dbName = "portfolio_test_" + randomUUID().replaceAll("-", "");
const uri = process.env.TEST_MONGO_URI || "mongodb://127.0.0.1:27017";
const adminEmail = "admin@example.test";
const adminPassword = randomBytes(20).toString("hex");
const user = { name: "Example User", email: "user@example.test", password: randomBytes(16).toString("hex") };
let server;
let adminToken;
let userToken;

async function startHttp() {
  server = createServer(handler).listen(0, "127.0.0.1");
  await once(server, "listening");
}

async function request(path, status, { method = "GET", token, body } = {}) {
  const response = await fetch(`http://127.0.0.1:${server.address().port}${path}`, {
    method,
    headers: { ...(token && { Authorization: "Bearer " + token }),
      ...(body && { "Content-Type": "application/json" }) },
    body: body && JSON.stringify(body)
  });
  const data = await response.json();
  assert.equal(response.status, status, `${method} ${path}: ${JSON.stringify(data)}`);
  return data;
}

before(async () => {
  process.env.JWT_SECRET = randomBytes(32).toString("hex");
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
  await Promise.all([User.init(), Revocation.init()]);
  const seedUri = new URL(uri);
  seedUri.pathname = "/" + dbName;
  process.env.MONGO_URI = seedUri.toString();
  process.env.SEED_PORTFOLIO = "false";
  execFileSync(process.execPath, ["scripts/seed-admin.js"], {
    env: { ...process.env, MONGO_URI: seedUri.toString(), ADMIN_EMAIL: adminEmail, ADMIN_PASSWORD: adminPassword }
  });
  await startHttp();
});

after(async () => {
  if (server?.listening) await new Promise(resolve => server.close(resolve));
  if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test("signup validates input, rejects duplicates, and always stores a User with a hashed password", async () => {
  const signup = "/api/auth/signup";
  await request(signup, 400, { method: "POST", body: { ...user, email: "invalid" } });
  await request(signup, 400, { method: "POST", body: { ...user, password: "short" } });
  const created = await request(signup, 201, { method: "POST", body: { ...user, role: "Admin" } });
  assert.equal(created.user.role, "User");
  assert.equal(created.user.password, undefined);
  await request(signup, 409, { method: "POST", body: { ...user, email: " USER@example.test " } });
  const stored = await User.findOne({ email: user.email }).select("+password");
  assert.notEqual(stored.password, user.password);
  assert.ok(await stored.verifyPassword(user.password));
});

test("signin and protected session identify stored roles and reject invalid credentials or tokens", async () => {
  await request("/auth/signin", 401, { method: "POST", body: { ...user, password: "wrong password" } });
  const ordinary = await request("/auth/signin", 200, { method: "POST", body: user });
  userToken = ordinary.token;
  const admin = await request("/api/auth/signin", 200, { method: "POST", body: { email: adminEmail, password: adminPassword } });
  adminToken = admin.token;
  assert.equal(ordinary.user.role, "User");
  assert.equal(admin.user.role, "Admin");
  await request("/api/auth/me", 401);
  await request("/api/auth/me", 401, { token: "invalid.jwt.token" });
  assert.equal((await request("/api/auth/me", 200, { token: adminToken })).user.role, "Admin");
  await request("/api/users", 403, { token: userToken });
  await request("/api/users/" + admin.user.id, 403, { token: userToken });
  const updated = await request("/api/users/" + ordinary.user.id, 200, {
    method: "PUT", token: userToken, body: { name: user.name, email: user.email, role: "Admin" }
  });
  assert.equal(updated.role, "User");
});

for (const collection of ["contacts", "qualifications", "projects"]) {
  test(`${collection}: Admin CRUD, read-only User, validation and forbidden access`, async () => {
    const path = "/api/" + collection;
    const base = { firstname: "Example", lastname: "Record", email: "record@example.test" };
    const body = collection === "contacts" ? { ...base, message: "Initial message", phone: "+1 780 555 0100" }
      : { ...base, title: "Initial title", description: "Initial description", completion: "2026-11-19" };
    await request(path, 401, { method: "POST", body });
    await request(path, 403, { method: "POST", body, token: userToken });
    await request(path, 400, { method: "POST", body: { ...body, email: "invalid" }, token: adminToken });
    await request(path, 400, { method: "POST", body: { ...body, role: "Admin" }, token: adminToken });
    await request(path, collection === "contacts" ? 401 : 200);
    const record = await request(path, 201, { method: "POST", body, token: adminToken });
    assert.equal((await request(path, 200, { token: userToken }))[0]._id, record._id);
    const item = path + "/" + record._id;
    for (const method of ["PUT", "DELETE"]) {
      await request(item, 403, { method, token: userToken, body: method === "PUT" ? body : undefined });
    }
    await request(path, 403, { method: "DELETE", token: userToken });
    const updated = await request(item, 200, { method: "PUT", token: adminToken, body: { firstname: "Updated" } });
    assert.equal(updated.firstname, "Updated");
    assert.equal((await request(item, 200, { token: userToken })).firstname, "Updated");
    await request(path + "/invalid", 400, { token: adminToken });
    await request(item, 200, { method: "DELETE", token: adminToken });
    await request(item, 404, { token: userToken });
  });
}

test("GET signout revokes the token across HTTP restarts and leaves other sessions valid", async () => {
  await request("/auth/signout", 200, { token: userToken });
  await request("/api/auth/me", 401, { token: userToken });
  await new Promise(resolve => server.close(resolve));
  await startHttp();
  await request("/api/auth/me", 401, { token: userToken });
  await request("/api/auth/me", 200, { token: adminToken });
});
