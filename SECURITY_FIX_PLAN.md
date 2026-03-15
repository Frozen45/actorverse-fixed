# 🛡️ План по устранению критических уязвимостей безопасности

**Статус:** 🔴 КРИТИЧНО  
**Дата создания:** 15 марта 2026  
**Целевая дата завершения:** 29 марта 2026 (2 недели)

---

## 📊 Обзор критических уязвимостей

| # | Уязвимость | Риск | Сложность | Время | Статус |
|---|-----------|------|-----------|-------|--------|
| 1 | Отсутствие Rate Limiting | DDoS атаки | Средняя | 2-3 часа | ⏳ К выполнению |
| 2 | Нет защиты заголовков (Helmet) | XSS, Clickjacking | Низкая | 1 час | ⏳ К выполнению |
| 3 | CORS не настроен | Несанкционированные запросы | Низкая | 1 час | ⏳ К выполнению |
| 4 | Данные в localStorage | Кража данных (XSS) | Средняя | 1-2 часа | ⏳ К выполнению |
| 5 | Нет валидации размера файлов | DoS через файлы | Низкая | 1 час | ⏳ К выполнению |
| 6 | Отсутствие логирования | Невозможность отследить взломы | Высокая | 4-5 часов | ⏳ К выполнению |

**Общее время реализации:** 10-12 часов  
**Рекомендуемый график:** 2-3 дня разработки

---

## 🎯 Уязвимость #1: Отсутствие Rate Limiting

### Описание проблемы
Нет механизма ограничения количества запросов к API. Это позволяет:
- Проводить DDoS атаки
- Перебирать пароли (brute force)
- Спамить сообщения
- Исчерпывать ресурсы сервера

### Влияние
- **На пользователя:** Платформа может быть недоступна
- **На владельца:** Высокие расходы на инфраструктуру, потеря доверия

### Решение

#### Шаг 1: Установить зависимость
```bash
pnpm add express-rate-limit
pnpm add -D @types/express-rate-limit
```

#### Шаг 2: Создать конфигурацию Rate Limiting
**Файл:** `server/_core/rateLimiter.ts`

```typescript
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import redis from 'redis';

// Для production используем Redis, для dev - memory store
const client = redis.createClient({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
});

// Общий лимит для API
export const apiLimiter = rateLimit({
  store: process.env.NODE_ENV === 'production'
    ? new RedisStore({
        client: client as any,
        prefix: 'rl:api:',
      })
    : undefined,
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 100, // 100 запросов за окно
  message: 'Слишком много запросов, попробуйте позже',
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  skip: (req) => {
    // Не применять лимит к публичным GET запросам
    return req.method === 'GET' && !req.path.includes('/api/trpc');
  },
});

// Строгий лимит для критических операций
export const strictLimiter = rateLimit({
  store: process.env.NODE_ENV === 'production'
    ? new RedisStore({
        client: client as any,
        prefix: 'rl:strict:',
      })
    : undefined,
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 запросов за 15 минут
  message: 'Слишком много попыток, попробуйте позже',
});

// Лимит для загрузки файлов
export const uploadLimiter = rateLimit({
  store: process.env.NODE_ENV === 'production'
    ? new RedisStore({
        client: client as any,
        prefix: 'rl:upload:',
      })
    : undefined,
  windowMs: 60 * 60 * 1000, // 1 час
  max: 10, // 10 загрузок в час
  message: 'Слишком много загрузок, попробуйте позже',
});

// Лимит для аутентификации (защита от brute force)
export const authLimiter = rateLimit({
  store: process.env.NODE_ENV === 'production'
    ? new RedisStore({
        client: client as any,
        prefix: 'rl:auth:',
      })
    : undefined,
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 попыток за 15 минут
  message: 'Слишком много попыток входа, попробуйте позже',
  keyGenerator: (req) => {
    // Использовать IP адрес как ключ
    return req.ip || req.socket.remoteAddress || 'unknown';
  },
});

// Лимит для создания сообщений (защита от спама)
export const messageLimiter = rateLimit({
  store: process.env.NODE_ENV === 'production'
    ? new RedisStore({
        client: client as any,
        prefix: 'rl:msg:',
      })
    : undefined,
  windowMs: 60 * 1000, // 1 минута
  max: 10, // 10 сообщений в минуту
  message: 'Слишком много сообщений, подождите',
  keyGenerator: (req) => {
    // Использовать user ID если аутентифицирован
    return req.user?.id?.toString() || req.ip || 'unknown';
  },
});
```

