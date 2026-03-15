import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { Sparkles, Users, Zap, Shield, TrendingUp, Play } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 glass-effect border-b border-border/50">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Sparkles className="w-8 h-8 text-accent" />
            <span className="text-xl font-bold gradient-text">ActorVerse</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <Link href="/catalog" className="text-foreground/80 hover:text-accent transition-colors">
              {t("nav.catalog")}
            </Link>
            <Link href="/how-it-works" className="text-foreground/80 hover:text-accent transition-colors">
              {t("nav.howItWorks")}
            </Link>
            <Link href="/about" className="text-foreground/80 hover:text-accent transition-colors">
              {t("nav.about")}
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            {isAuthenticated ? (
              <>
                <Link href="/dashboard" className="text-foreground/80 hover:text-accent transition-colors">
                  {t("nav.dashboard")}
                </Link>
                <span className="text-sm text-foreground/60">{user?.name}</span>
              </>
            ) : (
              <Button 
                onClick={() => window.location.href = getLoginUrl()}
                className="bg-accent hover:bg-accent/90 text-accent-foreground"
              >
                {t("common.login")}
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="section-padding relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-secondary/10 pointer-events-none" />
        
        <div className="container relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="space-y-4">
              <h1 className="gradient-text">
                {t("home.title")}
              </h1>
              <p className="text-xl text-foreground/80 max-w-2xl mx-auto">
                {t("home.subtitle")}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/catalog">
                <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground w-full sm:w-auto">
                  {t("home.browseCatalog")}
                </Button>
              </Link>
              <Link href="/become-seller">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  {t("home.becomeSeller")}
                </Button>
              </Link>
            </div>


          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section-padding bg-card/30 border-y border-border/50">
        <div className="container">
          <h2 className="text-center mb-16">Why Choose ActorVerse</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: "Verified Creators",
                description: "All sellers undergo KYC verification to ensure authenticity and trust."
              },
              {
                icon: Zap,
                title: "Instant Licensing",
                description: "Get API access immediately after purchase. Start generating content right away."
              },
              {
                icon: TrendingUp,
                title: "Transparent Pricing",
                description: "Three-tier licensing system: Personal, Commercial, and Enterprise options."
              },
              {
                icon: Users,
                title: "Community Driven",
                description: "Join thousands of creators and producers building the future of AI media."
              },
              {
                icon: Play,
                title: "AI Examples",
                description: "Preview AI-generated videos and photos before purchasing licenses."
              },
              {
                icon: Sparkles,
                title: "Premium Support",
                description: "Dedicated support for both buyers and sellers on the platform."
              }
            ].map((feature, i) => (
              <div key={i} className="glass-effect p-8 rounded-lg space-y-4 card-hover">
                <feature.icon className="w-12 h-12 text-accent" />
                <h3 className="text-lg font-semibold">{feature.title}</h3>
                <p className="text-foreground/70">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="section-padding">
        <div className="container">
          <h2 className="text-center mb-16">Browse by Category</h2>
          
          <div className="grid md:grid-cols-4 gap-6">
            {["Movies", "Games", "Bloggers", "Anime"].map((category) => (
              <Link key={category} href={`/catalog?category=${category}`}>
                <div className="glass-effect p-12 rounded-lg text-center card-hover cursor-pointer">
                  <div className="text-4xl mb-4">
                    {category === "Movies" && "🎬"}
                    {category === "Games" && "🎮"}
                    {category === "Bloggers" && "📱"}
                    {category === "Anime" && "✨"}
                  </div>
                  <h3 className="text-xl font-semibold">{category}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-gradient-to-r from-accent/20 via-secondary/20 to-accent/20 border-y border-border/50">
        <div className="container text-center space-y-8">
          <div className="space-y-4">
            <h2>Ready to Get Started?</h2>
            <p className="text-xl text-foreground/80 max-w-2xl mx-auto">
              Whether you're a creator looking to monetize your likeness or a producer seeking digital talent, 
              ActorVerse is your platform.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/catalog">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground w-full sm:w-auto">
                Start Exploring
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card/50 border-t border-border/50 py-12">
        <div className="container">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-accent" />
                <span className="font-bold gradient-text">ActorVerse</span>
              </div>
              <p className="text-foreground/60 text-sm">
                The marketplace for AI-generated digital twins.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold">Platform</h4>
              <ul className="space-y-2 text-sm text-foreground/60">
                <li><Link href="/catalog" className="hover:text-accent">{t("nav.catalog")}</Link></li>
                <li><Link href="/sellers" className="hover:text-accent">For Sellers</Link></li>
                <li><Link href="/buyers" className="hover:text-accent">For Buyers</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold">Company</h4>
              <ul className="space-y-2 text-sm text-foreground/60">
                <li><Link href="/about" className="hover:text-accent">{t("nav.about")}</Link></li>
                <li><Link href="/blog" className="hover:text-accent">Blog</Link></li>
                <li><Link href="/contact" className="hover:text-accent">Contact</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold">Legal</h4>
              <ul className="space-y-2 text-sm text-foreground/60">
                <li><Link href="/terms" className="hover:text-accent">Terms</Link></li>
                <li><Link href="/privacy" className="hover:text-accent">Privacy</Link></li>
                <li><Link href="/cookies" className="hover:text-accent">Cookies</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border/50 pt-8 text-center text-foreground/60 text-sm">
            <p>&copy; 2026 ActorVerse. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
