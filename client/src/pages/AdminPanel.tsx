import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Check, X, Eye, AlertCircle, Users, FileText, Scale } from "lucide-react";
import DocumentVerification from "@/components/DocumentVerification";
import DisputeResolution from "@/components/DisputeResolution";

interface PendingItem {
  id: number;
  type: "kyc" | "character" | "review";
  userName: string;
  characterName?: string;
  status: "pending" | "approved" | "rejected";
  submittedDate: string;
  details?: string;
}

export default function AdminPanel() {
  const { user, isAuthenticated } = useAuth();
  const [pendingItems, setPendingItems] = useState<PendingItem[]>([
    {
      id: 1,
      type: "kyc",
      userName: "John Doe",
      status: "pending",
      submittedDate: "2026-03-15",
      details: "Passport verification",
    },
    {
      id: 2,
      type: "character",
      userName: "Jane Smith",
      characterName: "Emma",
      status: "pending",
      submittedDate: "2026-03-14",
      details: "New character listing",
    },
    {
      id: 3,
      type: "review",
      userName: "Alex Johnson",
      status: "pending",
      submittedDate: "2026-03-13",
      details: "Suspicious review content",
    },
  ]);

  const [selectedTab, setSelectedTab] = useState<"pending" | "approved" | "rejected">("pending");
  const [adminTab, setAdminTab] = useState<"overview" | "documents" | "disputes">("overview");

  // Filter items by status
  const filteredItems = pendingItems.filter((item) => item.status === selectedTab);

  const handleApprove = (id: number) => {
    setPendingItems(
      pendingItems.map((item) =>
        item.id === id ? { ...item, status: "approved" } : item
      )
    );
  };

  const handleReject = (id: number) => {
    setPendingItems(
      pendingItems.map((item) =>
        item.id === id ? { ...item, status: "rejected" } : item
      )
    );
  };

  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold">Access Denied</h1>
          <p className="text-foreground/60">You don't have permission to access this page</p>
          <a href="/">
            <Button className="bg-accent hover:bg-accent/90 text-accent-foreground">
              Go to Home
            </Button>
          </a>
        </div>
      </div>
    );
  }

  const stats = {
    pending: pendingItems.filter((i) => i.status === "pending").length,
    approved: pendingItems.filter((i) => i.status === "approved").length,
    rejected: pendingItems.filter((i) => i.status === "rejected").length,
    totalUsers: 1250,
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 glass-effect border-b border-border/50">
        <div className="container h-16 flex items-center justify-between">
          <a href="/" className="text-xl font-bold gradient-text">ActorVerse Admin</a>
          <div className="flex items-center gap-4">
            <span className="text-foreground/60">{user?.name}</span>
            <a href="/" className="text-foreground/60 hover:text-accent">Logout</a>
          </div>
        </div>
      </nav>

      {/* Tabs */}
      <div className="container section-padding border-b border-border/50">
        <div className="flex gap-2">
          <button
            onClick={() => setAdminTab("overview")}
            className={`px-4 py-3 border-b-2 transition-colors ${
              adminTab === "overview"
                ? "border-accent text-accent"
                : "border-transparent text-foreground/60 hover:text-foreground"
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setAdminTab("documents")}
            className={`px-4 py-3 border-b-2 transition-colors ${
              adminTab === "documents"
                ? "border-accent text-accent"
                : "border-transparent text-foreground/60 hover:text-foreground"
            }`}
          >
            Document Verification
          </button>
          <button
            onClick={() => setAdminTab("disputes")}
            className={`px-4 py-3 border-b-2 transition-colors flex items-center gap-2 ${
              adminTab === "disputes"
                ? "border-accent text-accent"
                : "border-transparent text-foreground/60 hover:text-foreground"
            }`}
          >
            <Scale className="w-4 h-4" />
            Disputes
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="container section-padding">
        {adminTab === "overview" ? (
          <div className="space-y-8">
            {/* Stats */}
            <div className="grid md:grid-cols-4 gap-6">
              <div className="glass-effect p-6 rounded-lg space-y-2">
                <div className="text-sm text-foreground/60 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  Pending Review
                </div>
                <div className="text-3xl font-bold text-secondary">{stats.pending}</div>
              </div>
              <div className="glass-effect p-6 rounded-lg space-y-2">
                <div className="text-sm text-foreground/60 flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  Approved
                </div>
                <div className="text-3xl font-bold text-accent">{stats.approved}</div>
              </div>
              <div className="glass-effect p-6 rounded-lg space-y-2">
                <div className="text-sm text-foreground/60 flex items-center gap-2">
                  <X className="w-4 h-4" />
                  Rejected
                </div>
                <div className="text-3xl font-bold text-destructive">{stats.rejected}</div>
              </div>
              <div className="glass-effect p-6 rounded-lg space-y-2">
                <div className="text-sm text-foreground/60 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Total Users
                </div>
                <div className="text-3xl font-bold text-primary">{stats.totalUsers}</div>
              </div>
            </div>

            {/* Tabs */}
            <div className="space-y-6">
              <div className="flex gap-2 border-b border-border/50">
                {(["pending", "approved", "rejected"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setSelectedTab(tab)}
                    className={`px-4 py-3 border-b-2 transition-colors ${
                      selectedTab === tab
                        ? "border-accent text-accent"
                        : "border-transparent text-foreground/60 hover:text-foreground"
                    }`}
                  >
                    {tab === "pending" && `Pending (${stats.pending})`}
                    {tab === "approved" && `Approved (${stats.approved})`}
                    {tab === "rejected" && `Rejected (${stats.rejected})`}
                  </button>
                ))}
              </div>

              {/* Items List */}
              <div className="space-y-4">
                {filteredItems.length === 0 ? (
                  <div className="text-center py-12 text-foreground/60">
                    No {selectedTab} items to display
                  </div>
                ) : (
                  filteredItems.map((item) => (
                    <div key={item.id} className="glass-effect p-6 rounded-lg space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-3">
                            <div className="flex-shrink-0">
                              {item.type === "kyc" && <FileText className="w-5 h-5 text-secondary" />}
                              {item.type === "character" && <Eye className="w-5 h-5 text-accent" />}
                              {item.type === "review" && <AlertCircle className="w-5 h-5 text-destructive" />}
                            </div>
                            <div>
                              <h3 className="font-semibold">
                                {item.type === "kyc" && "KYC Verification"}
                                {item.type === "character" && "Character Listing"}
                                {item.type === "review" && "Review Moderation"}
                              </h3>
                              <p className="text-sm text-foreground/60">{item.userName}</p>
                            </div>
                          </div>

                          {item.characterName && (
                            <p className="text-sm text-foreground/70">
                              Character: <strong>{item.characterName}</strong>
                            </p>
                          )}

                          {item.details && (
                            <p className="text-sm text-foreground/70">{item.details}</p>
                          )}

                          <p className="text-xs text-foreground/50">
                            Submitted: {new Date(item.submittedDate).toLocaleDateString()}
                          </p>
                        </div>

                        <div className="flex-shrink-0">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            item.status === "pending"
                              ? "bg-secondary/20 text-secondary"
                              : item.status === "approved"
                              ? "bg-accent/20 text-accent"
                              : "bg-destructive/20 text-destructive"
                          }`}>
                            {item.status === "pending" && "Pending"}
                            {item.status === "approved" && "✓ Approved"}
                            {item.status === "rejected" && "✗ Rejected"}
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      {item.status === "pending" && (
                        <div className="flex gap-2 pt-4 border-t border-border/50">
                          <Button
                            onClick={() => handleApprove(item.id)}
                            className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground flex items-center justify-center gap-2"
                          >
                            <Check className="w-4 h-4" />
                            Approve
                          </Button>
                          <Button
                            onClick={() => handleReject(item.id)}
                            variant="outline"
                            className="flex-1 text-destructive hover:text-destructive flex items-center justify-center gap-2"
                          >
                            <X className="w-4 h-4" />
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        ) : adminTab === "documents" ? (
          <DocumentVerification />
        ) : (
          <DisputeResolution />
        )}
      </div>
    </div>
  );
}
