import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Loader2, AlertCircle, CheckCircle, Clock, XCircle } from "lucide-react";

export default function DisputeResolution() {
  const [selectedStatus, setSelectedStatus] = useState<"open" | "in_review" | "resolved" | "closed">("open");
  const [selectedDispute, setSelectedDispute] = useState<number | null>(null);
  const [resolution, setResolution] = useState("");
  const [isResolving, setIsResolving] = useState(false);

  const { data: disputes, isLoading, refetch } = trpc.admin.getDisputesByStatus.useQuery(
    { status: selectedStatus },
    { enabled: true }
  );

  const { data: disputeDetails } = trpc.admin.getDisputeDetails.useQuery(
    { disputeId: selectedDispute || 0 },
    { enabled: !!selectedDispute }
  );

  const resolveDisputeMutation = trpc.admin.resolveDispute.useMutation();

  const handleResolveDispute = async () => {
    if (!selectedDispute || !resolution) return;

    setIsResolving(true);
    try {
      await resolveDisputeMutation.mutateAsync({
        disputeId: selectedDispute,
        resolution: resolution,
      });
      setResolution("");
      setSelectedDispute(null);
      refetch();
    } catch (error) {
      // FIX VULN-024: Don't log sensitive data to console in production
      if (process.env.NODE_ENV === 'development') {
        console.error("Error resolving dispute:", error);
      }
    } finally {
      setIsResolving(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "open":
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case "in_review":
        return <Clock className="w-5 h-5 text-blue-500" />;
      case "resolved":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "closed":
        return <XCircle className="w-5 h-5 text-gray-500" />;
      default:
        return null;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "open":
        return "Open";
      case "in_review":
        return "In Review";
      case "resolved":
        return "Resolved";
      case "closed":
        return "Closed";
      default:
        return status;
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Dispute Resolution</h2>
        <p className="text-foreground/60">Review and resolve customer disputes</p>
      </div>

      {/* Status Filter */}
      <div className="flex gap-2 flex-wrap">
        {(["open", "in_review", "resolved", "closed"] as const).map((status) => (
          <Button
            key={status}
            onClick={() => {
              setSelectedStatus(status);
              setSelectedDispute(null);
            }}
            variant={selectedStatus === status ? "default" : "outline"}
            className="capitalize"
          >
            {getStatusLabel(status)}
          </Button>
        ))}
      </div>

      {/* Disputes List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Disputes List */}
        <div className="space-y-3">
          <h3 className="font-semibold">Disputes ({disputes?.length || 0})</h3>
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-accent" />
              </div>
            ) : disputes && disputes.length > 0 ? (
              disputes.map((dispute: any) => (
                <div
                  key={dispute.id}
                  onClick={() => setSelectedDispute(dispute.id)}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedDispute === dispute.id
                      ? "border-accent bg-accent/10"
                      : "border-border/50 hover:border-accent/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {getStatusIcon(dispute.status)}
                        <span className="text-sm font-semibold capitalize">{dispute.type.replace("_", " ")}</span>
                      </div>
                      <p className="text-sm text-foreground/70 line-clamp-2">{dispute.description}</p>
                      <p className="text-xs text-foreground/50 mt-1">
                        Buyer ID: {dispute.buyerId} | Seller ID: {dispute.sellerId}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-foreground/60">No disputes found</div>
            )}
          </div>
        </div>

        {/* Dispute Details & Resolution */}
        {selectedDispute && disputeDetails ? (
          <div className="space-y-4 glass-effect p-6 rounded-lg">
            <h3 className="font-semibold">Dispute Details</h3>

            {/* Dispute Info */}
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-foreground/60">Type</p>
                <p className="font-semibold capitalize">{disputeDetails.type.replace("_", " ")}</p>
              </div>
              <div>
                <p className="text-foreground/60">Status</p>
                <div className="flex items-center gap-2">
                  {getStatusIcon(disputeDetails.status)}
                  <p className="font-semibold capitalize">{getStatusLabel(disputeDetails.status)}</p>
                </div>
              </div>
              <div>
                <p className="text-foreground/60">Description</p>
                <p className="text-foreground/70">{disputeDetails.description}</p>
              </div>

              {/* Buyer & Seller Info */}
              {disputeDetails.buyer && (
                <div className="pt-2 border-t border-border/50">
                  <p className="text-foreground/60 mb-1">Buyer</p>
                  <p className="font-semibold">{disputeDetails.buyer.name || `User #${disputeDetails.buyer.id}`}</p>
                  <p className="text-xs text-foreground/50">{disputeDetails.buyer.email}</p>
                </div>
              )}

              {disputeDetails.seller && (
                <div>
                  <p className="text-foreground/60 mb-1">Seller</p>
                  <p className="font-semibold">{disputeDetails.seller.name || `User #${disputeDetails.seller.id}`}</p>
                  <p className="text-xs text-foreground/50">{disputeDetails.seller.email}</p>
                </div>
              )}

              {/* Agreement Info */}
              {disputeDetails.agreement && (
                <div className="pt-2 border-t border-border/50">
                  <p className="text-foreground/60 mb-1">Agreement</p>
                  <p className="text-xs text-foreground/50">ID: {disputeDetails.agreement.id}</p>
                  <p className="text-xs text-foreground/50">Price: ${Number(disputeDetails.agreement.price).toFixed(2)}</p>
                  <p className="text-xs text-foreground/50">Status: {disputeDetails.agreement.status}</p>
                </div>
              )}
            </div>

            {/* Resolution Section */}
            {disputeDetails.status !== "resolved" && disputeDetails.status !== "closed" && (
              <div className="space-y-3 pt-4 border-t border-border/50">
                <h4 className="font-semibold">Resolve Dispute</h4>
                <textarea
                  placeholder="Enter resolution details (e.g., refund issued, license revoked, etc.)"
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border/50 bg-background text-foreground placeholder:text-foreground/40 min-h-[100px] resize-none"
                />
                <Button
                  onClick={handleResolveDispute}
                  disabled={!resolution || isResolving}
                  className="w-full bg-accent hover:bg-accent/90"
                >
                  {isResolving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Resolving...
                    </>
                  ) : (
                    "Resolve Dispute"
                  )}
                </Button>
              </div>
            )}

            {/* Resolution Info */}
            {disputeDetails.resolution && (
              <div className="pt-4 border-t border-border/50">
                <p className="text-foreground/60 text-sm mb-1">Resolution</p>
                <p className="text-foreground/70 text-sm">{disputeDetails.resolution}</p>
                {disputeDetails.resolvedAt && (
                  <p className="text-xs text-foreground/50 mt-1">
                    Resolved: {new Date(disputeDetails.resolvedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            )}
          </div>
        ) : selectedDispute && !isLoading ? (
          <div className="glass-effect p-6 rounded-lg flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-accent" />
          </div>
        ) : (
          <div className="glass-effect p-6 rounded-lg flex items-center justify-center text-foreground/60">
            Select a dispute to view details
          </div>
        )}
      </div>
    </div>
  );
}