#### Шаг 3: Интегрировать в Express
**Файл:** `server/_core/index.ts`

```typescript
import { 
  apiLimiter, 
  strictLimiter, 
  uploadLimiter, 
  authLimiter,
  messageLimiter 
} from './rateLimiter';

async function startServer() {
  const app = express();
  
  // Применить лимиты
  app.use('/api/trpc', apiLimiter);
  app.use('/api/oauth', authLimiter);
  app.use('/api/upload', uploadLimiter);
  
  // ... остальной код
}
```

#### Шаг 4: Добавить специфичные лимиты в роутеры
**Файл:** `server/routers.ts`

```typescript
import { messageLimiter } from './_core/rateLimiter';

export const appRouter = router({
  messaging: router({
    sendMessage: protectedProcedure
      .input(z.object({
        conversationId: z.number(),
        content: z.string().max(5000),
      }))
      .mutation(async ({ input, ctx }) => {
        // Проверить лимит на сообщения
        // Это может быть реализовано через middleware или в самой процедуре
        return sendMessage({
          conversationId: input.conversationId,
          senderId: ctx.user.id,
          content: input.content,
        });
      }),
  }),
});
```

#### Шаг 5: Тестирование
```bash
# Установить зависимости
pnpm install

# Запустить сервер
pnpm dev

# В другом терминале - тестировать лимиты
for i in {1..20}; do curl http://localhost:3000/api/trpc; done
```

**Ожидаемый результат:** После 100 запросов получить 429 (Too Many Requests)

#### Мониторинг
- Логировать превышение лимитов
- Отправлять алерты при аномальной активности
- Отслеживать IP адреса с частыми превышениями

---

## 🎯 Уязвимость #2: Нет защиты заголовков (Helmet.js)

### Описание проблемы
Отсутствуют защитные HTTP заголовки против:
- XSS (Cross-Site Scripting)
- Clickjacking
- MIME-sniffing
- Injection атак

### Решение

#### Шаг 1: Установить Helmet
```bash
pnpm add helmet
```

#### Шаг 2: Настроить Helmet
**Файл:** `server/_core/index.ts`

```typescript
import helmet from 'helmet';

async function startServer() {
  const app = express();
  
  // Применить Helmet с кастомной конфигурацией
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'", // Для Vite в dev режиме
          "https://cdn.jsdelivr.net", // Если используются CDN
        ],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          "https://fonts.googleapis.com",
        ],
        imgSrc: [
          "'self'",
          "data:",
          "https:",
          "blob:",
        ],
        connectSrc: [
          "'self'",
          "https://api.manus.im",
          "https://maps.googleapis.com",
        ],
        fontSrc: [
          "'self'",
          "https://fonts.gstatic.com",
        ],
        frameSrc: ["'none'"], // Запретить встраивание в фреймы
        formAction: ["'self'"], // Формы только на свой домен
        upgradeInsecureRequests: [], // Перенаправить HTTP на HTTPS
      },
      reportUri: '/api/csp-report', // Endpoint для отчетов о нарушениях CSP
    },
    hsts: {
      maxAge: 31536000, // 1 год в секундах
      includeSubDomains: true,
      preload: true, // Добавить в HSTS preload list
    },
    frameguard: {
      action: 'deny', // Запретить встраивание в фреймы
    },
    noSniff: true, // Запретить MIME-sniffing
    xssFilter: true, // Включить XSS фильтр браузера
    referrerPolicy: {
      policy: 'strict-origin-when-cross-origin',
    },
    permissionsPolicy: {
      camera: [],
      microphone: [],
      geolocation: [],
      usb: [],
    },
  }));
  
  // Добавить endpoint для CSP отчетов
  app.post('/api/csp-report', (req, res) => {
    console.warn('CSP violation:', req.body);
    res.status(204).send();
  });
  
  // ... остальной код
}
```

