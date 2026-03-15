# ActorVerse TODO

## АРХИТЕКТУРНЫЕ ИЗМЕНЕНИЯ: Переход на прямые платежи между продавцом и покупателем

### Фаза 1: Переработка архитектуры платежей
- [x] Удалить систему корзины и платежей через Stripe
- [x] Удалить таблицы orders, purchases, cart_items из БД
- [x] Переработать модель лицензирования (вместо покупки - договор между продавцом и покупателем)
- [x] Обновить схему БД для новой логики

### Фаза 2: Система методов оплаты продавца
- [x] Добавить таблицу payment_methods (Stripe, PayPal, банк, крипто, другое)
- [ ] Создать страницу настройки методов оплаты в дашборде продавца
- [x] Реализовать tRPC процедуры для управления методами оплаты
- [ ] Отображать методы оплаты на странице актера/персонажа

### Фаза 3: Система условий лицензирования
- [x] Добавить таблицу license_terms (срок, ограничения, права)
- [ ] Создать форму для указания условий лицензирования при выставлении актера на продажу
- [ ] Отображать условия на странице актера
- [x] Реализовать tRPC процедуры для управления условиями

### Фаза 4: Система верификации платежей
- [x] Добавить таблицу payment_verifications (статус платежа, доказательство, комментарии)
- [x] Создать интерфейс для покупателя загрузить доказательство платежа (скриншот, чек)
- [x] Реализовать tRPC процедуры для загрузки и проверки платежей
- [ ] Создать интерфейс для продавца подтвердить получение платежа
- [x] Добавить в админ-панель раздел для проверки спорных платежей (таб Disputes)

### Фаза 5: Система разрешения споров
- [x] Добавить таблицу disputes (тип спора, статус, комментарии, решение)
- [ ] Создать форму для создания спора (проблема с платежом или с предоставлением прав)
- [x] Реализовать tRPC процедуры для управления спорами (getAllDisputes, getDisputesByStatus, getDisputeDetails, resolveDispute)
- [x] Создать интерфейс в админ-панели для разрешения споров (компонент DisputeResolution)
- [ ] Добавить возможность отозвать лицензию или предоставить права при разрешении спора
- [ ] Реализовать уведомления при создании и разрешении спора

### Фаза 6: Обновление интерфейса
- [x] Переработать страницу ActorDetails (вместо "Add to Cart" - кнопка "Request License")
- [ ] Обновить дашборд покупателя (вместо лицензий - активные договоры/заявки)
- [ ] Обновить дашборд продавца (вместо заказов - договоры и запросы)
- [ ] Добавить раздел "My Agreements" в дашборд покупателя
- [ ] Добавить раздел "Incoming Requests" в дашборд продавца

### Фаза 7: Система контактов/сообщений
- [x] Система сообщений уже реализована в Phase 14
- [ ] Интегрировать сообщения с процессом запроса лицензии

### Фаза 8: Система отзывов и репутации
- [ ] Добавить возможность оставлять отзывы после завершения договора
- [ ] Отображать рейтинг продавца на основе отзывов
- [ ] Добавить фильтр по рейтингу в каталог

---

## СТАРЫЕ ФАЗЫ (для справки)

## Phase 1: Database & Core Setup
- [x] Create database schema (actors, characters, licenses, orders, reviews, kyc_verifications, purchases, cart_items)
- [x] Generate and apply Drizzle migrations
- [x] Create database query helpers in server/db.ts

## Phase 2: Design & Homepage
- [x] Define elegant color palette and typography (dark/light theme)
- [x] Create global styles in client/src/index.css
- [x] Design and implement homepage with hero section, featured actors, category showcase
- [x] Implement responsive navigation bar with auth state
- [x] Create footer with links and branding

## Phase 3: Catalog & Search
- [x] Implement actors list page with grid layout
- [x] Create category filter (Movies, Games, Bloggers, Anime)
- [x] Implement search with autocomplete functionality
- [x] Add advanced filters: price range, popularity, quality rating
- [x] Create actor card component with image, name, category, rating
- [x] Implement pagination or infinite scroll

## Phase 4: Actor Details & Reviews
- [x] Create detailed actor/character page layout
- [x] Display portfolio with multiple images/videos
- [x] Show AI-generation examples
- [x] Implement license tier selector with pricing
- [x] Create review section with ratings and comments
- [x] Add "Add to Cart" button for each license tier
- [x] Display actor bio and verification badge

## Phase 5: Shopping Cart & Checkout
- [x] Implement cart page with license items
- [x] Create cart management (add, remove, update quantity)
- [x] Design checkout form with billing information
- [x] Integrate Stripe payment processing
- [x] Handle payment success/failure flows
- [x] Create order confirmation page

