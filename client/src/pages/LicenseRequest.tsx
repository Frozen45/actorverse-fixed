import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft, AlertCircle, CheckCircle } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";

export default function LicenseRequest() {
  const { licenseTermId } = useParams<{ licenseTermId: string }>();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [step, setStep] = useState<"payment_method" | "verify" | "confirm">("payment_method");
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>("");
  const [proofUrl, setProofUrl] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const query = new URLSearchParams(window.location.search);
  const actorId = query.get("actor");

  const { data: licenseTerm, isLoading: isLoadingLicense } = trpc.catalog.getLicenseTerm.useQuery(
    { licenseTermId: licenseTermId ? parseInt(licenseTermId) : 0 },
    { enabled: !!licenseTermId }
  );

  const { data: actor } = trpc.catalog.getActorDetails.useQuery(
    { actorId: actorId ? parseInt(actorId) : 0 },
    { enabled: !!actorId }
  );

  const { data: paymentMethods } = trpc.licensing.getSellerPaymentMethods.useQuery(
    { sellerId: actor?.userId || 0 },
    { enabled: !!actor?.userId }
  );

  const createAgreement = trpc.licensing.createLicenseAgreement.useMutation();
  const createVerification = trpc.licensing.createPaymentVerification.useMutation();

  const handleRequestLicense = async () => {
    if (!user || !licenseTerm || !actor) return;

    setIsLoading(true);
    try {
      // FIX VULN-002 & VULN-003: Remove buyerId and price from client request
      // Server will use ctx.user.id as buyerId and fetch price from DB
      const agreement = await createAgreement.mutateAsync({
        sellerId: actor.userId,
        characterId: licenseTerm.characterId,
        licenseTermId: licenseTerm.id,
        // price is NOT sent — server fetches it from DB
      });

      // Create payment verification
      // FIX VULN-003: Remove buyerId from client request — server uses ctx.user.id
      await createVerification.mutateAsync({
        agreementId: agreement.id,
        sellerId: actor.userId,
        amount: Number(licenseTerm.price),
        paymentMethod: selectedPaymentMethod,
        proofUrl: proofUrl,
      });

      setStep("confirm");
    } catch (error) {
      // FIX VULN-024: Don't log sensitive data to console in production
      if (process.env.NODE_ENV === 'development') {
        console.error("Error creating license request:", error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingLicense) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!licenseTerm || !actor) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold">License Not Found</h1>
          <p className="text-foreground/60">The license you're looking for doesn't exist.</p>
          <Button onClick={() => navigate("/catalog")}>Back to Catalog</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 glass-effect border-b border-border/50">
        <div className="container h-16 flex items-center justify-between">
          <a href="/" className="text-xl font-bold gradient-text">ActorVerse</a>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/actor/${actorId}`)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </div>
      </nav>

      {/* Main Content */}
      <section className="section-padding">
        <div className="container max-w-2xl">
          <div className="space-y-8">
            {/* Header */}
            <div className="space-y-2">
              <h1 className="text-3xl font-bold">Request License</h1>
              <p className="text-foreground/60">Complete your license request for {actor.name}</p>
            </div>

            {/* Steps */}
            <div className="glass-effect p-6 rounded-lg space-y-6">
              {/* License Summary */}
              <div className="border-b border-border/50 pb-6 space-y-4">
                <h3 className="font-semibold">License Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-foreground/60">Tier</p>
                    <p className="font-semibold">{licenseTerm.tier}</p>
                  </div>
                  <div>
                    <p className="text-foreground/60">Price</p>
                    <p className="font-semibold text-accent">${Number(licenseTerm.price).toFixed(2)}</p>
                  </div>
                  {licenseTerm.durationDays && (
                    <div>
                      <p className="text-foreground/60">Duration</p>
                      <p className="font-semibold">{licenseTerm.durationDays} days</p>
                    </div>
                  )}
                </div>
                {licenseTerm.description && (
                  <div className="pt-2">
                    <p className="text-sm text-foreground/70">{licenseTerm.description}</p>
                  </div>
                )}
              </div>

              {/* Payment Method Selection */}
              {step === "payment_method" && (
                <div className="space-y-4">
                  <h3 className="font-semibold">Select Payment Method</h3>
                  {paymentMethods && paymentMethods.length > 0 ? (
                    <div className="space-y-2">
                      {paymentMethods.map((method) => (
                        <label
                          key={method.id}
                          className="flex items-center gap-3 p-3 border border-border/50 rounded-lg cursor-pointer hover:bg-accent/5 transition-colors"
                        >
                          <input
                            type="radio"
                            name="payment_method"
                            value={method.type}
                            checked={selectedPaymentMethod === method.type}
                            onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                            className="w-4 h-4"
                          />
                          <div className="flex-1">
                            <p className="font-semibold capitalize">{method.type}</p>
                            <p className="text-sm text-foreground/60">{method.details}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/30 flex items-center gap-2 text-destructive">
                      <AlertCircle className="w-5 h-5" />
                      <span>Seller has no payment methods configured</span>
                    </div>
                  )}
                  <Button
                    onClick={() => setStep("verify")}
                    disabled={!selectedPaymentMethod}
                    className="w-full"
                  >
                    Continue
                  </Button>
                </div>
              )}

              {/* Payment Verification */}
              {step === "verify" && (
                <div className="space-y-4">
                  <h3 className="font-semibold">Payment Verification</h3>
                  <p className="text-sm text-foreground/70">
                    Send payment to the seller using the selected method. Upload proof of payment below.
                  </p>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">Proof of Payment URL</label>
                    <input
                      type="url"
                      placeholder="https://example.com/payment-proof.png"
                      value={proofUrl}
                      onChange={(e) => setProofUrl(e.target.value)}
                      className="w-full px-4 py-2 rounded-lg border border-border/50 bg-background text-foreground placeholder:text-foreground/40"
                    />
                    <p className="text-xs text-foreground/50">
                      Upload a screenshot or receipt of your payment
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setStep("payment_method")}
                      className="flex-1"
                    >
                      Back
                    </Button>
                    <Button
                      onClick={() => setStep("confirm")}
                      disabled={!proofUrl}
                      className="flex-1"
                    >
                      Review
                    </Button>
                  </div>
                </div>
              )}

              {/* Confirmation */}
              {step === "confirm" && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-accent">
                    <CheckCircle className="w-6 h-6" />
                    <h3 className="font-semibold">Ready to Submit</h3>
                  </div>
                  <div className="bg-accent/10 p-4 rounded-lg space-y-2 text-sm">
                    <p>
                      <strong>Payment Method:</strong> {selectedPaymentMethod}
                    </p>
                    <p>
                      <strong>Amount:</strong> ${Number(licenseTerm.price).toFixed(2)}
                    </p>
                    <p className="text-foreground/70">
                      Your license request will be submitted for verification. The seller will review your payment proof.
                    </p>
                  </div>
                  <Button
                    onClick={handleRequestLicense}
                    disabled={isLoading}
                    className="w-full"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Submitting...
                      </>
                    ) : (
                      "Submit License Request"
                    )}
                  </Button>
                </div>
              )}
            </div>

            {/* Info */}
            <div className="glass-effect p-4 rounded-lg text-sm text-foreground/70 space-y-2">
              <p>
                <strong>How it works:</strong>
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>Select a payment method from the seller</li>
                <li>Send payment directly to the seller</li>
                <li>Upload proof of payment for verification</li>
                <li>Seller confirms receipt and activates your license</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
