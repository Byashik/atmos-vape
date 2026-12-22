-- Сценарий А: успешная бронь
BEGIN;

SELECT id, status FROM device_units WHERE id IN (1,4);

INSERT INTO bookings (client_id, employee_id, due_date, status)
VALUES (1, 1, '2026-03-10', 'open')
RETURNING id;

INSERT INTO booking_items (booking_id, unit_id) VALUES (21, 1), (21, 4);

UPDATE device_units SET status = 'booked' WHERE id IN (1,4);

COMMIT;

SELECT * FROM bookings WHERE id = 21;
SELECT * FROM booking_items WHERE booking_id = 21;
SELECT id, status FROM device_units WHERE id IN (1,4);

-- Сценарий Б: ошибка после первого шага
BEGIN;

INSERT INTO bookings (client_id, employee_id, due_date, status)
VALUES (2, 1, '2026-03-12', 'open')
RETURNING id;

-- Ошибка: unit_id = 9999 не существует
INSERT INTO booking_items (booking_id, unit_id) VALUES (22, 9999);

ROLLBACK;

SELECT * FROM bookings WHERE id = 22;
SELECT * FROM booking_items WHERE booking_id = 22;