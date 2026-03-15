import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  boolean,
  longtext,
  json,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Actors table - sellers who list their digital twins
export const actors = mysqlTable("actors", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  bio: text("bio"),
  category: mysqlEnum("category", ["Movies", "Games", "Bloggers", "Anime"]).notNull(),
  avatarUrl: text("avatarUrl"),
  portfolioUrl: text("portfolioUrl"),
  verified: boolean("verified").default(false).notNull(),
  verificationStatus: mysqlEnum("verificationStatus", ["pending", "approved", "rejected"])
    .default("pending")
    .notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Actor = typeof actors.$inferSelect;
export type InsertActor = typeof actors.$inferInsert;

// Characters table - individual digital twins
export const characters = mysqlTable("characters", {
  id: int("id").autoincrement().primaryKey(),
  actorId: int("actorId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: text("imageUrl"),
  exampleVideoUrl: text("exampleVideoUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Character = typeof characters.$inferSelect;
export type InsertCharacter = typeof characters.$inferInsert;

// License Terms table - conditions for licensing a character
export const licenseTerms = mysqlTable("license_terms", {
  id: int("id").autoincrement().primaryKey(),
  characterId: int("characterId").notNull(),
  tier: mysqlEnum("tier", ["Personal", "Commercial", "Enterprise"]).notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  description: text("description"),
  usageRights: longtext("usageRights"), // Description of what buyer can do
  durationDays: int("durationDays"), // License duration in days
  restrictions: longtext("restrictions"), // Any restrictions on usage
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type LicenseTerm = typeof licenseTerms.$inferSelect;
export type InsertLicenseTerm = typeof licenseTerms.$inferInsert;

// Payment Methods table - seller's payment methods
export const paymentMethods = mysqlTable("payment_methods", {
  id: int("id").autoincrement().primaryKey(),
  actorId: int("actorId").notNull(),
  type: mysqlEnum("type", ["stripe", "paypal", "bank", "crypto", "other"]).notNull(),
  details: text("details").notNull(), // JSON or encrypted details
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PaymentMethod = typeof paymentMethods.$inferSelect;
export type InsertPaymentMethod = typeof paymentMethods.$inferInsert;

// License Agreements table - agreements between buyer and seller
export const licenseAgreements = mysqlTable("license_agreements", {
  id: int("id").autoincrement().primaryKey(),
  buyerId: int("buyerId").notNull(),
  sellerId: int("sellerId").notNull(),
  characterId: int("characterId").notNull(),
  licenseTermId: int("licenseTermId").notNull(),
  status: mysqlEnum("status", ["pending", "active", "expired", "cancelled"]).default("pending").notNull(),
  startDate: timestamp("startDate"),
  endDate: timestamp("endDate"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type LicenseAgreement = typeof licenseAgreements.$inferSelect;
export type InsertLicenseAgreement = typeof licenseAgreements.$inferInsert;

// Payment Verifications table - verification of payments between buyer and seller
export const paymentVerifications = mysqlTable("payment_verifications", {
  id: int("id").autoincrement().primaryKey(),
  agreementId: int("agreementId").notNull(),
  buyerId: int("buyerId").notNull(),
  sellerId: int("sellerId").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: varchar("paymentMethod", { length: 50 }).notNull(),
  status: mysqlEnum("status", ["pending", "verified", "disputed", "rejected"]).default("pending").notNull(),
  proofUrl: text("proofUrl"), // URL to payment proof (screenshot, receipt)
  sellerConfirmed: boolean("sellerConfirmed").default(false).notNull(),
  adminNotes: text("adminNotes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PaymentVerification = typeof paymentVerifications.$inferSelect;
export type InsertPaymentVerification = typeof paymentVerifications.$inferInsert;

// Disputes table - disputes between buyer and seller
export const disputes = mysqlTable("disputes", {
  id: int("id").autoincrement().primaryKey(),
  agreementId: int("agreementId").notNull(),
  buyerId: int("buyerId").notNull(),
  sellerId: int("sellerId").notNull(),
  type: mysqlEnum("type", ["payment_issue", "license_not_provided", "other"]).notNull(),
  description: text("description").notNull(),
  status: mysqlEnum("status", ["open", "in_review", "resolved", "closed"]).default("open").notNull(),
  resolution: text("resolution"),
  resolvedBy: int("resolvedBy"), // FK to admin user
  resolvedAt: timestamp("resolvedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Dispute = typeof disputes.$inferSelect;
export type InsertDispute = typeof disputes.$inferInsert;

// Reviews table - ratings and feedback
export const reviews = mysqlTable("reviews", {
  id: int("id").autoincrement().primaryKey(),
  characterId: int("characterId").notNull(),
  buyerId: int("buyerId").notNull(),
  sellerId: int("sellerId").notNull(),
  agreementId: int("agreementId"),
  rating: int("rating").notNull(), // 1-5
  comment: text("comment"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;

// KYC Verifications table - identity verification for sellers
export const kycVerifications = mysqlTable("kyc_verifications", {
  id: int("id").autoincrement().primaryKey(),
  actorId: int("actorId").notNull(),
  documentType: mysqlEnum("documentType", ["passport", "license", "idCard"]).notNull(),
  documentUrl: text("documentUrl").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  rejectionReason: text("rejectionReason"),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
  reviewedAt: timestamp("reviewedAt"),
  reviewedBy: int("reviewedBy"), // FK to admin user
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type KycVerification = typeof kycVerifications.$inferSelect;
export type InsertKycVerification = typeof kycVerifications.$inferInsert;

// Conversations table - chat threads between users
export const conversations = mysqlTable("conversations", {
  id: int("id").autoincrement().primaryKey(),
  buyerId: int("buyerId").notNull(),
  sellerId: int("sellerId").notNull(),
  characterId: int("characterId"),
  agreementId: int("agreementId"),
  lastMessageAt: timestamp("lastMessageAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = typeof conversations.$inferInsert;

// Messages table - individual messages in conversations
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  conversationId: int("conversationId").notNull(),
  senderId: int("senderId").notNull(),
  content: text("content").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  readAt: timestamp("readAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

// Seller Documents table - documents uploaded by sellers for verification
export const sellerDocuments = mysqlTable("seller_documents", {
  id: int("id").autoincrement().primaryKey(),
  actorId: int("actorId").notNull(),
  documentType: mysqlEnum("documentType", ["passport", "contract", "photo", "video"]).notNull(),
  documentUrl: text("documentUrl").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  rejectionReason: text("rejectionReason"),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
  reviewedAt: timestamp("reviewedAt"),
  reviewedBy: int("reviewedBy"), // FK to admin user
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SellerDocument = typeof sellerDocuments.$inferSelect;
export type InsertSellerDocument = typeof sellerDocuments.$inferInsert;
