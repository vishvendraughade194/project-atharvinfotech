const path = require('path');
const express = require('express');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || 'admin123';

// Middleware
app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// View engine
app.set('views', path.join(__dirname, '..', 'views'));
app.set('view engine', 'ejs');

// Data (simple in-memory for now)
const productCategories = [
  { slug: 'projectors', name: 'Projectors' },
  { slug: 'smart-boards', name: 'Smart Boards' },
  { slug: 'smart-panels', name: 'Smart Panels' },
];

const products = [
  { id: 'p1', category: 'projectors', name: '4K Laser Projector', price: 1299, img: '/img/projector-4k.svg', description: 'Ultra-bright 4K HDR laser projector ideal for conference rooms.', features: ['4K HDR', '3000 ANSI Lumens', 'Laser Light Source'] },
  { id: 'p2', category: 'projectors', name: 'Portable LED Projector', price: 399, img: '/img/projector-portable.svg', description: 'Compact, lightweight projector for portable presentations.', features: ['1080p', '800 ANSI Lumens', 'Auto Keystone'] },
  { id: 'b1', category: 'smart-boards', name: 'Interactive Smart Board 75"', price: 2799, img: '/img/smartboard-75.svg', description: 'Large-format interactive board with multi-touch support.', features: ['Multi-touch', '4K', 'Wireless Casting'] },
  { id: 'b2', category: 'smart-boards', name: 'Interactive Smart Board 65"', price: 1999, img: '/img/smartboard-65.svg', description: 'Versatile 65-inch smart board for classrooms and offices.', features: ['Multi-touch', '4K', 'Annotation Suite'] },
  { id: 's1', category: 'smart-panels', name: 'Smart Panel 86" Pro', price: 3999, img: '/img/panel-86.svg', description: 'Premium 86-inch panel with 20-point touch and Android OS.', features: ['4K', '20-Point Touch', 'Android OS'] },
  { id: 's2', category: 'smart-panels', name: 'Smart Panel 55"', price: 1899, img: '/img/panel-55.svg', description: 'Affordable 55-inch panel with built-in speakers.', features: ['4K', '10-Point Touch', 'Built-in Speakers'] },
];

// Testimonials (simple static data)
const testimonials = [
  { name: 'Riya S.', role: 'School Admin', quote: 'Smooth installation and responsive support. Our classrooms love the new smart boards.' },
  { name: 'Amit K.', role: 'IT Manager', quote: 'Great advice on choosing the right projector. Excellent after-sales service.' },
  { name: 'Neha P.', role: 'Founder', quote: 'The smart panel has transformed our meeting room. Fast delivery and setup.' },
];

// Services catalog (load from storage, seed if empty)
const { readServices, writeServices } = require('./storage');
let services = readServices();
if (!Array.isArray(services) || services.length === 0) {
  services = [
    { slug: 'cctv-installation', name: 'CCTV Installation', short: 'Surveillance setup for homes and offices.', features: ['Site Survey', 'Camera Placement', 'DVR/NVR Configuration', 'Mobile Viewing'], icon: '🔒' },
    { slug: 'networking-setup', name: 'Networking Setup', short: 'Reliable LAN/WAN and Wi‑Fi deployments.', features: ['Structured Cabling', 'Switch/Router Setup', 'VLANs', 'Network Security'], icon: '🌐' },
    { slug: 'biometric-attendance', name: 'Biometric Attendance Machine', short: 'Attendance devices with software integration.', features: ['Device Installation', 'User Enrollment', 'Timesheet Integration'], icon: '🖐️' },
    { slug: 'server-installation', name: 'Server Installation Support', short: 'On-prem server setup and hardening.', features: ['Rack & Power', 'OS Install', 'RAID', 'Backups'], icon: '🖥️' },
    { slug: 'wifi-zone', name: 'Wifi Zone', short: 'Campus and multi-AP Wi‑Fi planning and rollout.', features: ['Heatmap Planning', 'AP Mounting', 'Controller Setup', 'Captive Portal'], icon: '📶' },
    { slug: 'software-installation', name: 'Software Installation Support', short: 'OS and application deployment at scale.', features: ['OS Imaging', 'Driver Packages', 'Patch Management'], icon: '💿' },
    { slug: 'computer-laptop-repair', name: 'Computer-Laptop Repairing', short: 'Diagnostics, parts replacement, and tuning.', features: ['SSD/RAM Upgrades', 'Thermal Service', 'OS Restore'], icon: '💻' },
    { slug: 'printer-projector-repair', name: 'Printer-Projector Repairing', short: 'Maintenance and repairs for printers and projectors.', features: ['Lamp Replacement', 'Optics Clean', 'Calibration'], icon: '🛠️' },
    { slug: 'intercom-system', name: 'Intercom System', short: 'Audio/video intercom installation and support.', features: ['Wiring', 'Panel Setup', 'Integration'], icon: '📞' },
    { slug: 'interactive-smart-panel', name: 'Interactive Smart Panel', short: 'Installation, calibration, and training.', features: ['Mounting', 'Firmware', 'User Training'], icon: '🖊️' },
    { slug: 'new-refurbished-desktop-laptop', name: 'New-Refurbished Desktop-Laptop', short: 'Sales and setup of new/refurbished systems.', features: ['Spec Consultation', 'OS Setup', 'Warranty'], icon: '🧩' },
    { slug: 'computer-peripherals', name: 'Computer And Peripherals', short: 'Keyboards, mice, UPS, and accessories.', features: ['Recommendation', 'Supply', 'Warranty Support'], icon: '🧰' },
  ];
  writeServices(services);
}

