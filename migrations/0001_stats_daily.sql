-- Solo contadores anonimos de uso: sin nombres, telefonos ni datos clinicos.
CREATE TABLE IF NOT EXISTS stats_daily (
  day TEXT NOT NULL,
  type TEXT NOT NULL,
  section TEXT NOT NULL,
  source TEXT NOT NULL,
  service TEXT NOT NULL,
  total INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, type, section, source, service)
);
