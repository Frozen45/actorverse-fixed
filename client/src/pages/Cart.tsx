import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2, ShoppingBag, Lock } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

interface CartItem {
  id: number;
  licenseId: number;
  licenseName: string;
  characterName: string;
  actorName: string;
  price: number;
  tier: string;
  quantity: number;
}

export default function Cart() {
  const { isAuthenticated } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([
    // Mock data for demo
    {
      id: 1,
      licenseId: 1,
      licenseName: "Commercial License",
      characterName: "Alex",
      actorName: "John Doe",
      price: 299.99,
      tier: "Commercial",
      quantity: 1,
    },
  ]);

  const [isProcessing, setIsProcessing] = useState(false);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.1; // 10% tax
  const total = subtotal + tax;

  const handleRemoveItem = (id: number) => {
    setCartItems(cartItems.filter((item) => item.id !== id));
  };

  const handleQuantityChange = (id: number, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(id);
    } else {
      setCartItems(
        cartItems.map((item) => (item.id === id ? { ...item, quantity } : item))
      );
    }
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }

    setIsProcessing(true);
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      // Redirect to payment success page
      window.location.href = "/order-success";
    }, 2000);
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        {/* Navigation */}
        <nav className="sticky top-0 z-40 glass-effect border-b border-border/50">
          <div className="container h-16 flex items-center justify-between">
            <a href="/" className="text-xl font-bold gradient-text">ActorVerse</a>
            <a href="/catalog" className="text-foreground/60 hover:text-accent">← Back to Catalog</a>
          </div>
        </nav>

        {/* Empty State */}
        <div className="section-padding flex items-center justify-center">
          <div className="text-center space-y-6">
            <ShoppingBag className="w-16 h-16 text-foreground/30 mx-auto" />
            <div className="space-y-2">
              <h1 className="text-3xl font-bold">Your Cart is Empty</h1>
              <p className="text-foreground/60 text-lg">
                Start shopping to add licenses to your cart
              </p>
            </div>
            <a href="/catalog">
              <Button className="bg-accent hover:bg-accent/90 text-accent-foreground">
                Continue Shopping
              </Button>
            </a>
          </div>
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
          <a href="/catalog" className="text-foreground/60 hover:text-accent">← Back to Catalog</a>
        </div>
      </nav>

      {/* Header */}
      <section className="section-padding bg-gradient-to-b from-accent/10 to-transparent border-b border-border/50">
        <div className="container">
          <h1>Shopping Cart</h1>
          <p className="text-foreground/70 mt-2">{cartItems.length} item{cartItems.length !== 1 ? 's' : ''} in your cart</p>
        </div>
      </section>

      {/* Content */}
      <div className="container section-padding">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div key={item.id} className="glass-effect p-6 rounded-lg">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <h3 className="font-semibold text-lg">{item.licenseName}</h3>
                    <p className="text-foreground/70">
                      {item.characterName} by {item.actorName}
                    </p>
                    <div className="flex items-center gap-4 pt-2">
                      <span className="text-xs bg-accent/20 text-accent px-3 py-1 rounded-full">
                        {item.tier}
                      </span>
                      <span className="text-sm text-foreground/60">
                        ${item.price.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Quantity Selector */}
                    <div className="flex items-center border border-border/50 rounded-lg">
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        className="px-3 py-2 hover:bg-card/50 transition-colors"
                      >
                        −
                      </button>
                      <span className="px-4 py-2 border-l border-r border-border/50">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        className="px-3 py-2 hover:bg-card/50 transition-colors"
                      >
                        +
                      </button>
                    </div>

                    {/* Price */}
                    <div className="text-right min-w-24">
                      <div className="font-semibold text-lg">
                        ${(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-2 hover:bg-destructive/20 text-destructive rounded-lg transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="glass-effect p-6 rounded-lg sticky top-24 space-y-6">
              <h3 className="font-semibold text-lg">Order Summary</h3>

              <div className="space-y-3 border-t border-border/50 pt-4">
                <div className="flex justify-between text-foreground/70">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-foreground/70">
                  <span>Tax (10%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
              </div>

              <div className="border-t border-border/50 pt-4">
                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Total</span>
                  <span className="text-accent">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <Button
                onClick={handleCheckout}
                disabled={isProcessing || !isAuthenticated}
                className="w-full bg-accent hover:bg-accent/90 text-accent-foreground py-3 font-semibold flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    Processing...
                  </>
                ) : (
                  <>
                    <Lock className="w-5 h-5" />
                    Proceed to Payment
                  </>
                )}
              </Button>

              {!isAuthenticated && (
                <p className="text-xs text-foreground/60 text-center">
                  Sign in required to complete purchase
                </p>
              )}

              {/* Features */}
              <div className="space-y-2 pt-4 border-t border-border/50 text-sm text-foreground/60">
                <div className="flex items-center gap-2">
                  <span>✓</span>
                  <span>Secure payment with Stripe</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>✓</span>
                  <span>Instant API key delivery</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>✓</span>
                  <span>24/7 customer support</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