// Routes
app.get('/', (req, res) => {
  res.render('pages/home', { productCategories, testimonials });
});

app.get('/products', (req, res) => {
  const q = (req.query.q || '').toString().trim().toLowerCase();
  const min = Number.isFinite(Number(req.query.min)) ? Number(req.query.min) : null;
  const max = Number.isFinite(Number(req.query.max)) ? Number(req.query.max) : null;
  let filtered = products;
  if (q) {
    filtered = filtered.filter(p => [p.name, p.description, ...(p.features || [])].join(' ').toLowerCase().includes(q));
  }
  if (min !== null) filtered = filtered.filter(p => p.price >= min);
  if (max !== null) filtered = filtered.filter(p => p.price <= max);
  const breadcrumbs = [ { href: '/', label: 'Home' }, { href: '/products', label: 'Products' } ];
  res.render('pages/products', { productCategories, products: filtered, activeCategory: 'all', breadcrumbs, q, min, max });
});

app.get('/products/:category', (req, res) => {
  const { category } = req.params;
  const q = (req.query.q || '').toString().trim().toLowerCase();
  const min = Number.isFinite(Number(req.query.min)) ? Number(req.query.min) : null;
  const max = Number.isFinite(Number(req.query.max)) ? Number(req.query.max) : null;
  let filtered = products.filter(p => p.category === category);
  if (q) {
    filtered = filtered.filter(p => [p.name, p.description, ...(p.features || [])].join(' ').toLowerCase().includes(q));
  }
  if (min !== null) filtered = filtered.filter(p => p.price >= min);
  if (max !== null) filtered = filtered.filter(p => p.price <= max);
  const categoryExists = productCategories.some(c => c.slug === category);
  if (!categoryExists) {
    return res.status(404).render('pages/404', { message: 'Category not found', productCategories });
  }
  const breadcrumbs = [ { href: '/', label: 'Home' }, { href: '/products', label: 'Products' }, { href: `/products/${category}`, label: category } ];
  res.render('pages/products', { productCategories, products: filtered, activeCategory: category, breadcrumbs, q, min, max });
});

app.get('/services', (req, res) => {
  res.render('pages/services', { productCategories, services });
});

app.get('/services/:slug', (req, res) => {
  const { slug } = req.params;
  const svc = services.find(s => s.slug === slug);
  if (!svc) {
    return res.status(404).render('pages/404', { message: 'Service not found', productCategories });
  }
  res.render('pages/service-detail', { productCategories, service: svc });
});

app.get('/contact', (req, res) => {
  res.render('pages/contact', { productCategories });
});

app.get('/about', (req, res) => {
  res.render('pages/about', { productCategories });
});

