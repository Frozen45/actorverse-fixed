import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Upload, CheckCircle, Clock, AlertCircle } from "lucide-react";

interface KYCStatus {
  status: "pending" | "approved" | "rejected";
  documentType?: string;
  submittedDate?: string;
  rejectionReason?: string;
}

export default function KYCVerification() {
  const { user, isAuthenticated } = useAuth();
  const [kycStatus, setKycStatus] = useState<KYCStatus>({
    status: "pending",
  });
  const [documentType, setDocumentType] = useState<string>("passport");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold">Sign in Required</h1>
          <p className="text-foreground/60">Please sign in to complete KYC verification</p>
          <a href="/">
            <Button className="bg-accent hover:bg-accent/90 text-accent-foreground">
              Go to Home
            </Button>
          </a>
        </div>
      </div>
    );
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
    }
  };

  const handleSubmit = async () => {
    if (!uploadedFile) {
      alert("Please select a file to upload");
      return;
    }

    setIsSubmitting(true);
    // Simulate upload
    setTimeout(() => {
      setIsSubmitting(false);
      setKycStatus({
        status: "pending",
        documentType,
        submittedDate: new Date().toLocaleDateString(),
      });
      setUploadedFile(null);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 glass-effect border-b border-border/50">
        <div className="container h-16 flex items-center justify-between">
          <a href="/" className="text-xl font-bold gradient-text">ActorVerse</a>
          <div className="flex items-center gap-4">
            <span className="text-foreground/60">{user?.name}</span>
            <a href="/" className="text-foreground/60 hover:text-accent">Logout</a>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="container section-padding">
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Header */}
          <div className="space-y-2">
            <h1>Identity Verification (KYC)</h1>
            <p className="text-foreground/70">
              Complete identity verification to start selling on ActorVerse
            </p>
          </div>

          {/* Status Card */}
          {(kycStatus.status === "approved" || kycStatus.status === "rejected" || (kycStatus.status === "pending" && kycStatus.submittedDate)) && (
            <div className={`glass-effect p-6 rounded-lg border-l-4 space-y-3 ${
              kycStatus.status === "approved"
                ? "border-accent"
                : kycStatus.status === "rejected"
                ? "border-destructive"
                : "border-secondary"
            }`}>
              <div className="flex items-start gap-3">
                {kycStatus.status === "approved" && (
                  <>
                    <CheckCircle className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                    <div className="space-y-1">
                      <h3 className="font-semibold text-accent">Verification Approved</h3>
                      <p className="text-foreground/70">
                        Your identity has been verified. You can now start selling on ActorVerse.
                      </p>
                    </div>
                  </>
                )}
                {kycStatus.status === "pending" && (
                  <>
                    <Clock className="w-6 h-6 text-secondary flex-shrink-0 mt-1" />
                    <div className="space-y-1">
                      <h3 className="font-semibold text-secondary">Verification Pending</h3>
                      <p className="text-foreground/70">
                        Your document has been submitted. We'll review it within 24-48 hours.
                      </p>
                      {kycStatus.submittedDate && (
                        <p className="text-xs text-foreground/60">
                          Submitted on {kycStatus.submittedDate}
                        </p>
                      )}
                    </div>
                  </>
                )}
                {kycStatus.status === "rejected" && (
                  <>
                    <AlertCircle className="w-6 h-6 text-destructive flex-shrink-0 mt-1" />
                    <div className="space-y-1">
                      <h3 className="font-semibold text-destructive">Verification Rejected</h3>
                      {kycStatus.rejectionReason && (
                        <p className="text-foreground/70">
                          Reason: {kycStatus.rejectionReason}
                        </p>
                      )}
                      <p className="text-foreground/70">
                        Please resubmit with a clear, valid document.
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Verification Form */}
          {!kycStatus.submittedDate && (
            <div className="glass-effect p-8 rounded-lg space-y-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Submit Your Document</h3>

                {/* Document Type */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Document Type</label>
                  <select
                    value={documentType}
                    onChange={(e) => setDocumentType(e.target.value)}
                    className="w-full px-4 py-2 bg-card/50 border border-border/50 rounded-lg text-foreground"
                  >
                    <option value="passport">Passport</option>
                    <option value="license">Driver's License</option>
                    <option value="idCard">National ID Card</option>
                  </select>
                  <p className="text-xs text-foreground/60">
                    Choose the type of government-issued ID you'll submit
                  </p>
                </div>

                {/* File Upload */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Upload Document</label>
                  <div className="border-2 border-dashed border-border/50 rounded-lg p-8 text-center space-y-3 hover:border-accent/50 transition-colors cursor-pointer">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleFileChange}
                      className="hidden"
                      id="file-input"
                    />
                    <label htmlFor="file-input" className="cursor-pointer block space-y-3">
                      <Upload className="w-8 h-8 text-foreground/40 mx-auto" />
                      <div>
                        <p className="font-medium">
                          {uploadedFile ? uploadedFile.name : "Drag and drop your document here"}
                        </p>
                        <p className="text-sm text-foreground/60">
                          or click to browse (JPEG, PNG, PDF - max 10MB)
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Requirements */}
                <div className="bg-card/50 p-4 rounded-lg space-y-2">
                  <h4 className="font-medium text-sm">Document Requirements</h4>
                  <ul className="text-xs text-foreground/60 space-y-1">
                    <li>✓ Clear, legible photo or scan</li>
                    <li>✓ Full document visible (front and back if applicable)</li>
                    <li>✓ Valid government-issued ID</li>
                    <li>✓ Not expired (or recently expired is acceptable)</li>
                    <li>✓ Your face clearly visible</li>
                  </ul>
                </div>

                {/* Privacy Notice */}
                <div className="bg-secondary/10 p-4 rounded-lg space-y-2">
                  <h4 className="font-medium text-sm text-secondary">Privacy & Security</h4>
                  <p className="text-xs text-foreground/60">
                    Your documents are encrypted and stored securely. We comply with GDPR and other privacy regulations.
                    Your information is only used for verification purposes.
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-4 pt-4 border-t border-border/50">
                <a href="/seller-dashboard" className="flex-1">
                  <Button variant="outline" className="w-full">
                    Skip for Now
                  </Button>
                </a>
                <Button
                  onClick={handleSubmit}
                  disabled={!uploadedFile || isSubmitting}
                  className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground"
                >
                  {isSubmitting ? "Uploading..." : "Submit for Verification"}
                </Button>
              </div>
            </div>
          )}

          {/* Success State */}
          {kycStatus.status === "approved" && (
            <div className="glass-effect p-8 rounded-lg text-center space-y-6">
              <div className="space-y-2">
                <h3 className="text-2xl font-semibold">Ready to Sell!</h3>
                <p className="text-foreground/70">
                  You're now verified and can start listing your digital twins
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <a href="/seller-dashboard" className="flex-1">
                  <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground py-3">
                    Go to Seller Dashboard
                  </Button>
                </a>
                <a href="/catalog" className="flex-1">
                  <Button variant="outline" className="w-full py-3">
                    Browse Marketplace
                  </Button>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
