DROP TABLE IF EXISTS booking_items CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS device_units CASCADE;
DROP TABLE IF EXISTS devices CASCADE;
DROP TABLE IF EXISTS employees CASCADE;
DROP TABLE IF EXISTS clients CASCADE;

CREATE TABLE clients (
    id          SERIAL PRIMARY KEY,
    full_name   VARCHAR(120) NOT NULL,
    phone       VARCHAR(20)  NOT NULL UNIQUE,
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE employees (
    id          SERIAL PRIMARY KEY,
    full_name   VARCHAR(120) NOT NULL,
    position    VARCHAR(80)  NOT NULL
);

CREATE TABLE devices (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(80)  NOT NULL UNIQUE,
    price       NUMERIC(10,2) NOT NULL CHECK (price >= 0)
);

CREATE TABLE device_units (
    id            SERIAL PRIMARY KEY,
    device_id     INTEGER NOT NULL REFERENCES devices(id) ON DELETE RESTRICT,
    serial_number VARCHAR(60) NOT NULL UNIQUE,
    status        VARCHAR(20) NOT NULL CHECK (status IN ('available','booked','sold'))
);

CREATE TABLE bookings (
    id          SERIAL PRIMARY KEY,
    client_id   INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
    employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    due_date    DATE,
    status      VARCHAR(20) NOT NULL CHECK (status IN ('open','closed'))
);

CREATE TABLE booking_items (
    id          SERIAL PRIMARY KEY,
    booking_id  INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    unit_id     INTEGER NOT NULL REFERENCES device_units(id) ON DELETE RESTRICT,
    returned_at TIMESTAMP,
    UNIQUE (booking_id, unit_id)
);