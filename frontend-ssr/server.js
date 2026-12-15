import express from 'express';
import cors from 'cors';
import axios from 'axios';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = 3000;
const GATEWAY = 'http://localhost:4000';

const app = express();
app.use(cors());
app.use(express.json());

// Читаем HTML-шаблон один раз при старте
const htmlTemplate = readFileSync(join(__dirname, 'index.html'), 'utf-8');

// ===== BFF-логика трансформации данных =====
// Экспортируется для тестов (unit-tests)
export function transformForMobile(authData, productsData) {
  const user = authData?.user || null;
  const products = (productsData?.products || []).map(p => ({
    id: p.id,
    name: p.name,
    price: p.price,
    category: p.category,
  }));
  return {
    screen: 'home',
    user,
    products,
    meta: { title: 'MyTests Store', total: products.length },
  };
}

export function transformForWeb(authData, productsData) {
  const user = authData?.user || null;
  const products = productsData?.products || [];
  return { user, products, title: 'MyTests Store' };
}

// ===== Маршруты =====

// SSR: отдаём готовый HTML для браузера
app.get('/', async (req, res) => {
  try {
    const [{ data: authData }, { data: productsData }] = await Promise.all([
      axios.get(`${GATEWAY}/api/auth/profile`, {
        headers: { authorization: req.headers.authorization || '' },
        validateStatus: () => true,
      }),
      axios.get(`${GATEWAY}/api/products`),
    ]);

    const state = transformForWeb(authData, productsData);
    const productsHTML = state.products.map(p => `
      <div class="card">
        <div class="card-img">📦</div>
        <div class="card-body">
          <h3>${p.name}</h3>
          <span class="category">${p.category}</span>
          <p class="desc">${p.description || ''}</p>
          <div class="price">$${p.price}</div>
        </div>
      </div>
    `).join('');

    const userHTML = state.user
      ? `Logged in as <strong>${state.user.name}</strong> (${state.user.email})`
      : '<a href="/login">Login</a>';

    const html = htmlTemplate
      .replace('{{TITLE}}', state.title)
      .replace('{{HEADING}}', `All Products (${state.products.length})`)
      .replace('{{USER_INFO}}', userHTML)
      .replace('{{PRODUCTS}}', productsHTML)
      .replace('{{STATE}}', JSON.stringify(state));

    res.set('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (err) {
    res.status(500).send(`<h1>Server Error</h1><p>${err.message}</p>`);
  }
});

// BFF API: отдаём оптимизированный JSON для мобильных клиентов
app.get('/api/feed', async (req, res) => {
  try {
    const clientType = req.headers['x-client-type'];
    const [{ data: authData }, { data: productsData }] = await Promise.all([
      axios.get(`${GATEWAY}/api/auth/profile`, {
        headers: { authorization: req.headers.authorization || '' },
        validateStatus: () => true,
      }),
      axios.get(`${GATEWAY}/api/products`),
    ]);

    if (clientType === 'mobile') {
      const feed = transformForMobile(authData, productsData);
      return res.json(feed);
    }

    const feed = transformForWeb(authData, productsData);
    res.json(feed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Эндпоинт для логина (перенаправляет через gateway)
app.post('/api/login', async (req, res) => {
  try {
    const { data } = await axios.post(`${GATEWAY}/api/auth/token`, req.body);
    res.json(data);
  } catch (err) {
    const status = err.response?.status || 500;
    res.status(status).json(err.response?.data || { error: 'Login failed' });
  }
});

// Health check
app.get('/health', (_req, res) => res.json({ service: 'frontend-ssr', status: 'ok' }));

app.listen(PORT, () => {
  console.log(`[frontend-ssr] running on http://localhost:${PORT}`);
  console.log(`  SSR:        http://localhost:${PORT}/`);
  console.log(`  BFF API:    http://localhost:${PORT}/api/feed`);
  console.log(`  Login:      http://localhost:${PORT}/api/login`);
});
