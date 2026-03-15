import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, TrendingUp, Package, MessageSquare, DollarSign } from "lucide-react";
import { useState } from "react";

interface SaleMetrics {
  totalSales: number;
  totalRevenue: number;
  activeListings: number;
  pendingOrders: number;
}

export default function SellerDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [isLoading] = useState(false);
  const [metrics] = useState<SaleMetrics>({
    totalSales: 0,
    totalRevenue: 0,
    activeListings: 0,
    pendingOrders: 0,
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">Access Denied</h1>
          <p className="text-foreground/60">Please log in to access your seller dashboard.</p>
          <a href="/become-seller">
            <Button>Become a Seller</Button>
          </a>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 glass-effect border-b border-border/50">
        <div className="container h-16 flex items-center justify-between">
          <a href="/" className="text-xl font-bold gradient-text">ActorVerse</a>
          <div className="flex items-center gap-4">
            <span className="text-sm text-foreground/60">{user?.email}</span>
            <a href="/messages">
              <Button variant="ghost" size="sm">Messages</Button>
            </a>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="section-padding">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-4xl font-bold">Seller Dashboard</h1>
            <p className="text-foreground/60">Manage your character licenses and sales</p>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-6 bg-card/50 border-border/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-foreground/60 mb-1">Total Sales</p>
                  <p className="text-3xl font-bold">{metrics.totalSales}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-accent opacity-50" />
              </div>
            </Card>

            <Card className="p-6 bg-card/50 border-border/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-foreground/60 mb-1">Total Revenue</p>
                  <p className="text-3xl font-bold">${metrics.totalRevenue}</p>
                </div>
                <DollarSign className="w-8 h-8 text-accent opacity-50" />
              </div>
            </Card>

            <Card className="p-6 bg-card/50 border-border/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-foreground/60 mb-1">Active Listings</p>
                  <p className="text-3xl font-bold">{metrics.activeListings}</p>
                </div>
                <Package className="w-8 h-8 text-accent opacity-50" />
              </div>
            </Card>

            <Card className="p-6 bg-card/50 border-border/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-foreground/60 mb-1">Pending Orders</p>
                  <p className="text-3xl font-bold">{metrics.pendingOrders}</p>
                </div>
                <MessageSquare className="w-8 h-8 text-accent opacity-50" />
              </div>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <a href="/become-seller">
              <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground py-3 font-semibold">
                Manage Listings
              </Button>
            </a>
            <a href="/messages">
              <Button variant="outline" className="w-full py-3 font-semibold">
                View Messages
              </Button>
            </a>
          </div>

          {/* Placeholder Content */}
          <Card className="p-8 bg-card/50 border-border/50 text-center">
            <p className="text-foreground/60">No sales data available yet. Start by creating your first character listing!</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
