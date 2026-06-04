# Frontend Guide — Цифровой диалог эпох

Бэкенд: FastAPI. Swagger с полной документацией: **http://localhost:8000/docs**

---

## Auth flow

```
POST /api/v1/auth/register   { username, password, email? }  → { id, username, ... }
POST /api/v1/auth/login      { username, password }          → { access_token, token_type }
GET  /api/v1/auth/me         (Bearer token)                  → { id, username, email, ... }
```

Токен хранить в `localStorage` или `sessionStorage`. Добавлять в каждый запрос:

```js
headers: { Authorization: `Bearer ${token}` }
```

Токен живёт 30 минут. При 401 → редирект на логин.

---

## Игровой поток

### 1. Старт
```
GET  /api/v1/characters                              → [{ id, full_name, era, bio_short, portrait_url }]
POST /api/v1/debates/create  { char1_id, char2_id, initial_topic }  → { session_id }
```

### 2. Дебаты
```
POST /api/v1/debates/{session_id}/next-turn          → Message
POST /api/v1/debates/{session_id}/user-message       { content }  → Message
GET  /api/v1/debates/{session_id}/messages           → Message[]
GET  /api/v1/debates/history                         → [{ session_id, char1_name, char2_name, last_message_date }]
```

Бэкенд **сам следит за очерёдностью** (char1 → char2 → char1…). Фронт просто дёргает `/next-turn`.

---

## Структура объекта Message

```json
{
  "id": 42,
  "role": "char1",          // "char1" | "char2" | "user"
  "sender_name": "Владимир Ленин",
  "content": "Товарищи! ...",
  "timestamp": "2025-10-27T10:00:00Z",
  "arbitration": {
    "is_error": true,
    "comment": "Анахронизм: персонаж упоминает событие из будущего."
  }
}
```

---

## UX-подсказки

### Арбитр
Если `arbitration.is_error === true` — подсвети реплику (жёлтая рамка / иконка ⚠️) и покажи `comment` по клику. Не блокируй продолжение диалога.

### Режим «Смотреть»
Цикл на фронте: вызывать `/next-turn` → ждать ответа → пауза 1–2 сек → снова. Дать кнопку «Пауза» и «Вмешаться» (→ показать инпут для `/user-message`).

### Режим «Шаг за шагом»
Кнопка «Далее» → `/next-turn`. Пользователь контролирует темп.

### Длинные диалоги
Бэкенд автоматически сжимает историю при 10+ сообщениях — это прозрачно для фронта.

---

## Компоненты (рекомендуемая структура)

```
pages/
  LoginPage        — форма входа / регистрации
  LobbyPage        — выбор персонажей + ввод темы
  DebatePage       — основной экран дебатов
  HistoryPage      — список прошлых сессий

components/
  CharacterCard    — карточка с портретом, именем, bio_short
  MessageBubble    — реплика с подсветкой арбитра
  ArbitratorBadge  — иконка + tooltip с комментарием арбитра
  DebateControls   — кнопки «Далее» / «Play» / «Пауза» / инпут модератора
```

---

## Обработка ошибок

| HTTP | Ситуация | Что делать |
|------|----------|-----------|
| 401 | Токен протух / не передан | Редирект на логин |
| 404 | Сессия не найдена | Показать заглушку |
| 409 | Username занят | Ошибка на форме регистрации |
| 500 | Ошибка LLM | Toast: «Модель временно недоступна, попробуй ещё раз» |

---

## Запуск бэкенда локально

```bash
python -m venv venv && venv/bin/pip install -r requirements.txt
cp .env.example .env   # заполни YANDEX_API_KEY, YANDEX_FOLDER_ID, JWT_SECRET
venv/bin/uvicorn src.main:app --reload
# → http://localhost:8000/docs
```
