import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download, Check, X, Eye, FileText, Search } from "lucide-react";
import { toast } from "sonner";

interface VerificationDocument {
  id: number;
  sellerId: number;
  sellerName: string;
  sellerEmail: string;
  documentType: string;
  fileName: string;
  fileUrl: string;
  uploadedAt: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  verificationNotes?: string;
}

interface DocumentVerificationProps {
  documents?: VerificationDocument[];
}

export default function DocumentVerification({ documents: initialDocs }: DocumentVerificationProps) {
  const [documents, setDocuments] = useState<VerificationDocument[]>(initialDocs || [
    {
      id: 1,
      sellerId: 101,
      sellerName: "John Doe",
      sellerEmail: "john@example.com",
      documentType: "passport",
      fileName: "passport_scan.pdf",
      fileUrl: "https://example.com/docs/passport.pdf",
      uploadedAt: "2026-03-15T10:30:00Z",
      status: "pending",
    },
    {
      id: 2,
      sellerId: 102,
      sellerName: "Jane Smith",
      sellerEmail: "jane@example.com",
      documentType: "contract",
      fileName: "rights_agreement.pdf",
      fileUrl: "https://example.com/docs/contract.pdf",
      uploadedAt: "2026-03-14T14:20:00Z",
      status: "pending",
    },
    {
      id: 3,
      sellerId: 103,
      sellerName: "Alex Johnson",
      sellerEmail: "alex@example.com",
      documentType: "photo",
      fileName: "profile_photo.jpg",
      fileUrl: "https://example.com/docs/photo.jpg",
      uploadedAt: "2026-03-13T09:15:00Z",
      status: "approved",
    },
  ]);

  const [selectedStatus, setSelectedStatus] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDoc, setSelectedDoc] = useState<VerificationDocument | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const filteredDocs = documents.filter((doc) => {
    const matchesStatus = selectedStatus === "all" || doc.status === selectedStatus;
    const matchesSearch = 
      doc.sellerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.sellerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.fileName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleApprove = (id: number) => {
    setDocuments(
      documents.map((doc) =>
        doc.id === id ? { ...doc, status: "approved", rejectionReason: undefined } : doc
      )
    );
    toast.success("Document approved successfully!");
    setSelectedDoc(null);
  };

  const handleReject = (id: number) => {
    if (!rejectionReason.trim()) {
      toast.error("Please provide a rejection reason");
      return;
    }
    setDocuments(
      documents.map((doc) =>
        doc.id === id ? { ...doc, status: "rejected", rejectionReason } : doc
      )
    );
    toast.success("Document rejected. Seller will be notified.");
    setSelectedDoc(null);
    setRejectionReason("");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500/20 text-yellow-500";
      case "approved":
        return "bg-green-500/20 text-green-500";
      case "rejected":
        return "bg-red-500/20 text-red-500";
      default:
        return "bg-gray-500/20 text-gray-500";
    }
  };

  const stats = {
    pending: documents.filter((d) => d.status === "pending").length,
    approved: documents.filter((d) => d.status === "approved").length,
    rejected: documents.filter((d) => d.status === "rejected").length,
    total: documents.length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h2 className="text-3xl font-bold">Document Verification / Верификация документов</h2>
        <p className="text-foreground/60">Review and manage seller verification documents</p>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card className="p-4 bg-card/50 border-border/50">
          <div className="text-sm text-foreground/60 mb-1">Total Documents</div>
          <div className="text-2xl font-bold">{stats.total}</div>
        </Card>
        <Card className="p-4 bg-card/50 border-border/50">
          <div className="text-sm text-foreground/60 mb-1 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
            Pending
          </div>
          <div className="text-2xl font-bold text-yellow-500">{stats.pending}</div>
        </Card>
        <Card className="p-4 bg-card/50 border-border/50">
          <div className="text-sm text-foreground/60 mb-1 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            Approved
          </div>
          <div className="text-2xl font-bold text-green-500">{stats.approved}</div>
        </Card>
        <Card className="p-4 bg-card/50 border-border/50">
          <div className="text-sm text-foreground/60 mb-1 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-500"></div>
            Rejected
          </div>
          <div className="text-2xl font-bold text-red-500">{stats.rejected}</div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-6 bg-card/50 border-border/50 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-foreground/40" />
            <input
              type="text"
              placeholder="Search by seller name, email, or file..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Status Filter */}
          <div className="flex gap-2">
            {(["all", "pending", "approved", "rejected"] as const).map((status) => (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={`px-4 py-2 rounded-lg transition-colors capitalize ${
                  selectedStatus === status
                    ? "bg-accent text-accent-foreground"
                    : "bg-background border border-border/50 text-foreground/60 hover:text-foreground"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Documents List */}
      <div className="space-y-4">
        {filteredDocs.length === 0 ? (
          <Card className="p-12 bg-card/50 border-border/50 text-center">
            <p className="text-foreground/60">No documents found</p>
          </Card>
        ) : (
          filteredDocs.map((doc) => (
            <Card key={doc.id} className="p-6 bg-card/50 border-border/50 hover:border-border transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-3">
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-accent" />
                      <div>
                        <h3 className="font-semibold text-lg">{doc.fileName}</h3>
                        <p className="text-sm text-foreground/60">{doc.documentType}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(doc.status)}`}>
                      {doc.status === "pending" && "Pending"}
                      {doc.status === "approved" && "✓ Approved"}
                      {doc.status === "rejected" && "✗ Rejected"}
                    </span>
                  </div>

                  {/* Seller Info */}
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-foreground/60">Seller Name</p>
                      <p className="font-medium">{doc.sellerName}</p>
                    </div>
                    <div>
                      <p className="text-foreground/60">Email</p>
                      <p className="font-medium text-accent">{doc.sellerEmail}</p>
                    </div>
                    <div>
                      <p className="text-foreground/60">Uploaded</p>
                      <p className="font-medium">{new Date(doc.uploadedAt).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-foreground/60">Document Type</p>
                      <p className="font-medium capitalize">{doc.documentType}</p>
                    </div>
                  </div>

                  {/* Rejection Reason */}
                  {doc.rejectionReason && (
                    <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                      <p className="text-sm text-red-500">
                        <strong>Rejection Reason:</strong> {doc.rejectionReason}
                      </p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex-shrink-0 flex flex-col gap-2">
                  <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </Button>
                  </a>
                  {doc.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => handleApprove(doc.id)}
                        className="w-full bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-2"
                      >
                        <Check className="w-4 h-4" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedDoc(doc)}
                        className="w-full text-red-500 hover:text-red-600 flex items-center justify-center gap-2"
                      >
                        <X className="w-4 h-4" />
                        Reject
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Rejection Modal */}
      {selectedDoc && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md bg-background border-border/50 p-6 space-y-4">
            <h3 className="text-xl font-bold">Reject Document</h3>
            <p className="text-sm text-foreground/60">
              Document: <strong>{selectedDoc.fileName}</strong>
            </p>
            <p className="text-sm text-foreground/60">
              Seller: <strong>{selectedDoc.sellerName}</strong>
            </p>

            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              rows={4}
            />

            <div className="flex gap-2">
              <Button
                onClick={() => handleReject(selectedDoc.id)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              >
                Reject
              </Button>
              <Button
                onClick={() => {
                  setSelectedDoc(null);
                  setRejectionReason("");
                }}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
