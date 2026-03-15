# 🚀 Руководство по развёртыванию ActorVerse на Vercel

Это пошаговое руководство поможет вам развернуть исправленный сайт ActorVerse на Vercel с использованием GitHub.

## 📋 Предварительные требования

- Аккаунт на [GitHub](https://github.com) (бесплатно)
- Аккаунт на [Vercel](https://vercel.com) (бесплатно)
- Ваш API ключ Vercel (у вас уже есть: `vck_39QBa6SHmI3bRklLWkE7JKPqlssrz6D3InpkYIc6r2Lz04qqqv1ZSRd3`)

## 🔧 Шаг 1: Создание GitHub репозитория

### Вариант A: Если у вас уже есть GitHub аккаунт

1. Перейдите на [github.com](https://github.com)
2. Нажмите на **"+"** в верхнем правом углу
3. Выберите **"New repository"**
4. Назовите репозиторий: `actorverse`
5. Добавьте описание: `"ActorVerse - Actor Licensing Marketplace with Security Fixes"`
6. Выберите **"Public"** (чтобы Vercel мог получить доступ)
7. Нажмите **"Create repository"**

### Вариант B: Если у вас нет GitHub аккаунта

1. Перейдите на [github.com/signup](https://github.com/signup)
2. Заполните форму регистрации
3. Подтвердите email
4. Затем следуйте инструкциям Варианта A

## 📤 Шаг 2: Загрузка кода на GitHub

После создания репозитория GitHub покажет вам команды. Выполните следующее в терминале:

```bash
# Перейдите в папку проекта
cd /path/to/actorverse_fixed

# Добавьте GitHub как удалённый репозиторий
git remote add origin https://github.com/YOUR_USERNAME/actorverse.git

# Переименуйте ветку в main (если нужно)
git branch -M main

# Загрузите код на GitHub
git push -u origin main
```

**Замените `YOUR_USERNAME` на ваше имя пользователя GitHub!**

После этого ваш код будет доступен на `https://github.com/YOUR_USERNAME/actorverse`

## 🌐 Шаг 3: Подключение к Vercel

1. Перейдите на [vercel.com](https://vercel.com)
2. Нажмите **"Sign Up"** или **"Log In"** (если у вас уже есть аккаунт)
3. Выберите **"Continue with GitHub"**
4. Авторизуйте Vercel доступ к вашему GitHub аккаунту
5. После авторизации нажмите **"New Project"**
6. Найдите репозиторий **`actorverse`** в списке
7. Нажмите **"Import"**

## ⚙️ Шаг 4: Конфигурация проекта в Vercel

После импорта проекта Vercel покажет экран конфигурации:

### Основные настройки:
- **Project Name:** `actorverse` (или любое другое имя)
- **Framework Preset:** Vercel автоматически должен определить как "Other"
- **Root Directory:** `.` (корневая папка)

### Переменные окружения (Environment Variables)

Добавьте следующие переменные в разделе **"Environment Variables"**:

| Ключ | Значение | Описание |
|------|----------|---------|
| `NODE_ENV` | `production` | Режим работы |
| `DATABASE_URL` | `file:./dev.db` | База данных (для тестирования) |
| `OAUTH_SERVER_URL` | *(оставьте пустым)* | OAuth (опционально) |
| `OAUTH_CLIENT_ID` | *(оставьте пустым)* | OAuth (опционально) |
| `OAUTH_CLIENT_SECRET` | *(оставьте пустым)* | OAuth (опционально) |

**Примечание:** Для production используйте настоящую базу данных (например, PostgreSQL на Railway или Supabase).

## 🚀 Шаг 5: Деплой

1. Нажмите **"Deploy"**
2. Vercel начнёт собирать и развёртывать ваш проект
3. Это займет 2-5 минут
4. После завершения вы получите **постоянную ссылку** вида:
   ```
   https://actorverse.vercel.app
   ```

## ✅ Проверка развёртывания

После успешного деплоя:

1. Откройте вашу ссылку `https://actorverse.vercel.app`
2. Проверьте, что сайт загружается
3. Протестируйте основные функции (навигация, каталог и т.д.)

## 🔄 Обновление сайта в будущем

Каждый раз, когда вы обновляете код на GitHub:

```bash
git add -A
git commit -m "Описание изменений"
git push origin main
```

Vercel **автоматически** пересоберёт и переразвернёт ваш сайт!

## 🆘 Решение проблем

### Проблема: "Build failed"
**Решение:** Проверьте логи сборки в Vercel (вкладка "Deployments"). Убедитесь, что все зависимости установлены корректно.

### Проблема: "Database connection error"
**Решение:** Для production используйте настоящую базу данных. Рекомендуем:
- [Supabase](https://supabase.com) (PostgreSQL, бесплатно)
- [Railway](https://railway.app) (PostgreSQL, бесплатный trial)
- [PlanetScale](https://planetscale.com) (MySQL, бесплатно)

### Проблема: "OAuth not working"
**Решение:** Если вам нужна авторизация, настройте OAuth переменные окружения в Vercel Dashboard.

## 📚 Дополнительные ресурсы

- [Документация Vercel](https://vercel.com/docs)
- [Документация GitHub](https://docs.github.com)
- [Node.js на Vercel](https://vercel.com/docs/concepts/functions/serverless-functions)

---

**Если у вас возникли вопросы, обратитесь в поддержку Vercel или GitHub!**
