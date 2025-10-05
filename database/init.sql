CREATE TABLE tenant (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE "user" (
  id SERIAL PRIMARY KEY,
  tenant_id INTEGER REFERENCES tenant(id),
  email TEXT UNIQUE NOT NULL,
  hashed_password TEXT NOT NULL,
  role TEXT NOT NULL, -- importer/agent/admin/customer
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE importer (
  id SERIAL PRIMARY KEY,
  tenant_id INTEGER REFERENCES tenant(id),
  name TEXT NOT NULL,
  contact JSONB,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE product (
  id SERIAL PRIMARY KEY,
  tenant_id INTEGER REFERENCES tenant(id),
  importer_id INTEGER REFERENCES importer(id),
  title TEXT NOT NULL,
  description TEXT,
  sku TEXT,
  supplier_price NUMERIC(12,2),
  agent_price NUMERIC(12,2),
  published BOOLEAN DEFAULT FALSE,
  stock INTEGER DEFAULT 0,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE product_image (
  id SERIAL PRIMARY KEY,
  product_id INTEGER REFERENCES product(id),
  url TEXT NOT NULL,
  position INTEGER DEFAULT 0
);

CREATE TABLE "order" (
  id SERIAL PRIMARY KEY,
  tenant_id INTEGER REFERENCES tenant(id),
  customer_name TEXT,
  customer_contact JSONB,
  total NUMERIC(12,2),
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE order_item (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES "order"(id),
  product_id INTEGER REFERENCES product(id),
  qty INTEGER,
  unit_price NUMERIC(12,2)
);
