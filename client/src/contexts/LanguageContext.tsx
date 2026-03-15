import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Language = "en" | "ru";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>("en");

  // Load language from localStorage on mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem("language") as Language | null;
    if (savedLanguage && (savedLanguage === "en" || savedLanguage === "ru")) {
      setLanguageState(savedLanguage);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  };

  const t = (key: string): string => {
    const keys = key.split(".");
    let value: any = translations[language];

    for (const k of keys) {
      value = value?.[k];
    }

    return typeof value === "string" ? value : key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
};

// Translation files
const translations: Record<Language, Record<string, any>> = {
  en: {
    nav: {
      catalog: "Catalog",
      howItWorks: "How It Works",
      about: "About",
      dashboard: "Dashboard",
      messages: "Messages",
      logout: "Logout",
    },
    home: {
      title: "The Marketplace for AI-Generated Digital Twins",
      subtitle: "Buy and sell licenses to generate AI videos and photos with real actors and characters. Monetize your likeness or find the perfect digital talent for your projects.",
      browseCatalog: "Browse Catalog",
      becomeSeller: "Become a Seller",
      stats: {
        actors: "Actors & Characters",
        users: "Active Users",
        revenue: "Total Revenue",
      },
    },
    catalog: {
      title: "Browse Digital Talents",
      subtitle: "Discover verified actors and characters ready for AI-generated content creation",
      search: "Search actors, characters, or creators...",
      categories: "Categories",
      priceRange: "Price Range",
      rating: "Rating",
      under100: "Under $100",
      range100_500: "$100 - $500",
      range500_1000: "$500 - $1000",
      over1000: "Over $1000",
      noResults: "No results found for your search",
      selectCategory: "Select a category to browse",
      clearSearch: "Clear Search",
      previous: "Previous",
      next: "Next",
    },
    actorDetails: {
      availableCharacters: "Available Characters & Licenses",
      about: "About",
      sellerInformation: "Seller Information",
      licensingInformation: "Licensing Information",
      category: "Category",
      verification: "Verification",
      verified: "✓ Verified",
      pendingVerification: "Pending Verification",
      charactersAvailable: "Characters Available",
      viewDetails: "View Details",
      addToCart: "Add to Cart",
    },
    licensing: {
      personal: "Personal",
      commercial: "Commercial",
      enterprise: "Enterprise",
      tier: "Tier",
      price: "Price",
      usageRights: "Usage Rights",
      maxGenerations: "Max Generations",
      expiryDays: "Expiry Days",
    },
    cart: {
      title: "Shopping Cart",
      empty: "Your cart is empty",
      continueShopping: "Continue Shopping",
      checkout: "Proceed to Checkout",
      total: "Total",
      item: "Item",
      items: "Items",
      remove: "Remove",
      quantity: "Quantity",
    },
    dashboard: {
      title: "Dashboard",
      myLicenses: "My Licenses",
      apiKeys: "API Keys",
      purchaseHistory: "Purchase History",
      activeSubscriptions: "Active Subscriptions",
      expiredLicenses: "Expired Licenses",
      generateNewKey: "Generate New Key",
      copyKey: "Copy Key",
      copied: "Copied!",
    },
    messages: {
      title: "Messages",
      conversations: "Conversations",
      noConversations: "No conversations yet. Start chatting with sellers!",
      selectConversation: "Select a conversation to start messaging",
      typeMessage: "Type a message...",
      online: "Online",
      lastMessage: "Last message",
    },
    becomeSeller: {
      title: "Become a Seller",
      subtitle: "Start monetizing your likeness or character",
      benefits: "Benefits",
      requirements: "Requirements",
      commissions: "Commission Structure",
      register: "Register as Seller",
      passiveIncome: "Passive Income",
      globalAudience: "Global Audience",
      fullControl: "Full Control",
      highQuality: "High Quality Content",
      verifiedProfile: "Verified Profile",
      dedicated: "Dedicated Support",
    },
    sellerProfile: {
      followers: "Followers",
      completionRate: "Completion Rate",
      responseTime: "Response Time",
      sales: "Sales",
      earnings: "Earnings",
      portfolio: "Portfolio",
      reviews: "Reviews",
      follow: "Follow",
      contact: "Contact",
      share: "Share",
      specializations: "Specializations",
      socialLinks: "Social Links",
    },
    kyc: {
      title: "KYC Verification",
      subtitle: "Verify your identity to become a seller",
      documentType: "Document Type",
      passport: "Passport",
      license: "License",
      idCard: "ID Card",
      uploadDocument: "Upload Document",
      submit: "Submit",
      pending: "Pending",
      approved: "Approved",
      rejected: "Rejected",
    },
    admin: {
      title: "Admin Panel",
      moderation: "Content Moderation",
      verifications: "Verifications",
      users: "Users",
      reports: "Reports",
      approve: "Approve",
      reject: "Reject",
      pending: "Pending",
    },
    common: {
      loading: "Loading...",
      error: "Error",
      success: "Success",
      cancel: "Cancel",
      save: "Save",
      delete: "Delete",
      edit: "Edit",
      close: "Close",
      back: "Back",
      next: "Next",
      previous: "Previous",
      submit: "Submit",
      logout: "Logout",
      login: "Login",
      email: "Email",
      password: "Password",
      name: "Name",
      bio: "Bio",
      description: "Description",
      rating: "Rating",
      reviews: "Reviews",
      price: "Price",
      status: "Status",
      createdAt: "Created At",
      updatedAt: "Updated At",
    },
  },
  ru: {
    nav: {
      catalog: "Каталог",
      howItWorks: "Как это работает",
      about: "О нас",
      dashboard: "Панель управления",
      messages: "Сообщения",
      logout: "Выход",
    },
    home: {
      title: "Маркетплейс для AI-генерируемых цифровых двойников",
      subtitle: "Покупайте и продавайте лицензии на создание AI видео и фото с реальными актерами и персонажами. Монетизируйте свой образ или найдите идеального цифрового таланта для своих проектов.",
      browseCatalog: "Просмотреть каталог",
      becomeSeller: "Стать продавцом",
      stats: {
        actors: "Актеры и персонажи",
        users: "Активные пользователи",
        revenue: "Общий доход",
      },
    },
    catalog: {
      title: "Просмотрите цифровые таланты",
      subtitle: "Откройте для себя проверенных актеров и персонажей, готовых к созданию AI-контента",
      search: "Поиск актеров, персонажей или создателей...",
      categories: "Категории",
      priceRange: "Диапазон цен",
      rating: "Рейтинг",
      under100: "До $100",
      range100_500: "$100 - $500",
      range500_1000: "$500 - $1000",
      over1000: "Более $1000",
      noResults: "По вашему запросу ничего не найдено",
      selectCategory: "Выберите категорию для просмотра",
      clearSearch: "Очистить поиск",
      previous: "Назад",
      next: "Далее",
    },
    actorDetails: {
      availableCharacters: "Доступные персонажи и лицензии",
      about: "О персонаже",
      sellerInformation: "Информация о продавце",
      licensingInformation: "Информация о лицензировании",
      category: "Категория",
      verification: "Верификация",
      verified: "✓ Проверено",
      pendingVerification: "Ожидание проверки",
      charactersAvailable: "Доступные персонажи",
      viewDetails: "Подробнее",
      addToCart: "Добавить в корзину",
    },
    licensing: {
      personal: "Личное использование",
      commercial: "Коммерческое",
      enterprise: "Предприятие",
      tier: "Уровень",
      price: "Цена",
      usageRights: "Права использования",
      maxGenerations: "Макс. генераций",
      expiryDays: "Дней до истечения",
    },
    cart: {
      title: "Корзина",
      empty: "Ваша корзина пуста",
      continueShopping: "Продолжить покупки",
      checkout: "Перейти к оформлению",
      total: "Итого",
      item: "Товар",
      items: "Товары",
      remove: "Удалить",
      quantity: "Количество",
    },
    dashboard: {
      title: "Панель управления",
      myLicenses: "Мои лицензии",
      apiKeys: "API ключи",
      purchaseHistory: "История покупок",
      activeSubscriptions: "Активные подписки",
      expiredLicenses: "Истекшие лицензии",
      generateNewKey: "Создать новый ключ",
      copyKey: "Копировать ключ",
      copied: "Скопировано!",
    },
    messages: {
      title: "Сообщения",
      conversations: "Разговоры",
      noConversations: "Нет разговоров. Начните общение с продавцами!",
      selectConversation: "Выберите разговор для начала общения",
      typeMessage: "Введите сообщение...",
      online: "В сети",
      lastMessage: "Последнее сообщение",
    },
    becomeSeller: {
      title: "Стать продавцом",
      subtitle: "Начните монетизировать свой образ или персонаж",
      benefits: "Преимущества",
      requirements: "Требования",
      commissions: "Структура комиссий",
      register: "Зарегистрироваться как продавец",
      passiveIncome: "Пассивный доход",
      globalAudience: "Глобальная аудитория",
      fullControl: "Полный контроль",
      highQuality: "Высокое качество контента",
      verifiedProfile: "Проверенный профиль",
      dedicated: "Выделенная поддержка",
    },
    sellerProfile: {
      followers: "Подписчики",
      completionRate: "Процент завершения",
      responseTime: "Время ответа",
      sales: "Продажи",
      earnings: "Заработки",
      portfolio: "Портфолио",
      reviews: "Отзывы",
      follow: "Подписаться",
      contact: "Контакт",
      share: "Поделиться",
      specializations: "Специализации",
      socialLinks: "Социальные сети",
    },
    kyc: {
      title: "KYC Верификация",
      subtitle: "Подтвердите вашу личность, чтобы стать продавцом",
      documentType: "Тип документа",
      passport: "Паспорт",
      license: "Водительское удостоверение",
      idCard: "Удостоверение личности",
      uploadDocument: "Загрузить документ",
      submit: "Отправить",
      pending: "В ожидании",
      approved: "Одобрено",
      rejected: "Отклонено",
    },
    admin: {
      title: "Админ-панель",
      moderation: "Модерация контента",
      verifications: "Верификации",
      users: "Пользователи",
      reports: "Отчеты",
      approve: "Одобрить",
      reject: "Отклонить",
      pending: "В ожидании",
    },
    common: {
      loading: "Загрузка...",
      error: "Ошибка",
      success: "Успешно",
      cancel: "Отмена",
      save: "Сохранить",
      delete: "Удалить",
      edit: "Редактировать",
      close: "Закрыть",
      back: "Назад",
      next: "Далее",
      previous: "Назад",
      submit: "Отправить",
      logout: "Выход",
      login: "Вход",
      email: "Электронная почта",
      password: "Пароль",
      name: "Имя",
      bio: "Биография",
      description: "Описание",
      rating: "Рейтинг",
      reviews: "Отзывы",
      price: "Цена",
      status: "Статус",
      createdAt: "Создано",
      updatedAt: "Обновлено",
    },
  },
};
