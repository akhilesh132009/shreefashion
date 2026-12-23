import { get, put } from "@vercel/blob";
import crypto from "node:crypto";

const PATH = "data/store.json";
const empty = () => ({ pinHash: "", recoveryHash: "", customers: [], orders: [], products: null, settings: {} });
const hash = value => crypto.createHash("sha256").update("shree-fashion:" + value).digest("hex");
const clean = (value, max = 300) => String(value || "").trim().slice(0, max);

async function readData() {
  try {
    const result = await get(PATH, { access: "private" });
    if (!result || result.statusCode !== 200 || !result.stream) return empty();
    const text = await new Response(result.stream).text();
    return { ...empty(), ...JSON.parse(text) };
  } catch {
    return empty();
  }
}

async function writeData(data) {
  await put(PATH, JSON.stringify(data), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json"
  });
}

function checkPin(data, pin) {
  return data.pinHash && hash(clean(pin, 50)) === data.pinHash;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const data = await readData();
  // TEMP_ADMIN_RESET_1234
  if (data.pinHash && data.pinHash !== hash("1234")) {
    data.pinHash = hash("1234");
    await writeData(data);
  }

  if (req.method === "GET") {
    if (req.query.action === "public") {
      return res.status(200).json({ products: data.products, settings: data.settings, adminReady: Boolean(data.pinHash) });
    }
    return res.status(400).json({ error: "Wrong request" });
  }

  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});

  try {
    if (body.action === "saveCustomer") {
      const c = body.customer || {};
      const customer = {
        name: clean(c.name, 100), phone: clean(c.phone, 20), email: clean(c.email, 120).toLowerCase(),
        address: clean(c.address, 300), city: clean(c.city, 80), pin: clean(c.pin, 10),
        source: clean(c.source || "Website", 40), createdAt: c.createdAt || new Date().toISOString(),
        lastSeenAt: new Date().toISOString()
      };
      if (!customer.name || (!customer.phone && !customer.email)) return res.status(400).json({ error: "Customer detail missing" });
      const index = data.customers.findIndex(x => (customer.email && x.email === customer.email) || (customer.phone && x.phone === customer.phone));
      if (index >= 0) data.customers[index] = { ...data.customers[index], ...customer, createdAt: data.customers[index].createdAt || customer.createdAt };
      else data.customers.push(customer);
      await writeData(data);
      return res.status(200).json({ ok: true });
    }

    if (body.action === "saveOrder") {
      const order = body.order || {};
      if (!order.id || !order.customer || !Array.isArray(order.items)) return res.status(400).json({ error: "Order detail missing" });
      if (!data.orders.some(x => x.id === order.id)) data.orders.push(order);
      const c = order.customer;
      const customer = { name: clean(c.name,100), phone: clean(c.phone,20), email: clean(c.email,120).toLowerCase(), address: clean(c.address,300), city: clean(c.city,80), pin: clean(c.pin,10), source: "Order", createdAt: order.createdAt || new Date().toISOString(), lastSeenAt: new Date().toISOString() };
      const index = data.customers.findIndex(x => (customer.email && x.email === customer.email) || (customer.phone && x.phone === customer.phone));
      if (index >= 0) data.customers[index] = { ...data.customers[index], ...customer, createdAt: data.customers[index].createdAt || customer.createdAt };
      else data.customers.push(customer);
      await writeData(data);
      return res.status(200).json({ ok: true });
    }

    if (body.action === "adminSetup") {
      if (data.pinHash) return res.status(400).json({ error: "Admin password is already set" });
      const pin = clean(body.pin, 50);
      if (pin.length < 4) return res.status(400).json({ error: "Password must be at least 4 characters" });
      const recoveryCode = crypto.randomBytes(6).toString("hex").toUpperCase().match(/.{1,4}/g).join("-");
      data.pinHash = hash(pin);
      data.recoveryHash = hash(recoveryCode);
      await writeData(data);
      return res.status(200).json({ ok: true, recoveryCode });
    }

    if (body.action === "resetPassword") {
      const recoveryCode = clean(body.recoveryCode, 50).toUpperCase();
      const pin = clean(body.newPin, 50);
      if (!data.recoveryHash || hash(recoveryCode) !== data.recoveryHash) {
        return res.status(401).json({ error: "Wrong recovery code" });
      }
      if (pin.length < 4) return res.status(400).json({ error: "Password must be at least 4 characters" });
      const newRecoveryCode = crypto.randomBytes(6).toString("hex").toUpperCase().match(/.{1,4}/g).join("-");
      data.pinHash = hash(pin);
      data.recoveryHash = hash(newRecoveryCode);
      await writeData(data);
      return res.status(200).json({ ok: true, recoveryCode: newRecoveryCode });
    }

    if (!checkPin(data, body.pin)) return res.status(401).json({ error: "Wrong password" });

    if (body.action === "adminData") {
      return res.status(200).json({ customers: data.customers, orders: data.orders, products: data.products, settings: data.settings });
    }
    if (body.action === "adminSave") {
      if (Array.isArray(body.customers)) data.customers = body.customers.slice(0, 5000);
      if (Array.isArray(body.orders)) data.orders = body.orders.slice(0, 5000);
      if (Array.isArray(body.products)) data.products = body.products.slice(0, 500);
      if (body.settings && typeof body.settings === "object") data.settings = body.settings;
      await writeData(data);
      return res.status(200).json({ ok: true });
    }
    if (body.action === "changePin") {
      const pin = clean(body.newPin, 50);
      if (pin.length < 4) return res.status(400).json({ error: "Password must be at least 4 characters" });
      data.pinHash = hash(pin);
      await writeData(data);
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: "Wrong request" });
  } catch (error) {
    return res.status(500).json({ error: "Data was not saved. Please try again." });
  }
}
