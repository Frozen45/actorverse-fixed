import { Button } from "@/components/ui/button";
import { CheckCircle, Download, Copy } from "lucide-react";
import { useState } from "react";

interface OrderSuccessProps {
  // FIX VULN-005: API key must be passed from server response, not hardcoded
  apiKey?: string;
  orderId?: string;
  amount?: string;
}

export default function OrderSuccess({ apiKey, orderId = '#ORD-PENDING', amount = '$0.00' }: OrderSuccessProps) {
  const [copiedKey, setCopiedKey] = useState(false);

  const handleCopyKey = () => {
    if (!apiKey) return;
    navigator.clipboard.writeText(apiKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 glass-effect border-b border-border/50">
        <div className="container h-16 flex items-center justify-between">
          <a href="/" className="text-xl font-bold gradient-text">ActorVerse</a>
        </div>
      </nav>

      {/* Success Content */}
      <div className="section-padding flex items-center justify-center">
        <div className="max-w-2xl w-full space-y-8">
          {/* Success Icon */}
          <div className="flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-accent/20 rounded-full blur-2xl" />
              <CheckCircle className="w-24 h-24 text-accent relative" />
            </div>
          </div>

          {/* Message */}
          <div className="text-center space-y-4">
            <h1>Payment Successful!</h1>
            <p className="text-xl text-foreground/70">
              Your licenses have been activated and you can start generating content immediately.
            </p>
          </div>

          {/* Order Details */}
          <div className="glass-effect p-8 rounded-lg space-y-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Order Details</h3>
              
              <div className="space-y-3 border-t border-border/50 pt-4">
                <div className="flex justify-between">
                  <span className="text-foreground/70">Order ID</span>
                  <span className="font-mono font-semibold">{orderId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground/70">Date</span>
                  <span className="font-semibold">{new Date().toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground/70">Amount</span>
                  <span className="font-semibold text-accent">{amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground/70">Status</span>
                  <span className="px-3 py-1 bg-accent/20 text-accent rounded-full text-sm font-semibold">
                    ✓ Completed
                  </span>
                </div>
              </div>
            </div>

            {/* Purchased Licenses */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Your Licenses</h3>
              
              <div className="space-y-3 border-t border-border/50 pt-4">
                <div className="p-4 bg-card/50 rounded-lg space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold">Alex - Commercial License</h4>
                      <p className="text-sm text-foreground/60">by John Doe</p>
                    </div>
                    <span className="text-accent font-semibold">$299.99</span>
                  </div>
                  <p className="text-xs text-foreground/60">
                    1000 generations • Expires 2027-01-15
                  </p>
                </div>

                <div className="p-4 bg-card/50 rounded-lg space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold">Emma - Commercial License</h4>
                      <p className="text-sm text-foreground/60">by Jane Smith</p>
                    </div>
                    <span className="text-accent font-semibold">$299.99</span>
                  </div>
                  <p className="text-xs text-foreground/60">
                    1000 generations • Expires 2027-01-15
                  </p>
                </div>
              </div>
            </div>

            {/* API Key - FIX VULN-005: Only show if apiKey is provided from server */}
            {apiKey && (
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Your API Key</h3>
                
                <div className="space-y-2 border-t border-border/50 pt-4">
                  <p className="text-sm text-foreground/60">
                    Use this key to authenticate API requests. Keep it secure and never share it publicly!
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 px-4 py-3 bg-card/50 rounded-lg text-sm font-mono text-foreground/70 break-all">
                      {apiKey}
                    </code>
                    <button
                      onClick={handleCopyKey}
                      className="p-3 hover:bg-card/50 rounded-lg transition-colors"
                    >
                      <Copy className={`w-5 h-5 ${copiedKey ? "text-accent" : "text-foreground/60"}`} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Next Steps */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Next Steps</h3>
              
              <div className="space-y-3 border-t border-border/50 pt-4">
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center font-semibold text-sm">
                    1
                  </div>
                  <div>
                    <h4 className="font-semibold">Review API Documentation</h4>
                    <p className="text-sm text-foreground/60">Learn how to integrate with our API</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center font-semibold text-sm">
                    2
                  </div>
                  <div>
                    <h4 className="font-semibold">Test Your First Generation</h4>
                    <p className="text-sm text-foreground/60">Use the sandbox environment to test</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center font-semibold text-sm">
                    3
                  </div>
                  <div>
                    <h4 className="font-semibold">Go Live</h4>
                    <p className="text-sm text-foreground/60">Start generating content for your projects</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <a href="/dashboard" className="flex-1">
              <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground py-3 font-semibold flex items-center justify-center gap-2">
                Go to Dashboard
              </Button>
            </a>
            <a href="/docs/api" className="flex-1">
              <Button variant="outline" className="w-full py-3 font-semibold flex items-center justify-center gap-2">
                <Download className="w-5 h-5" />
                API Documentation
              </Button>
            </a>
          </div>

          {/* Support */}
          <div className="glass-effect p-6 rounded-lg text-center space-y-2">
            <p className="text-foreground/70">Need help getting started?</p>
            <a href="/support" className="text-accent hover:text-accent/80 font-semibold">
              Contact our support team →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
