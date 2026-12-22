-- 1. СПИСОК: первые 10 броней с именем клиента и сотрудника.
SELECT b.id, c.full_name AS client, e.full_name AS employee,
       b.created_at, b.due_date, b.status
FROM bookings b
JOIN clients c ON c.id = b.client_id
JOIN employees e ON e.id = b.employee_id
ORDER BY b.created_at DESC, b.id ASC
LIMIT 10;

-- 2. ПОИСК: клиенты с «Ан» и открытой бронью.
SELECT c.id, c.full_name, c.phone, b.id AS booking_id, b.status
FROM clients c
JOIN bookings b ON b.client_id = c.id
WHERE c.full_name ILIKE '%Ан%'
  AND b.status = 'open'
ORDER BY c.id;

-- 2b. Тот же поиск с «Ив».
SELECT c.id, c.full_name, c.phone, b.id AS booking_id, b.status
FROM clients c
JOIN bookings b ON b.client_id = c.id
WHERE c.full_name ILIKE '%Ив%'
  AND b.status = 'open'
ORDER BY c.id;

-- 3. КАРТОЧКА/СПИСОК ОПЕРАЦИЙ: длительность и статус.
SELECT bi.id, b.id AS booking_id, c.full_name AS client,
       u.serial_number, d.name AS device,
       b.created_at,
       COALESCE(bi.returned_at::text, '—') AS returned_at,
       CASE
         WHEN bi.returned_at IS NULL
           THEN (DATE '2026-03-01' - b.created_at::date)
         ELSE (bi.returned_at::date - b.created_at::date)
       END AS days,
       CASE
         WHEN bi.returned_at IS NULL THEN 'На руках'
         ELSE 'Возвращён'
       END AS status_text
FROM booking_items bi
JOIN bookings b ON b.id = bi.booking_id
JOIN clients c ON c.id = b.client_id
JOIN device_units u ON u.id = bi.unit_id
JOIN devices d ON d.id = u.device_id
ORDER BY bi.id
LIMIT 20;