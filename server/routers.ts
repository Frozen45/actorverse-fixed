import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, adminProcedure } from "./_core/trpc";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import {
  getDb,
  getActorsByCategory,
  searchActors,
  getActorById,
  getCharactersByActor,
  getLicenseTermsByCharacter,
  getLicenseTermById,
  getReviewsByCharacter,
  getAverageRating,
  getOrCreateConversation,
  sendMessage,
  getConversationMessages,
  getUserConversations,
  markMessagesAsRead,
  getUnreadMessageCount,
  getAllDisputes,
  getDisputeById,
  getDisputesByStatus,
  createDispute,
  resolveDispute,
  getDisputeWithDetails,
  isConversationParticipant,
} from "./db";
import { licenseTerms, paymentMethods, licenseAgreements, paymentVerifications } from "../drizzle/schema";
import { protectedProcedure } from "./_core/trpc";
import { storagePut, storageGet } from "./storage";
import { TRPCError } from "@trpc/server";
import { logger } from "./_core/logger";

// FIX VULN-019: Magic bytes validation for file type verification
const FILE_MAGIC_BYTES: Record<string, number[][]> = {
  pdf: [[0x25, 0x50, 0x44, 0x46]],
  jpg: [[0xFF, 0xD8, 0xFF]],
  jpeg: [[0xFF, 0xD8, 0xFF]],
  png: [[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]],
  mp4: [
    [0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70],
    [0x00, 0x00, 0x00, 0x1C, 0x66, 0x74, 0x79, 0x70],
  ],
};

function validateMagicBytes(buffer: Buffer, ext: string): boolean {
  const signatures = FILE_MAGIC_BYTES[ext];
  if (!signatures) return false;
  return signatures.some(sig => sig.every((byte, i) => buffer[i] === byte));
}