#### Шаг 3: Тестирование
```bash
# Запустить сервер и проверить заголовки
curl -i http://localhost:3000

# Ожидаемые заголовки:
# Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
# X-Content-Type-Options: nosniff
# X-Frame-Options: DENY
# Content-Security-Policy: default-src 'self'; ...
```

---

## 🎯 Уязвимость #3: CORS не настроен

### Описание проблемы
CORS (Cross-Origin Resource Sharing) не настроен, что позволяет любому сайту делать запросы к API.

### Решение

#### Шаг 1: Установить CORS
```bash
pnpm add cors
pnpm add -D @types/cors
```

#### Шаг 2: Настроить CORS
**Файл:** `server/_core/index.ts`

```typescript
import cors from 'cors';

async function startServer() {
  const app = express();
  
  // Определить разрешенные источники
  const allowedOrigins = process.env.NODE_ENV === 'production'
    ? [
        'https://actor-mktplc-aks7vbva.manus.space',
        'https://www.actor-mktplc-aks7vbva.manus.space',
      ]
    : [
        'http://localhost:3000',
        'http://localhost:5173',
        'http://127.0.0.1:3000',
        'http://127.0.0.1:5173',
      ];

  // Настроить CORS
  app.use(cors({
    origin: (origin, callback) => {
      // Разрешить запросы без Origin (мобильные приложения, Postman)
      if (!origin) return callback(null, true);
      
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true, // Разрешить cookies
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400, // 24 часа для preflight кэша
    optionsSuccessStatus: 200,
  }));
  
  // Альтернатива для простой конфигурации (менее гибкая)
  // app.use(cors({
  //   origin: allowedOrigins,
  //   credentials: true,
  // }));
  
  // ... остальной код
}
```

#### Шаг 3: Тестирование
```bash
# Тест с разрешенного источника
curl -H "Origin: http://localhost:3000" \
     -H "Access-Control-Request-Method: POST" \
     -H "Access-Control-Request-Headers: Content-Type" \
     -X OPTIONS http://localhost:3000/api/trpc

# Ожидаемые заголовки:
# Access-Control-Allow-Origin: http://localhost:3000
# Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
# Access-Control-Allow-Credentials: true

# Тест с неразрешенного источника
curl -H "Origin: https://evil.com" \
     -X OPTIONS http://localhost:3000/api/trpc
# Должен вернуть ошибку
```

---

## 🎯 Уязвимость #4: Чувствительные данные в localStorage

### Описание проблемы
В `useAuth.ts` строка 46 сохраняет данные пользователя в localStorage, что уязвимо к XSS атакам.

```typescript
// ❌ НЕБЕЗОПАСНО
localStorage.setItem("manus-runtime-user-info", JSON.stringify(meQuery.data));
```

### Решение

#### Шаг 1: Удалить localStorage
**Файл:** `client/src/_core/hooks/useAuth.ts`

```typescript
export function useAuth(options?: UseAuthOptions) {
  const { redirectOnUnauthenticated = false, redirectPath = getLoginUrl() } =
    options ?? {};
  const utils = trpc.useUtils();

  const meQuery = trpc.auth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      utils.auth.me.setData(undefined, null);
    },
  });

  const logout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch (error: unknown) {
      if (
        error instanceof TRPCClientError &&
        error.data?.code === "UNAUTHORIZED"
      ) {
        return;
      }
      throw error;
    } finally {
      utils.auth.me.setData(undefined, null);
      await utils.auth.me.invalidate();
    }
  }, [logoutMutation, utils]);

  const state = useMemo(() => {
    // ✅ УДАЛИТЬ эту строку
    // localStorage.setItem(
    //   "manus-runtime-user-info",
    //   JSON.stringify(meQuery.data)
    // );
    
    return {
      user: meQuery.data ?? null,
      loading: meQuery.isLoading || logoutMutation.isPending,
      error: meQuery.error ?? logoutMutation.error ?? null,
      isAuthenticated: Boolean(meQuery.data),
    };
  }, [
    meQuery.data,
    meQuery.error,
    meQuery.isLoading,
    logoutMutation.error,
    logoutMutation.isPending,
  ]);

  // ... остальной код
}
```

