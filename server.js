import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { query } from './db.js';

const app = express();
const port = process.env.PORT || 10000;
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

app.use(helmet());
app.use(cors({ origin: frontendUrl, credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', async (_req, res) => {
  try {
    await query('SELECT 1');
    res.json({ ok: true, service: 'rentconnect-api' });
  } catch (error) {
    res.status(500).json({ ok: false, error: 'database_unreachable' });
  }
});

app.get('/api/properties', async (req, res) => {
  const { location, verified, minPrice, maxPrice } = req.query;
  const conditions = [];
  const values = [];

  if (location) {
    values.push(`%${location}%`);
    conditions.push(`location_area ILIKE $${values.length}`);
  }

  if (verified === 'true') {
    conditions.push('verified = true');
  }

  if (minPrice) {
    values.push(minPrice);
    conditions.push(`price_ngn >= $${values.length}`);
  }

  if (maxPrice) {
    values.push(maxPrice);
    conditions.push(`price_ngn <= $${values.length}`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `
    SELECT id, title, description, bedrooms, bathrooms, price_ngn, location_area, verified, status, created_at
    FROM properties
    ${whereClause}
    ORDER BY created_at DESC
    LIMIT 50
  `;

  const result = await query(sql, values);
  res.json(result.rows);
});

app.post('/api/properties', async (req, res) => {
  const {
    title,
    description = '',
    bedrooms = 1,
    bathrooms = 1,
    price_ngn,
    location_area,
    verified = false,
  } = req.body;

  if (!title || !price_ngn || !location_area) {
    return res.status(400).json({ error: 'title, price_ngn, and location_area are required' });
  }

  const result = await query(
    `INSERT INTO properties (title, description, bedrooms, bathrooms, price_ngn, location_area, verified)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING id, title, price_ngn, location_area, verified, created_at`,
    [title, description, bedrooms, bathrooms, price_ngn, location_area, verified]
  );

  res.status(201).json(result.rows[0]);
});

app.put('/api/properties/:id/verify', async (req, res) => {
  const result = await query(
    `UPDATE properties SET verified = true WHERE id = $1 RETURNING id, title, verified`,
    [req.params.id]
  );

  if (!result.rowCount) {
    return res.status(404).json({ error: 'property_not_found' });
  }

  res.json(result.rows[0]);
});

app.post('/api/inspections', async (req, res) => {
  const { property_id, user_id, inspection_at, fee_ngn = 5000 } = req.body;

  if (!property_id || !user_id || !inspection_at) {
    return res.status(400).json({ error: 'property_id, user_id, and inspection_at are required' });
  }

  const result = await query(
    `INSERT INTO inspections (property_id, user_id, inspection_at, fee_ngn)
     VALUES ($1,$2,$3,$4)
     RETURNING id, property_id, user_id, inspection_at, fee_ngn, status`,
    [property_id, user_id, inspection_at, fee_ngn]
  );

  res.status(201).json(result.rows[0]);
});

app.get('/api/admin/stats', async (_req, res) => {
  const [properties, inspections, verified] = await Promise.all([
    query('SELECT COUNT(*)::int AS count FROM properties'),
    query('SELECT COUNT(*)::int AS count FROM inspections'),
    query('SELECT COUNT(*)::int AS count FROM properties WHERE verified = true'),
  ]);

  res.json({
    total_properties: properties.rows[0].count,
    total_inspections: inspections.rows[0].count,
    verified_properties: verified.rows[0].count,
  });
});

app.listen(port, () => {
  console.log(`RentConnect API listening on port ${port}`);
});
