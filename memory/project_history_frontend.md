---
name: History Project Frontend Architecture
description: Структура Streamlit SPA «Голоса Истории», ключевые файлы, как запускать
type: project
---

# Голоса Истории — фронтенд (Streamlit)

**Why:** учебный проект — симуляция исторических диалогов на ИИ (YandexGPT).

## Стек
- Streamlit >= 1.35 (multi-page app)
- Бэкенд: FastAPI на `localhost:8000`, API: `/api/v1`
- Auth: JWT Bearer token

## Запуск
```
cd frontend
streamlit run Home.py
```

## Структура файлов

| Файл | Назначение |
|------|-----------|
| `Home.py` | Страница авторизации (вход / регистрация) |
| `pages/lobby.py` | **Главная** — выбор 2 персонажей + тема диалога |
| `pages/debate.py` | Чат дебатов (Next turn / Auto / Moderator input) |
| `pages/history.py` | История прошлых сессий с поиском и фильтрами |
| `pages/characters.py` | Каталог персонажей (3 колонки, info modal) |
| `pages/profile.py` | Профиль пользователя + смена email/пароля |
| `utils/styles.py` | CSS (light/dark theme vars), `inject_css()`, `render_navbar()` |
| `utils/api.py` | HTTP-клиент к бэкенду |
| `utils/storage.py` | localStorage auth persistence (streamlit-js-eval) |

## Ключевые решения дизайна (полный редизайн 2026-05-12)
- **Нет sidebar** — навбар сверху через `st.columns` + CSS-обёртки `.nav-link-btn`, `.nav-reg-btn`
- **Главная всегда открывается на lobby.py** (Home.py редиректит если уже залогинен)
- **Выбор персонажей**: `@st.dialog` модал (Streamlit 1.32+); JS-хак делает кнопку пустого слота высотой 175px
- **Тема**: CSS-переменные `--bg`, `--accent` и т.д., переключается через `st.session_state["theme"]`
- **Фильтры истории**: по имени персонажа + текстовый поиск + лимит 10/20/30/50
- **Профиль**: PATCH `/api/v1/auth/me` для обновления данных

## API эндпоинты (ключевые)
- `GET /characters` → список персонажей
- `POST /debates/create` → `{ session_id }`
- `POST /debates/{id}/next-turn` → новое сообщение `Message`
- `POST /debates/{id}/user-message` → вмешательство модератора
- `GET /debates/history` → список сессий
- `GET /debates/{id}/messages` → все сообщения сессии
- `GET /auth/me` → данные пользователя
- `PATCH /auth/me` → обновить email/пароль

## Как добавить страницу
1. Создать `pages/newpage.py`
2. Добавить пункт в `nav_pages` в `render_navbar()` в `styles.py`
