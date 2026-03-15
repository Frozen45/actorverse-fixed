import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Star, TrendingUp, Users, Lock, Zap, ArrowRight } from "lucide-react";

export default function BecomeASeller() {
  const [step, setStep] = useState<"landing" | "requirements" | "form" | "success">("landing");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    category: "Movies",
    experience: "",
    description: "",
    agreeTerms: false,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.agreeTerms) {
      setStep("success");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 glass-effect border-b border-border/50">
        <div className="container h-16 flex items-center justify-between">
          <a href="/" className="text-xl font-bold gradient-text">ActorVerse</a>
          <a href="/" className="text-foreground/60 hover:text-accent">← Back to Home</a>
        </div>
      </nav>

      {/* Landing Page */}
      {step === "landing" && (
        <>
          {/* Hero Section */}
          <section className="section-padding bg-gradient-to-b from-accent/10 via-secondary/5 to-transparent border-b border-border/50">
            <div className="container max-w-4xl mx-auto text-center space-y-8">
              <div className="space-y-4">
                <h1 className="text-5xl md:text-6xl font-bold gradient-text">
                  Monetize Your Likeness
                </h1>
                <p className="text-xl text-foreground/70">
                  Turn your image into a revenue stream. Sell AI-generation licenses for your face, voice, and likeness to creators worldwide.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={() => setStep("requirements")}
                  className="bg-accent hover:bg-accent/90 text-accent-foreground py-3 text-lg flex items-center justify-center gap-2"
                >
                  Start Earning Now
                  <ArrowRight className="w-5 h-5" />
                </Button>
                <Button variant="outline" className="py-3 text-lg">
                  Learn More
                </Button>
              </div>

              {/* Stats */}
              <div className="grid md:grid-cols-3 gap-8 pt-8 border-t border-border/50">
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-accent">$2M+</div>
                  <div className="text-foreground/60">Total Payouts to Creators</div>
                </div>
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-secondary">500+</div>
                  <div className="text-foreground/60">Active Sellers</div>
                </div>
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-primary">10K+</div>
                  <div className="text-foreground/60">Licenses Sold</div>
                </div>
              </div>
            </div>
          </section>

          {/* Benefits Section */}
          <section className="section-padding">
            <div className="container max-w-4xl mx-auto">
              <h2 className="text-center mb-12">Why Sell on ActorVerse?</h2>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="glass-effect p-8 rounded-lg space-y-4">
                  <div className="flex items-start gap-4">
                    <TrendingUp className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                    <div className="space-y-2">
                      <h3 className="font-semibold text-lg">Passive Income</h3>
                      <p className="text-foreground/70">
                        Earn recurring revenue from your likeness. Each license sale generates immediate income.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="glass-effect p-8 rounded-lg space-y-4">
                  <div className="flex items-start gap-4">
                    <Users className="w-6 h-6 text-secondary flex-shrink-0 mt-1" />
                    <div className="space-y-2">
                      <h3 className="font-semibold text-lg">Global Audience</h3>
                      <p className="text-foreground/70">
                        Reach creators and businesses worldwide. No geographic limitations on your earnings.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="glass-effect p-8 rounded-lg space-y-4">
                  <div className="flex items-start gap-4">
                    <Lock className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                    <div className="space-y-2">
                      <h3 className="font-semibold text-lg">Full Control</h3>
                      <p className="text-foreground/70">
                        You decide what licenses to sell and at what price. Manage your portfolio completely.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="glass-effect p-8 rounded-lg space-y-4">
                  <div className="flex items-start gap-4">
                    <Zap className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                    <div className="space-y-2">
                      <h3 className="font-semibold text-lg">Easy Setup</h3>
                      <p className="text-foreground/70">
                        Quick verification process. Start selling within 24-48 hours after approval.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* How It Works */}
          <section className="section-padding bg-card/30 border-y border-border/50">
            <div className="container max-w-4xl mx-auto">
              <h2 className="text-center mb-12">How It Works</h2>

              <div className="space-y-6">
                {[
                  {
                    step: 1,
                    title: "Sign Up",
                    description: "Create your seller account and provide basic information about yourself.",
                  },
                  {
                    step: 2,
                    title: "Complete KYC",
                    description: "Verify your identity with government-issued ID (24-48 hour review).",
                  },
                  {
                    step: 3,
                    title: "Upload Dataset",
                    description: "Provide high-quality photos/videos for AI model training.",
                  },
                  {
                    step: 4,
                    title: "Set Prices",
                    description: "Configure license tiers (Personal, Commercial, Enterprise) and pricing.",
                  },
                  {
                    step: 5,
                    title: "Go Live",
                    description: "Your profile is published. Start receiving license purchases immediately.",
                  },
                  {
                    step: 6,
                    title: "Earn & Grow",
                    description: "Monitor sales, earnings, and customer feedback on your dashboard.",
                  },
                ].map((item, index) => (
                  <div key={item.step} className="flex gap-6 items-start">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-accent/20 text-accent font-bold text-lg">
                        {item.step}
                      </div>
                    </div>
                    <div className="flex-1 space-y-1">
                      <h3 className="font-semibold text-lg">{item.title}</h3>
                      <p className="text-foreground/70">{item.description}</p>
                    </div>
                    {index < 5 && (
                      <div className="hidden md:block absolute left-1/2 -translate-x-1/2 w-1 h-12 bg-gradient-to-b from-accent/50 to-transparent" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Pricing */}
          <section className="section-padding">
            <div className="container max-w-4xl mx-auto">
              <h2 className="text-center mb-12">Seller Commission Structure</h2>

              <div className="glass-effect p-8 rounded-lg space-y-6">
                <div className="grid md:grid-cols-3 gap-6">
                  {[
                    { tier: "Personal", commission: "70%", description: "Personal use licenses" },
                    { tier: "Commercial", commission: "65%", description: "Commercial project licenses" },
                    { tier: "Enterprise", commission: "60%", description: "Enterprise/unlimited licenses" },
                  ].map((item) => (
                    <div key={item.tier} className="border border-border/50 rounded-lg p-6 text-center space-y-3">
                      <h3 className="font-semibold text-lg">{item.tier}</h3>
                      <div className="text-3xl font-bold text-accent">{item.commission}</div>
                      <p className="text-sm text-foreground/60">{item.description}</p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border/50 pt-6 text-center text-foreground/70">
                  <p>You set the base price. We handle payments, taxes, and compliance. You keep your commission.</p>
                </div>
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="section-padding bg-gradient-to-b from-accent/10 to-transparent">
            <div className="container max-w-2xl mx-auto text-center space-y-6">
              <h2>Ready to Start Earning?</h2>
              <p className="text-lg text-foreground/70">
                Join hundreds of creators making passive income from their likeness.
              </p>
              <Button
                onClick={() => setStep("requirements")}
                className="bg-accent hover:bg-accent/90 text-accent-foreground py-3 text-lg"
              >
                Begin Application
              </Button>
            </div>
          </section>
        </>
      )}

      {/* Requirements Page */}
      {step === "requirements" && (
        <section className="section-padding">
          <div className="container max-w-3xl mx-auto space-y-8">
            <div className="space-y-2">
              <h1>Seller Requirements</h1>
              <p className="text-foreground/70">
                Please review the requirements before proceeding with your application.
              </p>
            </div>

            <div className="glass-effect p-8 rounded-lg space-y-6">
              <h3 className="font-semibold text-lg">Basic Requirements</h3>
              <div className="space-y-3">
                {[
                  "Must be 18 years or older",
                  "Valid government-issued ID for verification",
                  "Own the rights to your likeness or have explicit permission",
                  "Provide high-quality photos/videos for AI training",
                  "Agree to ActorVerse terms and conditions",
                  "Maintain professional conduct and ethical standards",
                ].map((req, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                    <span className="text-foreground/80">{req}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-effect p-8 rounded-lg space-y-6">
              <h3 className="font-semibold text-lg">Content Guidelines</h3>
              <div className="space-y-3 text-foreground/70">
                <p>
                  Your likeness will be used to generate AI content. Ensure your dataset includes:
                </p>
                <ul className="space-y-2 ml-4">
                  <li>• Clear, well-lit photos from multiple angles</li>
                  <li>• Natural expressions and various poses</li>
                  <li>• High resolution images (minimum 1080p)</li>
                  <li>• Video footage (optional but recommended)</li>
                  <li>• No heavy makeup, filters, or extreme angles</li>
                </ul>
              </div>
            </div>

            <div className="glass-effect p-8 rounded-lg space-y-6">
              <h3 className="font-semibold text-lg">Verification Process</h3>
              <div className="space-y-3 text-foreground/70">
                <p>
                  All sellers go through a verification process to ensure authenticity and compliance:
                </p>
                <ul className="space-y-2 ml-4">
                  <li>• Identity verification (24-48 hours)</li>
                  <li>• Content quality review</li>
                  <li>• Rights verification</li>
                  <li>• Background check</li>
                </ul>
              </div>
            </div>

            <div className="flex gap-4">
              <Button
                onClick={() => setStep("landing")}
                variant="outline"
                className="flex-1"
              >
                Back
              </Button>
              <Button
                onClick={() => setStep("form")}
                className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground"
              >
                I Understand, Continue
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Registration Form */}
      {step === "form" && (
        <section className="section-padding">
          <div className="container max-w-3xl mx-auto space-y-8">
            <div className="space-y-2">
              <h1>Seller Application</h1>
              <p className="text-foreground/70">
                Complete this form to apply as a seller on ActorVerse.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="glass-effect p-8 rounded-lg space-y-6">
              {/* Full Name */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="Your full name"
                  required
                  className="w-full px-4 py-2 bg-card/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40"
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="your@email.com"
                  required
                  className="w-full px-4 py-2 bg-card/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40"
                />
              </div>

              {/* Category */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Primary Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-card/50 border border-border/50 rounded-lg text-foreground"
                >
                  <option>Movies</option>
                  <option>Games</option>
                  <option>Bloggers</option>
                  <option>Anime</option>
                  <option>Other</option>
                </select>
              </div>

              {/* Experience */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Experience with AI/Content Creation</label>
                <textarea
                  name="experience"
                  value={formData.experience}
                  onChange={handleInputChange}
                  placeholder="Tell us about your experience with AI, acting, content creation, etc."
                  rows={3}
                  className="w-full px-4 py-2 bg-card/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40"
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label className="text-sm font-medium">About Your Likeness *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your appearance, acting style, and what makes your likeness unique..."
                  rows={4}
                  required
                  className="w-full px-4 py-2 bg-card/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40"
                />
              </div>

              {/* Terms */}
              <div className="space-y-4 border-t border-border/50 pt-6">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="agreeTerms"
                    checked={formData.agreeTerms}
                    onChange={handleInputChange}
                    className="mt-1"
                    required
                  />
                  <span className="text-sm text-foreground/70">
                    I agree to the ActorVerse Terms of Service and understand that my likeness will be used for AI content generation. I confirm that I own the rights to my likeness or have explicit permission to use it.
                  </span>
                </label>
              </div>

              {/* Actions */}
              <div className="flex gap-4 pt-6">
                <Button
                  type="button"
                  onClick={() => setStep("requirements")}
                  variant="outline"
                  className="flex-1"
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  disabled={!formData.agreeTerms || !formData.fullName || !formData.email || !formData.description}
                  className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground disabled:opacity-50"
                >
                  Submit Application
                </Button>
              </div>
            </form>
          </div>
        </section>
      )}

      {/* Success Page */}
      {step === "success" && (
        <section className="section-padding flex items-center justify-center">
          <div className="max-w-2xl w-full space-y-8 text-center">
            <div className="flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-accent/20 rounded-full blur-2xl" />
                <Check className="w-24 h-24 text-accent relative" />
              </div>
            </div>

            <div className="space-y-4">
              <h1>Application Submitted!</h1>
              <p className="text-xl text-foreground/70">
                Thank you for applying to become a seller on ActorVerse.
              </p>
            </div>

            <div className="glass-effect p-8 rounded-lg space-y-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">What Happens Next?</h3>
                <div className="space-y-3 text-left text-foreground/70">
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center font-semibold text-sm">
                      1
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Application Review</p>
                      <p className="text-sm">Our team will review your application (24-48 hours)</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center font-semibold text-sm">
                      2
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Identity Verification</p>
                      <p className="text-sm">Complete KYC verification with government ID</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center font-semibold text-sm">
                      3
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Profile Setup</p>
                      <p className="text-sm">Upload your dataset and configure license pricing</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center font-semibold text-sm">
                      4
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Go Live</p>
                      <p className="text-sm">Your profile is published and ready to earn</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-border/50 pt-6 space-y-3">
                <p className="text-sm text-foreground/60">
                  We'll send you an email confirmation shortly. Check your inbox for next steps.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <a href="/dashboard" className="flex-1">
                <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground py-3">
                  Go to Dashboard
                </Button>
              </a>
              <a href="/" className="flex-1">
                <Button variant="outline" className="w-full py-3">
                  Back to Home
                </Button>
              </a>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
