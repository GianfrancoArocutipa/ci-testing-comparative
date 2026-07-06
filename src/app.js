// src/app.js
// A small REST API for a vehicle-workshop management system.
// Exported WITHOUT calling listen() so Supertest can drive it directly.

const express = require('express');

const API_KEY = process.env.API_KEY || 'workshop-secret';
const PLATE_REGEX = /^[A-Z]{3}-\d{3}$/; // Peruvian-style plate: ABC-123

function createApp() {
  const app = express();
  app.use(express.json());

  // In-memory store (reset per app instance → isolated tests)
  const vehicles = [
    { plate: 'ABC-123', owner: 'Maria Lopez', model: 'Toyota Hilux', status: 'in_service' },
    { plate: 'XYZ-789', owner: 'Jose Quispe', model: 'Kia Rio', status: 'ready' },
  ];

  // GET /api/vehicles — list all vehicles (optional ?status= filter)
  app.get('/api/vehicles', (req, res) => {
    const { status } = req.query;
    const result = status ? vehicles.filter(v => v.status === status) : vehicles;
    res.json({ count: result.length, data: result });
  });

  // GET /api/vehicles/:plate — fetch one vehicle
  app.get('/api/vehicles/:plate', (req, res) => {
    const vehicle = vehicles.find(v => v.plate === req.params.plate);
    if (!vehicle) {
      return res.status(404).json({ error: `Vehicle ${req.params.plate} not found` });
    }
    res.json(vehicle);
  });

  // POST /api/vehicles — register a vehicle (requires API key)
  app.post('/api/vehicles', (req, res) => {
    if (req.get('x-api-key') !== API_KEY) {
      return res.status(401).json({ error: 'Missing or invalid API key' });
    }

    const { plate, owner, model } = req.body;
    const errors = [];
    if (!plate || !PLATE_REGEX.test(plate)) errors.push('plate must match ABC-123 format');
    if (!owner) errors.push('owner is required');
    if (!model) errors.push('model is required');
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    if (vehicles.some(v => v.plate === plate)) {
      return res.status(409).json({ error: `Vehicle ${plate} already registered` });
    }

    const vehicle = { plate, owner, model, status: 'received' };
    vehicles.push(vehicle);
    res.status(201).location(`/api/vehicles/${plate}`).json(vehicle);
  });

  return app;
}

module.exports = { createApp };