// FIX VULN-010: URL validation helper
function isValidHttpUrl(str: string): boolean {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Catalog routers
  catalog: router({
    // Get actors by category
    getByCategory: publicProcedure
      .input(z.object({
        category: z.enum(["Movies", "Games", "Bloggers", "Anime"]),
        // FIX VULN-009: Add max limits to prevent DoS
        limit: z.number().min(1).max(100).default(20),
        offset: z.number().min(0).default(0),
      }))
      .query(async ({ input }) => {
        const actorsList = await getActorsByCategory(input.category, input.limit, input.offset);
        
        // Enrich with character and rating data
        const enriched = await Promise.all(
          actorsList.map(async (actor) => {
            const actorCharacters = await getCharactersByActor(actor.id);
            return {
              ...actor,
              characterCount: actorCharacters.length,
            };
          })
        );

        return enriched;
      }),

    // Search actors
    search: publicProcedure
      .input(z.object({
        // FIX VULN-012: Add max length to search query
        query: z.string().min(1).max(200),
        // FIX VULN-009: Add max limits to prevent DoS
        limit: z.number().min(1).max(100).default(20),
        offset: z.number().min(0).default(0),
      }))
      .query(async ({ input }) => {
        const results = await searchActors(input.query, input.limit, input.offset);
        
        const enriched = await Promise.all(
          results.map(async (actor) => {
            const actorCharacters = await getCharactersByActor(actor.id);
            return {
              ...actor,
              characterCount: actorCharacters.length,
            };
          })
        );

        return enriched;
      }),

    // Get actor details with characters and licenses
    getActorDetails: publicProcedure
      .input(z.object({
        actorId: z.number(),
      }))
      .query(async ({ input }) => {
        const actor = await getActorById(input.actorId);
        if (!actor) return null;

        const actorCharacters = await getCharactersByActor(input.actorId);

        // Enrich characters with licenses and ratings
        const enrichedCharacters = await Promise.all(
          actorCharacters.map(async (character) => {
            const characterLicenses = await getLicenseTermsByCharacter(character.id);
            const characterReviews = await getReviewsByCharacter(character.id);
            const avgRating = await getAverageRating(character.id);

            return {
              ...character,
              licenses: characterLicenses,
              reviews: characterReviews,
              averageRating: avgRating,
              reviewCount: characterReviews.length,
            };
          })
        );

        return {
          ...actor,
          characters: enrichedCharacters,
        };
      }),

    // Get character details
    getCharacterDetails: publicProcedure
      .input(z.object({
        characterId: z.number(),
      }))
      .query(async ({ input }) => {
        const character = await getCharactersByActor(0); // This is a placeholder
        // In a real scenario, we'd need a getCharacterById function
        return null;
      }),

    // Get all categories with counts
    getCategories: publicProcedure
      .query(async () => {
        const categories = ["Movies", "Games", "Bloggers", "Anime"] as const;
        const result = await Promise.all(
          categories.map(async (category) => {
            const actors = await getActorsByCategory(category, 1, 0);
            return {
              name: category,
              count: actors.length,
              icon: 
                category === "Movies" ? "🎬" :
                category === "Games" ? "🎮" :
                category === "Bloggers" ? "📱" :
                "✨",
            };
          })
        );
        return result;
      }),

    // Get license term by ID (moved from licensing to catalog for consistency)
    getLicenseTerm: publicProcedure
      .input(z.object({ licenseTermId: z.number().int().positive() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return null;
        return db.select().from(licenseTerms).where(eq(licenseTerms.id, input.licenseTermId)).limit(1).then(r => r[0] || null);
      }),
  }),

  // Messaging routers
  messaging: router({
    // Get or create conversation
    getOrCreateConversation: protectedProcedure
      .input(z.object({
        sellerId: z.number(),
        characterId: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return getOrCreateConversation(ctx.user.id, input.sellerId, input.characterId);
      }),

    // Send message
    sendMessage: protectedProcedure
      .input(z.object({
        conversationId: z.number().int().positive(),
        content: z.string().min(1).max(5000),
      }))
      .mutation(async ({ input, ctx }) => {
        // FIX VULN-004: Verify user is a participant before sending
        const isParticipant = await isConversationParticipant(input.conversationId, ctx.user.id);
        if (!isParticipant) {
          throw new TRPCError({ code: "FORBIDDEN", message: "You are not a participant of this conversation" });
        }
        return sendMessage(input.conversationId, ctx.user.id, input.content);
      }),

    // FIX VULN-001: Get messages — now requires authentication and ownership check
    getMessages: protectedProcedure
      .input(z.object({
        conversationId: z.number().int().positive(),
        // FIX VULN-009: Add max limits to prevent DoS
        limit: z.number().min(1).max(200).default(50),
        offset: z.number().min(0).default(0),
      }))
      .query(async ({ input, ctx }) => {
        // getConversationMessages now validates participant access internally
        return getConversationMessages(input.conversationId, ctx.user.id, input.limit, input.offset);
      }),

    // Get user conversations
    getConversations: protectedProcedure
      .query(async ({ ctx }) => {
        return getUserConversations(ctx.user.id);
      }),

    // Mark messages as read
    markAsRead: protectedProcedure
      .input(z.object({
        conversationId: z.number().int().positive(),
      }))
      .mutation(async ({ input, ctx }) => {
        // FIX VULN-016: Verify user is a participant before marking as read
        const isParticipant = await isConversationParticipant(input.conversationId, ctx.user.id);
        if (!isParticipant) {
          throw new TRPCError({ code: "FORBIDDEN", message: "You are not a participant of this conversation" });
        }
        return markMessagesAsRead(input.conversationId, ctx.user.id);
      }),

    // Get unread count
    getUnreadCount: protectedProcedure
      .query(async ({ ctx }) => {
        return getUnreadMessageCount(ctx.user.id);
      }),
  }),

  documents: router({
    uploadDocument: protectedProcedure
      .input(z.object({
        // FIX VULN-011: Validate documentType via enum
        documentType: z.enum(["passport", "id_card", "driver_license", "contract", "rights_certificate", "photo", "video"]),
        // FIX: Add max length for fileName
        fileName: z.string().min(1).max(255),
        fileData: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        try {
          const buffer = Buffer.from(input.fileData, 'base64');
          // Security: Strict file size limit (10MB)
          const maxSize = 10 * 1024 * 1024;
          if (buffer.length > maxSize) {
            throw new Error('File too large (max 10MB)');
          }
          // Security: Validate file extension
          const ext = input.fileName.split('.').pop()?.toLowerCase();
          const allowedExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'mp4'];
          if (!ext || !allowedExtensions.includes(ext)) {
            throw new Error('File type not allowed');
          }
          // Security: Validate file name (prevent path traversal)
          if (input.fileName.includes('..') || input.fileName.includes('/') || input.fileName.includes('\\')) {
            throw new TRPCError({ code: "BAD_REQUEST", message: 'Invalid file name' });
          }
          // FIX VULN-019: Validate magic bytes (actual file content)
          if (!validateMagicBytes(buffer, ext)) {
            throw new TRPCError({ code: "BAD_REQUEST", message: 'File content does not match declared type' });
          }
          const mimeTypes: Record<string, string> = {
            'pdf': 'application/pdf',
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'png': 'image/png',
            'mp4': 'video/mp4',
          };
          const mimeType = mimeTypes[ext] || 'application/octet-stream';
          const fileKey = `documents/${ctx.user.id}/${Date.now()}-${input.fileName}`;
          const { url } = await storagePut(fileKey, buffer, mimeType);
          // FIX VULN-024: Use structured logger
          logger.info(`File uploaded for user ${ctx.user.id}`, { fileName: input.fileName, documentType: input.documentType });
          return {
            success: true,
            fileUrl: url,
            fileName: input.fileName,
            documentType: input.documentType,
            uploadedAt: new Date(),
            verificationStatus: 'pending' as const,
          };
        } catch (error) {
          // FIX VULN-020: Don't leak internal error details to client
          logger.error(`File upload failed for user ${ctx.user.id}`, {
            error: error instanceof Error ? error.message : 'Unknown error'
          });
          if (error instanceof TRPCError) throw error;
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: 'Failed to upload document' });
        }
      }),
  }),

  // Licensing routers
  licensing: router({
    // Get seller's payment methods
    getSellerPaymentMethods: publicProcedure
      .input(z.object({ sellerId: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];
        return db.select().from(paymentMethods).where(and(eq(paymentMethods.actorId, input.sellerId), eq(paymentMethods.isActive, true)));
      }),

    // FIX VULN-002 & VULN-003: Create license agreement
    // buyerId is taken from session (ctx.user.id), price is fetched from DB
    createLicenseAgreement: protectedProcedure
      .input(z.object({
        // FIX VULN-003: Remove buyerId from input — use ctx.user.id instead
        sellerId: z.number().int().positive(),
        characterId: z.number().int().positive(),
        licenseTermId: z.number().int().positive(),
        // FIX VULN-002: Remove price from input — fetch from DB
      }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: 'Database not available' });

        // FIX VULN-003: Use authenticated user's ID as buyerId
        const buyerId = ctx.user.id;

        // FIX VULN-002: Fetch the real price from the database
        const licenseTerm = await getLicenseTermById(input.licenseTermId);
        if (!licenseTerm) {
          throw new TRPCError({ code: "NOT_FOUND", message: 'License term not found' });
        }
        if (licenseTerm.characterId !== input.characterId) {
          throw new TRPCError({ code: "BAD_REQUEST", message: 'License term does not match character' });
        }

        const result = await db.insert(licenseAgreements).values({
          buyerId,
          sellerId: input.sellerId,
          characterId: input.characterId,
          licenseTermId: input.licenseTermId,
          price: licenseTerm.price, // Server-side price
          status: 'pending',
        });

        logger.info('License agreement created', { buyerId, sellerId: input.sellerId, price: licenseTerm.price });

        return {
          id: (result as any).insertId as number,
          buyerId,
          sellerId: input.sellerId,
          characterId: input.characterId,
          licenseTermId: input.licenseTermId,
          price: Number(licenseTerm.price),
          status: 'pending',
          createdAt: new Date(),
        };
      }),

    // FIX VULN-003 & VULN-010: Create payment verification
    createPaymentVerification: protectedProcedure
      .input(z.object({
        agreementId: z.number().int().positive(),
        // FIX VULN-003: Remove buyerId from input — use ctx.user.id instead
        sellerId: z.number().int().positive(),
        amount: z.number().positive(),
        paymentMethod: z.string().min(1).max(50),
        // FIX VULN-010: Validate proofUrl as a proper URL
        proofUrl: z.string().url().max(2048),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: 'Database not available' });

        // FIX VULN-003: Use authenticated user's ID as buyerId
        const buyerId = ctx.user.id;

        // FIX VULN-010: Additional URL validation
        if (!isValidHttpUrl(input.proofUrl)) {
          throw new TRPCError({ code: "BAD_REQUEST", message: 'Invalid proof URL' });
        }

        const result = await db.insert(paymentVerifications).values({
          agreementId: input.agreementId,
          buyerId,
          sellerId: input.sellerId,
          amount: input.amount.toString(),
          paymentMethod: input.paymentMethod,
          proofUrl: input.proofUrl,
          status: 'pending',
        });

        logger.info('Payment verification created', { buyerId, agreementId: input.agreementId, amount: input.amount });

        return {
          id: (result as any).insertId as number,
          agreementId: input.agreementId,
          buyerId,
          sellerId: input.sellerId,
          amount: input.amount,
          paymentMethod: input.paymentMethod,
          proofUrl: input.proofUrl,
          status: 'pending',
          createdAt: new Date(),
        };
      }),
  }),

  // FIX VULN-014: Admin routers now use adminProcedure (built-in role check)
  admin: router({
    // Get all disputes
    getAllDisputes: adminProcedure
      .query(async () => {
        return await getAllDisputes();
      }),

    // Get disputes by status
    getDisputesByStatus: adminProcedure
      // FIX: Validate status via enum
      .input(z.object({ status: z.enum(["open", "in_review", "resolved", "closed"]) }))
      .query(async ({ input }) => {
        return await getDisputesByStatus(input.status);
      }),

    // Get dispute details
    getDisputeDetails: adminProcedure
      .input(z.object({ disputeId: z.number().int().positive() }))
      .query(async ({ input }) => {
        return await getDisputeWithDetails(input.disputeId);
      }),

    // Resolve dispute
    resolveDispute: adminProcedure
      .input(z.object({
        disputeId: z.number().int().positive(),
        resolution: z.string().min(1).max(2000),
        notes: z.string().max(2000).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        logger.info('Dispute resolved by admin', { disputeId: input.disputeId, adminId: ctx.user.id });
        return await resolveDispute(input.disputeId, {
          resolution: input.resolution,
          resolvedBy: ctx.user.id,
          notes: input.notes,
        });
      }),
  }),
});

export type AppRouter = typeof appRouter;
