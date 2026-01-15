# YML Control Web Application

## Обзор проекта

Веб-приложение для управления IoT устройствами YML Control (терморегуляторы, контроллеры, обогреватели). Конвертировано из React Native/Expo приложения в веб-версию с сохранением функциональности для Android/iOS.

## Ключевые особенности

### Реализованный функционал (Web API)

1. **Авторизация**
   - Проверка email (новый/существующий пользователь)
   - Регистрация с кодом активации
   - Вход в систему
   - Восстановление пароля
   - Выход из системы

2. **Список устройств**
   - Загрузка всех устройств пользователя
   - Отображение статуса (онлайн/оффлайн)
   - Карточки устройств с цветовой кодировкой по типу
   - Переключение темы (светлая/темная)

3. **Управление устройством**
   - Просмотр параметров
   - Редактирование уставки температуры
   - Изменение названия устройства
   - Просмотр графиков (день/месяц)
   - Расписание (просмотр, вкл/выкл)
   - Датчики (просмотр)

### НЕ реализовано для веб (только мобильные)

- ❌ Bluetooth подключение
- ❌ WiFi сканирование и настройка
- ❌ Обновление прошивки
- ❌ Push-уведомления (Firebase)

## Типы устройств

1. **yml-tr** - Терморегулятор (фиолетовый)
2. **STEN3** - Контроллер (оранжевый)
3. **STEN3Heater** - Обогреватель (фиолетовый)

## Технический стек

### Backend (FastAPI)
- Прокси для API yml-control.com
- Endpoints для авторизации, устройств, графиков, расписания
- MongoDB для локального хранения (опционально)

### Frontend (React)
- React 19 + React Router
- Tailwind CSS + shadcn/ui компоненты
- Recharts для графиков
- Sonner для уведомлений
- Context API для состояния

## API Endpoints

### Авторизация
- `POST /api/auth/check-email` - проверка email
- `POST /api/auth/login` - вход/регистрация
- `POST /api/auth/request-activation` - запрос активации
- `POST /api/auth/request-password-reset` - запрос сброса пароля
- `POST /api/auth/password-reset` - сброс пароля

### Устройства
- `GET /api/devices` - список устройств
- `GET /api/device/{id}` - информация об устройстве
- `POST /api/device/control` - сохранение параметра
- `POST /api/device/name` - изменение названия

### Графики
- `GET /api/device/{id}/chart/yml-tr`
- `GET /api/device/{id}/chart/sten3`
- `GET /api/device/{id}/chart/sten3-heater`

### Расписание
- `GET /api/device/{id}/schedule`
- `POST /api/device/schedule`
- `POST /api/device/use-schedule`

## Структура файлов

```
/app/
├── backend/
│   └── server.py          # FastAPI сервер с прокси
├── frontend/
│   └── src/
│       ├── App.js         # Главный компонент
│       ├── context/       # Auth, Devices, Theme контексты
│       ├── lib/api.js     # API клиент
│       └── pages/         # Login, Devices, Device страницы
```

## Внешний API

Все запросы проксируются к: `https://yml-control.com/api/`

Авторизация через `authKey` параметр в query string.