#### Шаг 2: Если нужно сохранять состояние, использовать sessionStorage
```typescript
// ✅ БОЛЕЕ БЕЗОПАСНО (но все еще не идеально)
sessionStorage.setItem(
  "manus-runtime-user-info",
  JSON.stringify(meQuery.data)
);
```

**Примечание:** sessionStorage очищается при закрытии браузера, что более безопасно.

#### Шаг 3: Лучший подход - использовать React Context
**Файл:** `client/src/contexts/AuthContext.tsx`

```typescript
import { createContext, useContext, ReactNode } from 'react';
import { useAuth as useAuthHook } from '@/_core/hooks/useAuth';

type AuthContextType = ReturnType<typeof useAuthHook>;

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useAuthHook();
  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
```

**Файл:** `client/src/main.tsx`

```typescript
import { AuthProvider } from '@/contexts/AuthContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
);
```

#### Шаг 4: Тестирование
```typescript
// Проверить, что localStorage не содержит чувствительные данные
console.log(localStorage.getItem('manus-runtime-user-info')); // null
console.log(sessionStorage.getItem('manus-runtime-user-info')); // null (если не используется)
```

---

## 🎯 Уязвимость #5: Нет валидации размера файлов

### Описание проблемы
В `server/_core/index.ts` установлен лимит 50MB для всех запросов, но нет валидации на уровне процедур.

### Решение

#### Шаг 1: Добавить валидацию размера в процедуру
**Файл:** `server/routers.ts`

```typescript
uploadDocument: protectedProcedure
  .input(z.object({
    file: z.instanceof(File)
      .refine(
        (file) => file.size <= 10 * 1024 * 1024, // 10MB
        { message: 'Файл не должен превышать 10MB' }
      )
      .refine(
        (file) => {
          const validTypes = [
            'application/pdf',
            'image/jpeg',
            'image/png',
            'video/mp4',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          ];
          return validTypes.includes(file.type);
        },
        { message: 'Недопустимый тип файла' }
      ),
    type: z.enum(['passport', 'contract', 'photo', 'video']),
  }))
  .mutation(async ({ input, ctx }) => {
    // Дополнительная проверка на сервере
    if (input.file.size > 10 * 1024 * 1024) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'Файл слишком большой',
      });
    }

    // Загрузить файл
    const { url } = await storagePut(
      `documents/${ctx.user.id}/${Date.now()}-${input.file.name}`,
      await input.file.arrayBuffer(),
      input.file.type
    );

    // Сохранить метаданные
    return saveDocumentMetadata({
      userId: ctx.user.id,
      type: input.type,
      url,
      fileSize: input.file.size,
      fileName: input.file.name,
      mimeType: input.file.type,
    });
  }),
```

#### Шаг 2: Ограничить размер body parser
**Файл:** `server/_core/index.ts`

```typescript
async function startServer() {
  const app = express();
  
  // Установить лимиты для разных типов запросов
  app.use(express.json({ 
    limit: '10mb', // Для JSON
  }));
  app.use(express.urlencoded({ 
    limit: '10mb',
    extended: true,
  }));
  
  // Специальный лимит для загрузки файлов
  app.post('/api/upload', express.raw({
    type: 'application/octet-stream',
    limit: '50mb', // Для файлов можно больше
  }));
  
  // ... остальной код
}
```