// Compare page - expects ids as comma-separated: /compare?ids=p1,p2
app.get('/compare', (req, res) => {
  const idsParam = (req.query.ids || '').toString();
  const ids = idsParam.split(',').map(v => v.trim()).filter(Boolean);
  const selected = products.filter(p => ids.includes(p.id));
  if (selected.length === 0) {
    return res.render('pages/compare', { productCategories, selected: [], message: 'No products selected for comparison.' });
  }
  res.render('pages/compare', { productCategories, selected, message: '' });
});

// Service request handling (JSON file persistence)
const { readRequests, writeRequests } = require('./storage');
let serviceRequests = readRequests();

app.post('/service-request', (req, res) => {
  const { name, email, phone, productType, serviceType, message } = req.body;
  if (!name || !email || !productType) {
    return res.status(400).render('pages/services', { productCategories, services, error: 'Please fill required fields.' });
  }
  const entry = {
    id: `${Date.now()}`,
    name,
    email,
    phone,
    productType,
    serviceType: serviceType || '',
    message: message || '',
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  serviceRequests.push(entry);
  writeRequests(serviceRequests);
  res.render('pages/success', { productCategories, title: 'Request Submitted', detail: 'We have received your request. Our team will contact you shortly.' });
});

// Simple APIs
app.get('/api/products', (req, res) => {
  res.json({ categories: productCategories, products });
});

app.post('/api/service-requests', (req, res) => {
  const { name, email, phone, productType, message } = req.body;
  if (!name || !email || !productType) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  const entry = {
    id: `${Date.now()}`,
    name,
    email,
    phone,
    productType,
    message: message || '',
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  serviceRequests.push(entry);
  writeRequests(serviceRequests);
  res.status(201).json(entry);
});

// Admin endpoints (simple key-based auth via query/header)
function isAuthorized(req){
  const key = req.query.key || req.headers['x-admin-key'];
  return key === ADMIN_KEY;
}

app.get('/admin/requests', (req, res) => {
  if(!isAuthorized(req)) return res.status(401).send('Unauthorized');
  res.render('pages/admin-requests', { productCategories, requests: serviceRequests, query: req.query });
});

app.post('/admin/requests/:id/status', (req, res) => {
  if(!isAuthorized(req)) return res.status(401).send('Unauthorized');
  const { id } = req.params;
  const { status } = req.body;
  const allowed = new Set(['new','in_progress','resolved','cancelled']);
  if(!allowed.has(status)) return res.status(400).send('Invalid status');
  const idx = serviceRequests.findIndex(r => r.id === id);
  if(idx === -1) return res.status(404).send('Not found');
  serviceRequests[idx].status = status;
  writeRequests(serviceRequests);
  res.redirect(`/admin/requests?key=${encodeURIComponent(req.query.key || '')}`);
});

// Admin services manager
app.get('/admin/services', (req, res) => {
  if(!isAuthorized(req)) return res.status(401).send('Unauthorized');
  res.render('pages/admin-services', { productCategories, services, query: req.query });
});

function toSlug(str){
  return str.toString().toLowerCase().trim().replace(/[^a-z0-9\s-]/g,'').replace(/\s+/g,'-').replace(/-+/g,'-');
}

app.post('/admin/services', (req, res) => {
  if(!isAuthorized(req)) return res.status(401).send('Unauthorized');
  let { slug, name, short, icon, features } = req.body;
  if (!slug && name) slug = toSlug(name);
  slug = toSlug(slug || '');
  if(!slug || !name){ return res.status(400).send('Missing slug or name'); }
  const exists = services.findIndex(s => s.slug === slug);
  const entry = { slug, name, short: short || '', icon: icon || '', features: (features ? features.split(',').map(s => s.trim()).filter(Boolean) : []) };
  if (exists >= 0) { services[exists] = entry; } else { services.push(entry); }
  writeServices(services);
  res.redirect(`/admin/services?key=${encodeURIComponent(req.query.key || '')}`);
});

app.post('/admin/services/delete/:slug', (req, res) => {
  if(!isAuthorized(req)) return res.status(401).send('Unauthorized');
  const { slug } = req.params;
  const idx = services.findIndex(s => s.slug === slug);
  if (idx >= 0) services.splice(idx,1);
  writeServices(services);
  res.redirect(`/admin/services?key=${encodeURIComponent(req.query.key || '')}`);
});

// 404
app.use((req, res) => {
  res.status(404).render('pages/404', { message: 'Page not found', productCategories });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


