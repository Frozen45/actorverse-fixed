import { eq, desc, and, like, gte, lte, or, ne } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, actors, characters, licenseTerms, paymentMethods, licenseAgreements, paymentVerifications, disputes, reviews, conversations, messages, InsertMessage, InsertConversation, sellerDocuments } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Actor queries
export async function getActorsByCategory(category: string, limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(actors)
    .where(and(eq(actors.category, category as any), eq(actors.verified, true)))
    .limit(limit)
    .offset(offset);
}

export async function searchActors(query: string, limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(actors)
    .where(and(
      like(actors.name, `%${query}%`),
      eq(actors.verified, true)
    ))
    .limit(limit)
    .offset(offset);
}

export async function getActorById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(actors).where(eq(actors.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getActorsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(actors).where(eq(actors.userId, userId));
}

// Character queries
export async function getCharactersByActor(actorId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(characters).where(eq(characters.actorId, actorId));
}

export async function getCharacterById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(characters).where(eq(characters.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

// License Terms queries
export async function getLicenseTermsByCharacter(characterId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(licenseTerms).where(eq(licenseTerms.characterId, characterId));
}

export async function getLicenseTermById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(licenseTerms).where(eq(licenseTerms.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getLicenseTermsByPriceRange(minPrice: number, maxPrice: number, limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(licenseTerms)
    .where(and(
      gte(licenseTerms.price, minPrice.toString()),
      lte(licenseTerms.price, maxPrice.toString())
    ))
    .limit(limit)
    .offset(offset);
}

// License Agreement queries
export async function getLicenseAgreementsByBuyer(buyerId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(licenseAgreements).where(eq(licenseAgreements.buyerId, buyerId));
}

export async function getLicenseAgreementsBySeller(sellerId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(licenseAgreements).where(eq(licenseAgreements.sellerId, sellerId));
}

// Payment Methods queries
export async function getPaymentMethodsByActor(actorId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(paymentMethods).where(eq(paymentMethods.actorId, actorId));
}

// Disputes queries
export async function getDisputesByBuyer(buyerId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(disputes).where(eq(disputes.buyerId, buyerId));
}

export async function getDisputesBySeller(sellerId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(disputes).where(eq(disputes.sellerId, sellerId));
}

// Review queries
export async function getReviewsByCharacter(characterId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(reviews)
    .where(eq(reviews.characterId, characterId))
    .orderBy(desc(reviews.createdAt));
}

export async function getAverageRating(characterId: number) {
  const db = await getDb();
  if (!db) return 0;

  const allReviews = await getReviewsByCharacter(characterId);
  if (allReviews.length === 0) return 0;
  
  const sum = allReviews.reduce((acc, review) => acc + review.rating, 0);
  return sum / allReviews.length;
}


// Messaging functions
export async function getOrCreateConversation(buyerId: number, sellerId: number, characterId?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await db
    .select()
    .from(conversations)
    .where(and(eq(conversations.buyerId, buyerId), eq(conversations.sellerId, sellerId)))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  const result = await db.insert(conversations).values({
    buyerId,
    sellerId,
    characterId,
  });

  return {
    id: (result as any).insertId as number,
    buyerId,
    sellerId,
    characterId,
    lastMessageAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

// FIX VULN-004: Check that sender is a participant of the conversation
export async function isConversationParticipant(conversationId: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  const result = await db
    .select()
    .from(conversations)
    .where(and(
      eq(conversations.id, conversationId),
      or(
        eq(conversations.buyerId, userId),
        eq(conversations.sellerId, userId)
      )
    ))
    .limit(1);

  return result.length > 0;
}

export async function sendMessage(conversationId: number, senderId: number, content: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(messages).values({
    conversationId,
    senderId,
    content,
  });

  // Update conversation's lastMessageAt
  await db
    .update(conversations)
    .set({ lastMessageAt: new Date() })
    .where(eq(conversations.id, conversationId));

  return {
    id: (result as any).insertId as number,
    conversationId,
    senderId,
    content,
    isRead: false,
    readAt: null,
    createdAt: new Date(),
  };
}

// FIX VULN-001: getConversationMessages now requires userId for access control
export async function getConversationMessages(conversationId: number, userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Verify the user is a participant of this conversation
  const isParticipant = await isConversationParticipant(conversationId, userId);
  if (!isParticipant) {
    throw new Error("Access denied: you are not a participant of this conversation");
  }

  return db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(desc(messages.createdAt))
    .limit(limit)
    .offset(offset);
}

// FIX VULN-006: Use OR instead of AND — user can be buyer OR seller
export async function getUserConversations(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(conversations)
    .where(or(
      eq(conversations.buyerId, userId),
      eq(conversations.sellerId, userId)
    ))
    .orderBy(desc(conversations.lastMessageAt));
}

// FIX VULN-007: Mark incoming messages as read (where senderId != userId, i.e. messages FROM others)
export async function markMessagesAsRead(conversationId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(messages)
    .set({ isRead: true, readAt: new Date() })
    .where(and(
      eq(messages.conversationId, conversationId),
      ne(messages.senderId, userId),  // Mark messages FROM others (not own messages)
      eq(messages.isRead, false)
    ));
}

// FIX VULN-008: Count only unread messages for the specific user (incoming, not sent by them)
export async function getUnreadMessageCount(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get all conversations where the user is a participant
  const userConversations = await getUserConversations(userId);
  if (userConversations.length === 0) return 0;

  const conversationIds = userConversations.map(c => c.id);

  // Count unread messages in those conversations that were NOT sent by this user
  let totalUnread = 0;
  for (const convId of conversationIds) {
    const unreadInConv = await db
      .select({ id: messages.id })
      .from(messages)
      .where(and(
        eq(messages.conversationId, convId),
        ne(messages.senderId, userId),
        eq(messages.isRead, false)
      ));
    totalUnread += unreadInConv.length;
  }

  return totalUnread;
}


// Document functions
export async function createDocument(
  userId: number,
  documentType: string,
  fileName: string,
  fileUrl: string,
  fileSize: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // For now, we'll store document metadata in a simple way
  // In production, you'd want a documents table
  return {
    id: Date.now(),
    userId,
    documentType,
    fileName,
    fileUrl,
    fileSize,
    verificationStatus: "pending" as const,
    uploadedAt: new Date(),
    createdAt: new Date(),
  };
}

export async function getUserDocuments(userId: number) {
  const db = await getDb();
  if (!db) return [];

  // This would query from a documents table in production
  // For now, returning empty array as placeholder
  return [];
}

export async function updateDocumentStatus(
  documentId: number,
  status: "pending" | "approved" | "rejected",
  rejectionReason?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // This would update the documents table in production
  return {
    id: documentId,
    verificationStatus: status,
    rejectionReason,
    updatedAt: new Date(),
  };
}


// ============ Dispute Management Functions ============

export async function getAllDisputes() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(disputes).orderBy(desc(disputes.createdAt));
}

export async function getDisputeById(disputeId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(disputes).where(eq(disputes.id, disputeId)).limit(1);
  return result[0] || null;
}

export async function getDisputesByStatus(status: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(disputes).where(eq(disputes.status, status as any)).orderBy(desc(disputes.createdAt));
}

export async function createDispute(data: {
  agreementId: number;
  buyerId: number;
  sellerId: number;
  type: "payment_issue" | "license_not_provided" | "other";
  description: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(disputes).values({
    agreementId: data.agreementId,
    buyerId: data.buyerId,
    sellerId: data.sellerId,
    type: data.type as any,
    description: data.description,
    status: "open" as any,
  });

  return {
    id: (result as any).insertId as number,
    ...data,
    status: "open",
    createdAt: new Date(),
  };
}

export async function resolveDispute(disputeId: number, data: {
  resolution: string;
  resolvedBy: number;
  notes?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(disputes)
    .set({
      status: "resolved" as any,
      resolution: data.resolution,
      resolvedBy: data.resolvedBy,
      resolvedAt: new Date(),
    })
    .where(eq(disputes.id, disputeId));

  return {
    id: disputeId,
    status: "resolved",
    resolution: data.resolution,
    resolvedAt: new Date(),
  };
}

export async function getDisputeWithDetails(disputeId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const dispute = await db.select().from(disputes).where(eq(disputes.id, disputeId)).limit(1);
  if (!dispute.length) return null;

  const d = dispute[0];
  
  // Get buyer and seller info
  const buyerResult = await db.select().from(users).where(eq(users.id, d.buyerId)).limit(1);
  const sellerResult = await db.select().from(users).where(eq(users.id, d.sellerId)).limit(1);
  
  // Get agreement info
  const agreementResult = await db.select().from(licenseAgreements).where(eq(licenseAgreements.id, d.agreementId)).limit(1);

  return {
    ...d,
    buyer: buyerResult[0] || null,
    seller: sellerResult[0] || null,
    agreement: agreementResult[0] || null,
  };
}
