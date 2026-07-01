const http = require("http");
const PORT = process.env.PORT || 3002;

// ---------------------------------------------------------------------------
// Stateful in-memory store via pm.state
// Namespace prefix: "vs:" (vehicle-service)
// Keys:
//   vs:vehicles  – JSON array of vehicle objects
//   vs:nextId    – integer auto-increment counter
// ---------------------------------------------------------------------------

async function getVehicles() {
  const raw = await pm.state.get("vs:vehicles");
  return raw ? JSON.parse(raw) : [
    { id: 1, nickName: "The Lisa Marie", vin: "4M2DV11W4RDJ53329", make: "Mercury", model: "Villager", year: "1994", miles: 159864 },
    { id: 2, nickName: "Dolly",          vin: "JN8AZ2KR1AT169594", make: "Nissan",  model: "Cube",    year: "2010", miles: 59000  }
  ];
}

async function saveVehicles(vehicles) {
  await pm.state.set("vs:vehicles", JSON.stringify(vehicles));
}

async function getNextId() {
  const raw = await pm.state.get("vs:nextId");
  return raw ? parseInt(raw, 10) : 3;
}

async function saveNextId(id) {
  await pm.state.set("vs:nextId", String(id));
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function json(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (chunk) => { data += chunk; });
    req.on("end", () => {
      try { resolve(JSON.parse(data)); }
      catch (_) { resolve(null); }
    });
  });
}

// Match /vehicles/:id  →  returns id string or null
function matchVehicleId(url) {
  const m = url.match(/^\/vehicles\/(\d+)(\?.*)?$/);
  return m ? m[1] : null;
}

// ---------------------------------------------------------------------------
// Server
// ---------------------------------------------------------------------------

const server = http.createServer(async (req, res) => {
  const { method, url } = req;
  const path = url.split("?")[0];

  // @endpoint GET /health
  if (method === "GET" && path === "/health") {
    return json(res, 200, { status: "ok" });
  }

  // @endpoint GET /vehicles
  if (method === "GET" && path === "/vehicles") {
    const vehicles = await getVehicles();
    return json(res, 200, vehicles);
  }

  // @endpoint POST /vehicles
  if (method === "POST" && path === "/vehicles") {
    const body = await readBody(req);
    if (!body || !body.vin) {
      return json(res, 400, { message: "Request body missing required attribute: vin" });
    }
    const vehicles = await getVehicles();
    const duplicate = vehicles.find((v) => v.vin === body.vin);
    if (duplicate) {
      return json(res, 409, {
        message: `Vehicle with VIN ${body.vin} already exists. Existing vehicle ID: ${duplicate.id}`
      });
    }
    const id = await getNextId();
    const vehicle = {
      id,
      nickName: body.nickName || null,
      vin:      body.vin,
      make:     body.make  || null,
      model:    body.model || null,
      year:     body.year  || null,
      miles:    body.miles !== undefined ? body.miles : null
    };
    vehicles.push(vehicle);
    await saveVehicles(vehicles);
    await saveNextId(id + 1);
    return json(res, 201, vehicle);
  }

  // @endpoint GET /vehicles/:id
  const vehicleId = matchVehicleId(path);
  if (vehicleId !== null) {
    const id = parseInt(vehicleId, 10);

    if (method === "GET") {
      const vehicles = await getVehicles();
      const vehicle = vehicles.find((v) => v.id === id);
      if (!vehicle) {
        return json(res, 404, { message: `Vehicle with id: ${id} not found.` });
      }
      return json(res, 200, vehicle);
    }

    // @endpoint PATCH /vehicles/:id
    if (method === "PATCH") {
      const body = await readBody(req);
      if (!body || typeof body !== "object") {
        return json(res, 400, { message: "Bad request body." });
      }
      const vehicles = await getVehicles();
      const idx = vehicles.findIndex((v) => v.id === id);
      if (idx === -1) {
        return json(res, 404, { message: `Vehicle with id: ${id} not found.` });
      }
      const allowed = ["nickName", "vin", "make", "model", "year", "miles"];
      allowed.forEach((field) => {
        if (body[field] !== undefined) vehicles[idx][field] = body[field];
      });
      await saveVehicles(vehicles);
      return json(res, 200, vehicles[idx]);
    }

    // @endpoint DELETE /vehicles/:id
    if (method === "DELETE") {
      const vehicles = await getVehicles();
      const idx = vehicles.findIndex((v) => v.id === id);
      if (idx === -1) {
        return json(res, 404, { message: `Vehicle with id: ${id} not found.` });
      }
      vehicles.splice(idx, 1);
      await saveVehicles(vehicles);
      res.writeHead(204);
      return res.end();
    }
  }

  // Fallback
  json(res, 404, { message: "Endpoint not found." });
});

server.listen(PORT, () => {
  console.log(`Vehicle Service mock running on port ${PORT}`);
});
