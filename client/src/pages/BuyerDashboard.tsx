import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Copy, Download, RefreshCw, Key, Calendar, Zap } from "lucide-react";
import { useState } from "react";

interface License {
  id: number;
  characterName: string;
  actorName: string;
  tier: string;
  apiKey: string;
  purchaseDate: string;
  expiryDate: string;
  generationsUsed: number;
  generationsLimit: number;
  status: "active" | "expired";
}

export default function BuyerDashboard() {
  const { user, isAuthenticated } = useAuth();
  // FIX VULN-005: Removed hardcoded API keys — licenses must be loaded from the server
  // TODO: Replace with actual API call: const { data: licenses } = trpc.licensing.getUserLicenses.useQuery()
  const [licenses, setLicenses] = useState<License[]>([]);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold">Sign in Required</h1>
          <p className="text-foreground/60">Please sign in to access your dashboard</p>
          <a href="/">
            <Button className="bg-accent hover:bg-accent/90 text-accent-foreground">
              Go to Home
            </Button>
          </a>
        </div>
      </div>
    );
  }

  const activeCount = licenses.filter((l) => l.status === "active").length;
  const totalGenerations = licenses.reduce((sum, l) => sum + l.generationsUsed, 0);
  const totalLimit = licenses.reduce((sum, l) => sum + l.generationsLimit, 0);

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

      {/* Sidebar Navigation */}
      <div className="container section-padding">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="glass-effect p-6 rounded-lg sticky top-24 space-y-4">
              <h3 className="font-semibold">Dashboard</h3>
              <div className="space-y-2">
                <button className="w-full text-left px-4 py-3 rounded-lg bg-accent/20 text-accent font-medium">
                  My Licenses
                </button>
                <button className="w-full text-left px-4 py-3 rounded-lg hover:bg-card/50 text-foreground/80 transition-colors">
                  API Documentation
                </button>
                <button className="w-full text-left px-4 py-3 rounded-lg hover:bg-card/50 text-foreground/80 transition-colors">
                  Billing History
                </button>
                <button className="w-full text-left px-4 py-3 rounded-lg hover:bg-card/50 text-foreground/80 transition-colors">
                  Settings
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">
            {/* Stats */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="glass-effect p-6 rounded-lg space-y-2">
                <div className="text-sm text-foreground/60">Active Licenses</div>
                <div className="text-3xl font-bold text-accent">{activeCount}</div>
              </div>
              <div className="glass-effect p-6 rounded-lg space-y-2">
                <div className="text-sm text-foreground/60">Generations Used</div>
                <div className="text-3xl font-bold text-secondary">
                  {totalGenerations}/{totalLimit}
                </div>
              </div>
              <div className="glass-effect p-6 rounded-lg space-y-2">
                <div className="text-sm text-foreground/60">Usage Rate</div>
                <div className="text-3xl font-bold text-accent">
                  {((totalGenerations / totalLimit) * 100).toFixed(0)}%
                </div>
              </div>
            </div>

            {/* Licenses */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2>Your Licenses</h2>
                <a href="/catalog">
                  <Button variant="outline" size="sm">
                    Browse More
                  </Button>
                </a>
              </div>

              <div className="space-y-4">
                {licenses.map((license) => (
                  <div key={license.id} className="glass-effect p-6 rounded-lg space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <h3 className="text-lg font-semibold">{license.characterName}</h3>
                        <p className="text-foreground/60">by {license.actorName}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          license.status === "active"
                            ? "bg-accent/20 text-accent"
                            : "bg-destructive/20 text-destructive"
                        }`}>
                          {license.status === "active" ? "✓ Active" : "Expired"}
                        </span>
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-secondary/20 text-secondary">
                          {license.tier}
                        </span>
                      </div>
                    </div>

                    {/* API Key */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium flex items-center gap-2">
                        <Key className="w-4 h-4" />
                        API Key
                      </label>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 px-4 py-2 bg-card/50 rounded-lg text-sm font-mono text-foreground/70 break-all">
                          {license.apiKey}
                        </code>
                        <button
                          onClick={() => handleCopyKey(license.apiKey)}
                          className="p-2 hover:bg-card/50 rounded-lg transition-colors"
                        >
                          <Copy className={`w-5 h-5 ${copiedKey === license.apiKey ? "text-accent" : "text-foreground/60"}`} />
                        </button>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid md:grid-cols-3 gap-4">
                      {/* Generations */}
                      <div className="space-y-2">
                        <div className="text-xs text-foreground/60 flex items-center gap-1">
                          <Zap className="w-4 h-4" />
                          Generations
                        </div>
                        <div className="space-y-1">
                          <div className="text-sm font-semibold">
                            {license.generationsUsed}/{license.generationsLimit}
                          </div>
                          <div className="w-full bg-card/50 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-accent h-full transition-all"
                              style={{
                                width: `${(license.generationsUsed / license.generationsLimit) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Expiry */}
                      <div className="space-y-2">
                        <div className="text-xs text-foreground/60 flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          Expires
                        </div>
                        <div className="text-sm font-semibold">
                          {new Date(license.expiryDate).toLocaleDateString()}
                        </div>
                      </div>

                      {/* Purchased */}
                      <div className="space-y-2">
                        <div className="text-xs text-foreground/60">Purchased</div>
                        <div className="text-sm font-semibold">
                          {new Date(license.purchaseDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2 border-t border-border/50">
                      {license.status === "active" && (
                        <>
                          <Button size="sm" variant="outline" className="flex-1 flex items-center justify-center gap-2">
                            <RefreshCw className="w-4 h-4" />
                            Renew License
                          </Button>
                          <Button size="sm" variant="outline" className="flex-1 flex items-center justify-center gap-2">
                            <Download className="w-4 h-4" />
                            Documentation
                          </Button>
                        </>
                      )}
                      {license.status === "expired" && (
                        <Button size="sm" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                          Renew Now
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div className="glass-effect p-6 rounded-lg space-y-4">
              <h3 className="font-semibold">Need Help?</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <a href="/docs/api" className="p-4 border border-border/50 rounded-lg hover:border-accent/50 transition-colors">
                  <div className="font-medium mb-1">API Documentation</div>
                  <div className="text-sm text-foreground/60">Learn how to use the API</div>
                </a>
                <a href="/support" className="p-4 border border-border/50 rounded-lg hover:border-accent/50 transition-colors">
                  <div className="font-medium mb-1">Contact Support</div>
                  <div className="text-sm text-foreground/60">Get help from our team</div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