#### Шаг 3: Добавить логирование больших файлов
```typescript
uploadDocument: protectedProcedure
  .input(z.object({
    file: z.instanceof(File).refine(
      (file) => file.size <= 10 * 1024 * 1024,
      { message: 'Файл не должен превышать 10MB' }
    ),
    type: z.enum(['passport', 'contract', 'photo', 'video']),
  }))
  .mutation(async ({ input, ctx }) => {
    // Логировать попытки загрузить большие файлы
    if (input.file.size > 5 * 1024 * 1024) {
      logger.warn('Large file upload attempt', {
        userId: ctx.user.id,
        fileSize: input.file.size,
        fileName: input.file.name,
        timestamp: new Date(),
      });
    }

    // ... остальной код
  }),
```

---

## 🎯 Уязвимость #6: Отсутствие логирования

### Описание проблемы
Нет логирования критических операций (платежи, споры, верификация).

### Решение

#### Шаг 1: Установить Winston
```bash
pnpm add winston
pnpm add -D @types/winston
```

#### Шаг 2: Настроить логирование
**Файл:** `server/_core/logger.ts`

```typescript
import winston from 'winston';
import path from 'path';

const logsDir = path.join(process.cwd(), 'logs');

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'actorverse' },
  transports: [
    // Ошибки в отдельный файл
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: 10,
    }),
    // Все логи
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
      maxsize: 10 * 1024 * 1024,
      maxFiles: 10,
    }),
    // Критические события
    new winston.transports.File({
      filename: path.join(logsDir, 'critical.log'),
      level: 'warn',
      maxsize: 10 * 1024 * 1024,
      maxFiles: 20,
    }),
  ],
});

// В dev режиме также выводить в консоль
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    ),
  }));
}

// Экспортировать для использования
export const logAudit = (action: string, data: any) => {
  logger.info(`[AUDIT] ${action}`, data);
};

export const logSecurityEvent = (event: string, data: any) => {
  logger.warn(`[SECURITY] ${event}`, data);
};

export const logCritical = (error: string, data: any) => {
  logger.error(`[CRITICAL] ${error}`, data);
};
```

#### Шаг 3: Добавить логирование в критические процедуры
**Файл:** `server/routers.ts`

```typescript
import { logger, logAudit, logSecurityEvent, logCritical } from './_core/logger';

export const appRouter = router({
  licensing: router({
    createLicenseAgreement: protectedProcedure
      .input(z.object({
        buyerId: z.number(),
        sellerId: z.number(),
        characterId: z.number(),
        licenseTermId: z.number(),
        price: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          // Логировать попытку создания договора
          logAudit('license_agreement_created', {
            buyerId: input.buyerId,
            sellerId: input.sellerId,
            characterId: input.characterId,
            price: input.price,
            timestamp: new Date(),
          });

          const agreement = await createLicenseAgreement({
            buyerId: input.buyerId,
            sellerId: input.sellerId,
            characterId: input.characterId,
            licenseTermId: input.licenseTermId,
            price: input.price,
            status: 'pending',
            createdAt: new Date(),
          });

          return agreement;
        } catch (error) {
          logCritical('Failed to create license agreement', {
            buyerId: input.buyerId,
            sellerId: input.sellerId,
            error: error instanceof Error ? error.message : 'Unknown error',
          });
          throw error;
        }
      }),

    createPaymentVerification: protectedProcedure
      .input(z.object({
        agreementId: z.number(),
        paymentMethod: z.string(),
        proofUrl: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          // Логировать попытку верификации платежа
          logAudit('payment_verification_created', {
            agreementId: input.agreementId,
            buyerId: ctx.user.id,
            paymentMethod: input.paymentMethod,
            timestamp: new Date(),
          });

          const verification = await createPaymentVerification({
            agreementId: input.agreementId,
            buyerId: ctx.user.id,
            paymentMethod: input.paymentMethod,
            proofUrl: input.proofUrl,
            status: 'pending',
            createdAt: new Date(),
          });

          return verification;
        } catch (error) {
          logSecurityEvent('Payment verification failed', {
            agreementId: input.agreementId,
            buyerId: ctx.user.id,
            error: error instanceof Error ? error.message : 'Unknown error',
          });
          throw error;
        }
      }),
  }),

  admin: router({
    resolveDispute: protectedProcedure
      .input(z.object({
        disputeId: z.number(),
        resolution: z.string(),
        action: z.enum(['revoke_license', 'grant_rights', 'refund']),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          // Проверить, что пользователь администратор
          if (ctx.user.role !== 'admin') {
            logSecurityEvent('Unauthorized dispute resolution attempt', {
              userId: ctx.user.id,
              disputeId: input.disputeId,
            });
            throw new TRPCError({ code: 'FORBIDDEN' });
          }

          // Логировать разрешение спора
          logAudit('dispute_resolved', {
            disputeId: input.disputeId,
            resolvedBy: ctx.user.id,
            action: input.action,
            timestamp: new Date(),
          });

          const dispute = await resolveDispute(input.disputeId, {
            resolution: input.resolution,
            resolvedBy: ctx.user.id,
          });

          return dispute;
        } catch (error) {
          logCritical('Failed to resolve dispute', {
            disputeId: input.disputeId,
            resolvedBy: ctx.user.id,
            error: error instanceof Error ? error.message : 'Unknown error',
          });
          throw error;
        }
      }),
  }),
});
```

