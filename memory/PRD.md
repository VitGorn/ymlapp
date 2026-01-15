# YML Control - Unified Project

## Обзор

Единый проект React Native/Expo для управления IoT устройствами YML Control.
Поддерживает платформы: **Android**, **iOS**, **Web**.

## Структура проекта

```
/app/
├── api/                    # Backend API (FastAPI прокси для web)
│   ├── server.py
│   ├── requirements.txt
│   └── .env
├── app/                    # Expo Router страницы
│   ├── _layout.tsx         # Главный layout
│   ├── index.tsx           # Стартовая страница
│   ├── login.tsx           # Авторизация
│   ├── home.tsx            # Домашняя страница
│   ├── deviceList.tsx      # Список устройств
│   └── device/[id].tsx     # Страница устройства
├── components/
│   ├── context/            # React контексты
│   ├── modules/            # UI компоненты
│   │   ├── Auth/           # Авторизация
│   │   ├── Devices/        # Карточки устройств
│   │   ├── Device/         # Страница устройства
│   │   └── SettingsMode/   # Настройка (Bluetooth)
│   └── services/           # Сервисы
│       ├── WebApi.ts       # API клиент
│       ├── bluetooth/      # Bluetooth (только мобильные)
│       ├── WifiService.ts  # WiFi (только мобильные)
│       └── PlatformService.ts  # Определение платформы
├── assets/                 # Изображения, иконки
├── backend/                # Оригинальный backend (для supervisor)
├── package.json            # Expo зависимости
├── app.json                # Expo конфигурация
└── .env                    # Переменные окружения
```

## Запуск

### Web (разработка)
```bash
# Backend API
cd /app/backend && uvicorn server:app --host 0.0.0.0 --port 8001 --reload

# Expo Web
yarn web
```

### Android
```bash
yarn android
```

### iOS
```bash
yarn ios
```

## Платформо-зависимые функции

| Функция | Web | Android | iOS |
|---------|-----|---------|-----|
| Авторизация | ✅ | ✅ | ✅ |
| Список устройств | ✅ | ✅ | ✅ |
| Просмотр параметров | ✅ | ✅ | ✅ |
| Управление уставками | ⚠️ | ✅ | ✅ |
| Графики | ✅ | ✅ | ✅ |
| Расписание | ✅ | ✅ | ✅ |
| Bluetooth настройка | ❌ | ✅ | ✅ |
| WiFi настройка | ❌ | ✅ | ✅ |
| Обновление прошивки | ❌ | ✅ | ✅ |
| Push-уведомления | ❌ | ✅ | ✅ |

⚠️ - Требуется реальный GUID устройства (получается через Bluetooth)

## API

### Для мобильных приложений
Напрямую к `https://yml-control.com/api/`

### Для Web
Через backend прокси на `/api/` для избежания CORS:
- `/api/app-v2/*` - универсальный прокси
- Или специфичные эндпоинты: `/api/auth/*`, `/api/devices`, etc.

## Типы устройств

1. **yml-tr** - Терморегулятор (фиолетовый)
2. **STEN3** - Контроллер котла (оранжевый)
3. **STEN3Heater** - Обогреватель (фиолетовый)

## Изменения для Web

1. `WebApi.ts` - использует прокси URL для web
2. `DevicesList.tsx` - скрыта кнопка добавления устройства
3. `*Block.tsx` - убрано сообщение о привязке для web
4. `YmlAppContext.tsx` - отключены push-уведомления для web
5. `bluetooth/*.web.ts` - заглушки для Bluetooth
6. `WifiService.web.ts` - заглушка для WiFi
