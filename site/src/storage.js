const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');
const requestsFile = path.join(dataDir, 'service-requests.json');
const servicesFile = path.join(dataDir, 'services.json');

function ensureFiles() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(requestsFile)) fs.writeFileSync(requestsFile, '[]', 'utf-8');
  if (!fs.existsSync(servicesFile)) fs.writeFileSync(servicesFile, '[]', 'utf-8');
}

function readRequests() {
  ensureFiles();
  const raw = fs.readFileSync(requestsFile, 'utf-8');
  try { return JSON.parse(raw); } catch { return []; }
}

function writeRequests(requests) {
  ensureFiles();
  fs.writeFileSync(requestsFile, JSON.stringify(requests, null, 2), 'utf-8');
}

module.exports = { readRequests, writeRequests };
function readServices(){ ensureFiles(); const raw = fs.readFileSync(servicesFile, 'utf-8'); try { return JSON.parse(raw);} catch { return []; } }
function writeServices(services){ ensureFiles(); fs.writeFileSync(servicesFile, JSON.stringify(services, null, 2), 'utf-8'); }

module.exports.readServices = readServices;
module.exports.writeServices = writeServices;