#### Шаг 4: Настроить ротацию логов
```bash
# Создать директорию для логов
mkdir -p logs

# Добавить в .gitignore
echo "logs/" >> .gitignore
```

#### Шаг 5: Мониторинг логов
```bash
# Просмотреть последние ошибки
tail -f logs/error.log

# Поиск по ключевому слову
grep "payment_verification_created" logs/combined.log

# Анализ критических событий
grep "\[CRITICAL\]" logs/critical.log
```

---

## 📅 График реализации

### День 1 (3-4 часа)
- [ ] Уязвимость #1: Rate Limiting (2-3 часа)
- [ ] Уязвимость #2: Helmet.js (1 час)

### День 2 (3-4 часа)
- [ ] Уязвимость #3: CORS (1 час)
- [ ] Уязвимость #4: localStorage (1-2 часа)
- [ ] Уязвимость #5: Валидация файлов (1 час)

### День 3 (4-5 часов)
- [ ] Уязвимость #6: Логирование (4-5 часов)
- [ ] Тестирование всех исправлений (1-2 часа)

**Итого:** 10-12 часов разработки

---

## ✅ Чек-лист для проверки

### Перед развертыванием
- [ ] Все 6 уязвимостей исправлены
- [ ] Написаны unit тесты для каждого исправления
- [ ] Проведено тестирование безопасности (OWASP Top 10)
- [ ] Логирование работает и логи ротируются
- [ ] Rate limiting тестирован и работает
- [ ] CORS настроен только для разрешенных источников
- [ ] Helmet заголовки присутствуют во всех ответах
- [ ] localStorage не содержит чувствительные данные
- [ ] Файлы валидируются по размеру и типу

### После развертывания
- [ ] Мониторить логи на предмет атак
- [ ] Проверить метрики rate limiting
- [ ] Убедиться, что CSP не блокирует легитимный контент
- [ ] Провести пентест
- [ ] Обновить документацию по безопасности

---

## 📚 Дополнительные ресурсы

### Документация
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [Helmet.js Documentation](https://helmetjs.github.io/)
- [Rate Limiting Best Practices](https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html)

### Инструменты тестирования
- [OWASP ZAP](https://www.zaproxy.org/) - автоматическое сканирование
- [Burp Suite Community](https://portswigger.net/burp/communitydownload) - ручное тестирование
- [npm audit](https://docs.npmjs.com/cli/v8/commands/npm-audit) - проверка зависимостей

---

## 🚨 Критические моменты

1. **Rate Limiting:** Не забыть настроить Redis для production
2. **CORS:** Проверить, что разрешены только нужные источники
3. **CSP:** Может блокировать легитимный контент, нужно тестировать
4. **Логирование:** Убедиться, что логи не содержат чувствительные данные
5. **localStorage:** Полностью удалить, не оставлять для "на случай"

---

## 📞 Контакты

**Ответственный:** Команда разработки  
**Дата начала:** 15 марта 2026  
**Целевая дата завершения:** 29 марта 2026  
**Статус:** 🔴 КРИТИЧНО - требует немедленного внимания
