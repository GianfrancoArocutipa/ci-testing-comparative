// src/server.js — real entry point (not used by the tests)
const { createApp } = require('./app');
const PORT = process.env.PORT || 3000;
createApp().listen(PORT, () => console.log(`Workshop API listening on :${PORT}`));
