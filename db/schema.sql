DROP TABLE IF EXISTS caravans;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id serial PRIMARY KEY,
  username text NOT NULL UNIQUE,
  password text NOT NULL
);

CREATE TABLE caravans (
  id serial PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  camels integer NOT NULL CHECK (camels IN (1, 2, 3)),
  water integer NOT NULL CHECK (water >= 0),
  salt integer NOT NULL DEFAULT 0 CHECK (salt >= 0),
  salt_delivered integer NOT NULL DEFAULT 0 CHECK (salt_delivered >= 0),
score integer NOT NULL DEFAULT 0 CHECK (score >= 0),
  gold integer NOT NULL CHECK (gold >= 0),
  has_guide boolean NOT NULL,
  current_scene text NOT NULL DEFAULT 'sijilmasa',
  days_elapsed integer NOT NULL DEFAULT 0 CHECK (days_elapsed >= 0),
  days_without_water integer NOT NULL DEFAULT 0
    CHECK (days_without_water >= 0),
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'completed', 'perished'))
  
);
