import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // --- REAL HOSTING API ROUTES ---
  
  // 1. Node Management (Where the real servers are)
  app.get("/api/nodes", (req, res) => {
    res.json([
      { id: 'node-1', name: 'US-East-1', status: 'online', load: 45, ip: '192.168.1.100' },
      { id: 'node-2', name: 'EU-West-1', status: 'online', load: 12, ip: '192.168.1.101' },
      { id: 'node-3', name: 'IN-South-1', status: 'online', load: 22, ip: '192.168.1.102' }
    ]);
  });

  // 2. Server Lifecycle (Start/Stop/Restart)
  app.post("/api/servers/:id/action", (req, res) => {
    const { action } = req.body;
    console.log(`Executing ${action} on server ${req.params.id}`);
    // In a real hosting, this would call the Pterodactyl API or a Docker container
    res.json({ status: 'success', message: `Server ${action} initiated.` });
  });

  // 3. Billing (Stripe Integration Placeholder)
  app.post("/api/billing/checkout", (req, res) => {
    res.json({ url: 'https://checkout.stripe.com/pay/...' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VECTRHOST Backend running on http://localhost:${PORT}`);
  });
}

startServer();
