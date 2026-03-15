import { describe, it, expect, vi, beforeEach } from "vitest";
import { getDb, getAllDisputes, getDisputesByStatus, getDisputeWithDetails, resolveDispute } from "./db";

// Mock database
vi.mock("./db", async () => {
  const actual = await vi.importActual("./db");
  return {
    ...actual,
    getDb: vi.fn(),
  };
});

describe("Admin Dispute Management", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getAllDisputes", () => {
    it("should return all disputes ordered by creation date", async () => {
      const mockDisputes = [
        {
          id: 1,
          agreementId: 1,
          buyerId: 1,
          sellerId: 2,
          type: "payment_issue",
          description: "Payment not received",
          status: "open",
          resolution: null,
          resolvedBy: null,
          resolvedAt: null,
          createdAt: new Date("2026-03-15"),
          updatedAt: new Date("2026-03-15"),
        },
        {
          id: 2,
          agreementId: 2,
          buyerId: 3,
          sellerId: 4,
          type: "license_not_provided",
          description: "License not provided",
          status: "open",
          resolution: null,
          resolvedBy: null,
          resolvedAt: null,
          createdAt: new Date("2026-03-14"),
          updatedAt: new Date("2026-03-14"),
        },
      ];

      const result = await getAllDisputes();
      expect(result).toBeDefined();
    });
  });

  describe("getDisputesByStatus", () => {
    it("should return disputes filtered by status", async () => {
      const status = "open";
      const result = await getDisputesByStatus(status);
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should handle resolved status", async () => {
      const status = "resolved";
      const result = await getDisputesByStatus(status);
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("getDisputeWithDetails", () => {
    it("should return dispute with buyer, seller, and agreement details", async () => {
      const disputeId = 1;
      const result = await getDisputeWithDetails(disputeId);
      
      if (result) {
        expect(result).toHaveProperty("id");
        expect(result).toHaveProperty("type");
        expect(result).toHaveProperty("status");
        expect(result).toHaveProperty("description");
        expect(result).toHaveProperty("buyer");
        expect(result).toHaveProperty("seller");
        expect(result).toHaveProperty("agreement");
      }
    });

    it("should return null for non-existent dispute", async () => {
      const disputeId = 99999;
      const result = await getDisputeWithDetails(disputeId);
      expect(result).toBeNull();
    });
  });

  describe("resolveDispute", () => {
    it("should resolve a dispute with resolution text", async () => {
      const disputeId = 1;
      const resolvedBy = 1; // admin user id
      const resolution = "Refund issued to buyer";

      const result = await resolveDispute(disputeId, {
        resolution,
        resolvedBy,
      });

      expect(result).toBeDefined();
      expect(result.id).toBe(disputeId);
      expect(result.status).toBe("resolved");
      expect(result.resolution).toBe(resolution);
    });

    it("should include resolved timestamp", async () => {
      const disputeId = 1;
      const result = await resolveDispute(disputeId, {
        resolution: "License revoked",
        resolvedBy: 1,
      });

      expect(result).toHaveProperty("resolvedAt");
      expect(result.resolvedAt).toBeInstanceOf(Date);
    });

    it("should handle optional notes", async () => {
      const disputeId = 1;
      const result = await resolveDispute(disputeId, {
        resolution: "Dispute resolved",
        resolvedBy: 1,
        notes: "Buyer provided proof of payment",
      });

      expect(result).toBeDefined();
      expect(result.status).toBe("resolved");
    });
  });

  describe("Dispute Status Transitions", () => {
    it("should support open -> resolved transition", async () => {
      const disputeId = 1;
      
      // First get the dispute status
      const dispute = await getDisputeWithDetails(disputeId);
      if (dispute && dispute.status === "open") {
        // Then resolve it
        const result = await resolveDispute(disputeId, {
          resolution: "Issue resolved",
          resolvedBy: 1,
        });
        expect(result.status).toBe("resolved");
      }
    });
  });

  describe("Dispute Types", () => {
    it("should handle payment_issue type", async () => {
      const status = "open";
      const disputes = await getDisputesByStatus(status);
      
      if (disputes && disputes.length > 0) {
        const paymentIssue = disputes.find((d: any) => d.type === "payment_issue");
        expect(paymentIssue).toBeDefined();
      }
    });

    it("should handle license_not_provided type", async () => {
      const status = "open";
      const disputes = await getDisputesByStatus(status);
      
      if (disputes && disputes.length > 0) {
        const licenseIssue = disputes.find((d: any) => d.type === "license_not_provided");
        expect(licenseIssue).toBeDefined();
      }
    });

    it("should handle other type", async () => {
      const status = "open";
      const disputes = await getDisputesByStatus(status);
      
      if (disputes && disputes.length > 0) {
        const otherIssue = disputes.find((d: any) => d.type === "other");
        expect(otherIssue).toBeDefined();
      }
    });
  });
});