## Phase 6: Buyer Dashboard
- [x] Create buyer dashboard layout
- [x] Display purchased licenses list
- [x] Show API key for each purchased license
- [x] Implement license expiry tracking
- [x] Add usage statistics (generations used/limit)
- [x] Create API documentation page
- [x] Add license renewal/upgrade options

## Phase 7: Seller Dashboard
- [x] Create seller dashboard layout
- [x] Implement character/actor management page
- [x] Create form for uploading character datasets
- [x] Add pricing management for license tiers
- [x] Display sales analytics and earnings
- [x] Show order history and buyer feedback
- [x] Implement character listing/delisting functionality

## Phase 8: KYC Verification
- [x] Create KYC verification form for sellers
- [x] Implement document upload (passport, license, ID)
- [x] Create admin verification interface
- [x] Add verification status tracking
- [x] Implement rejection reason display
- [x] Add re-submission workflow

## Phase 9: Admin Panel
- [x] Create admin dashboard layout
- [x] Implement content moderation interface
- [x] Add KYC verification management
- [x] Create user management section
- [x] Add order and transaction monitoring
- [x] Implement dispute resolution interface
- [x] Add analytics and reporting

## Phase 10: Polish & Deployment
- [ ] Implement error boundaries and error handling
- [ ] Add loading states and skeletons
- [ ] Test responsive design on mobile/tablet
- [ ] Optimize images and performance
- [ ] Add accessibility features (ARIA labels, keyboard navigation)
- [ ] Write unit tests for critical features
- [ ] Deploy to production

## Phase 11: Become a Seller Section
- [x] Create "Become a Seller" landing page with benefits and requirements
- [x] Implement seller registration form with multi-step process
- [x] Add seller requirements checklist and guidelines
- [x] Create seller application review workflow
- [x] Add seller onboarding flow after approval
- [x] Implement seller profile setup
- [x] Add seller terms and conditions acceptance

## Phase 12: Seller Public Profile
- [x] Create seller profile page with seller information and verification badge
- [x] Display seller rating and review statistics
- [x] Show seller's portfolio of characters/actors
- [x] Implement sales history and earnings statistics
- [x] Add seller contact and social links
- [x] Create seller reviews/testimonials section
- [x] Add follow/subscribe functionality for sellers

## Phase 13: Seller Profile Integration with Catalog
- [x] Add seller information to ActorCard component
- [x] Create SellerInfo component for ActorDetails page
- [x] Add clickable seller name/avatar to navigate to seller profile
- [x] Display seller rating and verification badge on cards
- [x] Add seller filter to catalog
- [x] Create seller link in ActorDetails page

## Phase 14: Real-time Messaging System
- [x] Create messages table in database schema
- [x] Add conversations table for grouping messages
- [x] Create messaging tRPC procedures (send, receive, get history)
- [x] Build chat interface component (ChatBox)
- [x] Create messages page in dashboard
- [x] Add unread message counter
- [ ] Implement WebSocket server for real-time messaging (optional enhancement)
- [ ] Add message notifications (optional enhancement)
- [ ] Implement typing indicators (optional enhancement)

## Phase 15: Russian Language Support
- [x] Create i18n context and language provider
- [x] Create translation files for English and Russian
- [x] Add language switcher component
- [x] Translate all pages and components
- [x] Store language preference in localStorage
- [x] Add language switcher to navigation

## Phase 16: Document Upload System
- [x] Create SellerDocuments page for managing verification documents
- [x] Implement document type selection (passport, contract, photo, video)
- [x] Add document upload UI with drag-and-drop
- [x] Create document list with status tracking
- [x] Add verification status display (pending, approved, rejected)
- [x] Implement rejection reason display
- [x] Add generation rights management display

## Phase 17: S3 Integration for Document Storage
- [x] Create tRPC procedures for document upload with S3
- [x] Implement server-side file validation and security checks
- [x] Add S3 storage helper functions for documents
- [x] Update SellerDocuments component with S3 upload
- [x] Create document download functionality with presigned URLs
- [x] Add document metadata storage in database
- [x] Implement file size and type validation

## Phase 18: Admin Document Verification Section
- [x] Create DocumentVerification component for admin panel
- [x] Display list of uploaded documents with seller info
- [x] Add document preview/download functionality
- [x] Implement approve/reject buttons with comment system
- [x] Add status filters (pending, approved, rejected)
- [x] Create email notifications for verification decisions
- [x] Add document search and sorting
