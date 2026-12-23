# AtmΩs — внутренний сервис сотрудника вейп-шопа

## 1. Название и задача сотрудника
**Сервис:** AtmΩs — внутренний веб-интерфейс вейп-шопа.
**Сотрудник:** администратор зала (продавец-консультант).
**Задача:** найти клиента, проверить свободные устройства/жижи, оформить бронь на имя клиента и выдать её.

## 2. Сценарий от начала до конца
1. Сотрудник открывает интерфейс и ищет клиента по имени или телефону.
2. Выбирает клиента из списка.
3. Смотрит каталог устройств (Xros 5/6/Pro) и жиж (CHROME, Brusko и т.д.).
4. Отмечает свободные экземпляры (устройства) и добавляет их в бронь.
5. Нажимает «Оформить бронь».
6. Создаётся запись в `bookings`, а для каждого выбранного экземпляра — запись в `booking_items`.
7. Экземпляр получает статус «В брони».

## 3. Правила данных
- Одна бронь может включать **несколько экземпляров** (M:N через `booking_items`).
- Один экземпляр не может одновременно быть в двух активных бронях.
- После возврата экземпляр снова доступен.
- Клиент обязателен, бронь без позиций не сохраняется.
- Сотрудник, оформивший бронь, фиксируется в `bookings.employee_id`.

## 4. Вопрос для отчёта
**Какие выдачи (брони) просрочены на выбранную дату?**
(Сравниваем `booking_items.returned_at` с плановой датой возврата или текущей датой.)

## 5. Схема БД (ДЗ 1 — Markdown-таблицы)

### Таблица `clients` — клиенты
| Поле | Тип PostgreSQL | Ключ | Обязательно | Ограничения |
|------|----------------|------|-------------|-------------|
| id | SERIAL | PK | да | — |
| full_name | VARCHAR(120) | — | да | NOT NULL |
| phone | VARCHAR(20) | — | да | UNIQUE |
| created_at | TIMESTAMP | — | да | DEFAULT NOW() |

### Таблица `employees` — сотрудники
| Поле | Тип | Ключ | Обязательно | Ограничения |
|------|-----|------|-------------|-------------|
| id | SERIAL | PK | да | — |
| full_name | VARCHAR(120) | — | да | NOT NULL |
| position | VARCHAR(80) | — | да | NOT NULL |

### Таблица `devices` — модели устройств
| Поле | Тип | Ключ | Обязательно | Ограничения |
|------|-----|------|-------------|-------------|
| id | SERIAL | PK | да | — |
| name | VARCHAR(80) | — | да | UNIQUE |
| price | NUMERIC(10,2) | — | да | CHECK (price >= 0) |

### Таблица `device_units` — экземпляры устройств
| Поле | Тип | Ключ | Обязательно | Ограничения |
|------|-----|------|-------------|-------------|
| id | SERIAL | PK | да | — |
| device_id | INTEGER | FK → devices.id | да | ON DELETE RESTRICT |
| serial_number | VARCHAR(60) | — | да | UNIQUE |
| status | VARCHAR(20) | — | да | CHECK (status IN ('available','booked','sold')) |

### Таблица `bookings` — брони
| Поле | Тип | Ключ | Обязательно | Ограничения |
|------|-----|------|-------------|-------------|
| id | SERIAL | PK | да | — |
| client_id | INTEGER | FK → clients.id | да | ON DELETE RESTRICT |
| employee_id | INTEGER | FK → employees.id | да | ON DELETE RESTRICT |
| created_at | TIMESTAMP | — | да | DEFAULT NOW() |
| due_date | DATE | — | нет (NULL = открытая бронь) | — |
| status | VARCHAR(20) | — | да | CHECK (status IN ('open','closed')) |

### Таблица `booking_items` — позиции брони (связующая M:N)
| Поле | Тип | Ключ | Обязательно | Ограничения |
|------|-----|------|-------------|-------------|
| id | SERIAL | PK | да | — |
| booking_id | INTEGER | FK → bookings.id | да | ON DELETE CASCADE |
| unit_id | INTEGER | FK → device_units.id | да | ON DELETE RESTRICT |
| returned_at | TIMESTAMP | — | нет (NULL = ещё не возвращён) | — |
| UNIQUE(booking_id, unit_id) | — | — | — | — |

### Связи
- `clients 1:N bookings` — `bookings.client_id → clients.id`
- `employees 1:N bookings` — `bookings.employee_id → employees.id`
- `devices 1:N device_units` — `device_units.device_id → devices.id`
- `bookings M:N device_units` через `booking_items` — `booking_items.booking_id → bookings.id`, `booking_items.unit_id → device_units.id`

### Пример нормализации
Вынес `devices` (модели) и `device_units` (экземпляры) в отдельные таблицы, потому что у одной модели много серийных экземпляров. Это убирает дублирование названия и цены и позволяет хранить статус каждого экземпляра отдельно.

## 6. ER-диаграмма (Mermaid, ДЗ 2)

```mermaid
erDiagram
    CLIENTS ||--o{ BOOKINGS : "оформляет"
    EMPLOYEES ||--o{ BOOKINGS : "создаёт"
    BOOKINGS ||--o{ BOOKING_ITEMS : "содержит"
    DEVICE_UNITS ||--o{ BOOKING_ITEMS : "входит в"
    DEVICES ||--o{ DEVICE_UNITS : "имеет экземпляры"

    CLIENTS {
        int id PK
        varchar full_name
        varchar phone
        timestamp created_at
    }
    EMPLOYEES {
        int id PK
        varchar full_name
        varchar position
    }
    DEVICES {
        int id PK
        varchar name
        numeric price
    }
    DEVICE_UNITS {
        int id PK
        int device_id FK
        varchar serial_number
        varchar status
    }
    BOOKINGS {
        int id PK
        int client_id FK
        int employee_id FK
        timestamp created_at
        date due_date
        varchar status
    }
    BOOKING_ITEMS {
        int id PK
        int booking_id FK
        int unit_id FK
        timestamp returned_at
    }
    <!-- обновлено для PR -->
