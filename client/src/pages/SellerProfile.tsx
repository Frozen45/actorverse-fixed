import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Star, MapPin, Link as LinkIcon, MessageCircle, Heart, Share2, TrendingUp, Users, Award, Clock } from "lucide-react";

interface SellerData {
  id: number;
  name: string;
  category: string;
  bio: string;
  location: string;
  joinDate: string;
  verified: boolean;
  rating: number;
  totalReviews: number;
  totalSales: number;
  totalEarnings: number;
  responseTime: string;
  characters: Array<{
    id: number;
    name: string;
    image: string;
    category: string;
    price: number;
    sales: number;
  }>;
  reviews: Array<{
    id: number;
    author: string;
    rating: number;
    text: string;
    date: string;
  }>;
  stats: {
    followers: number;
    avgRating: number;
    completionRate: number;
    responseRate: number;
  };
}

export default function SellerProfile({ sellerId }: { sellerId?: string }) {
  const [isFollowing, setIsFollowing] = useState(false);

  // Mock seller data
  const seller: SellerData = {
    id: 1,
    name: "Emma Stone",
    category: "Movies",
    bio: "Award-winning actress with 15+ years of experience. Specializing in dramatic roles and character work. High-quality datasets available for AI model training.",
    location: "Los Angeles, CA",
    joinDate: "2024-01-15",
    verified: true,
    rating: 4.8,
    totalReviews: 342,
    totalSales: 1250,
    totalEarnings: 125000,
    responseTime: "< 2 hours",
    characters: [
      {
        id: 1,
        name: "Emma - Professional",
        image: "https://via.placeholder.com/300x400?text=Emma+Professional",
        category: "Movies",
        price: 99,
        sales: 450,
      },
      {
        id: 2,
        name: "Emma - Casual",
        image: "https://via.placeholder.com/300x400?text=Emma+Casual",
        category: "Movies",
        price: 79,
        sales: 380,
      },
      {
        id: 3,
        name: "Emma - Character",
        image: "https://via.placeholder.com/300x400?text=Emma+Character",
        category: "Movies",
        price: 149,
        sales: 420,
      },
    ],
    reviews: [
      {
        id: 1,
        author: "John Creator",
        rating: 5,
        text: "Excellent quality dataset! The AI model trained perfectly. Highly professional and responsive seller.",
        date: "2024-03-10",
      },
      {
        id: 2,
        author: "Sarah Films",
        rating: 5,
        text: "Amazing likeness quality. Used for commercial project and got great results. Definitely recommend!",
        date: "2024-03-08",
      },
      {
        id: 3,
        author: "Mike Studios",
        rating: 4,
        text: "Very good quality. Fast delivery and good communication. Would work with again.",
        date: "2024-03-05",
      },
      {
        id: 4,
        author: "Lisa Productions",
        rating: 5,
        text: "Professional seller. Excellent dataset quality and great customer support throughout the process.",
        date: "2024-02-28",
      },
    ],
    stats: {
      followers: 2840,
      avgRating: 4.8,
      completionRate: 99.8,
      responseRate: 98.5,
    },
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 glass-effect border-b border-border/50">
        <div className="container h-16 flex items-center justify-between">
          <a href="/" className="text-xl font-bold gradient-text">ActorVerse</a>
          <a href="/catalog" className="text-foreground/60 hover:text-accent">← Back to Catalog</a>
        </div>
      </nav>

      {/* Header Section */}
      <section className="border-b border-border/50">
        <div className="container section-padding">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Profile Info */}
            <div className="md:col-span-2 space-y-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <h1 className="text-4xl font-bold">{seller.name}</h1>
                      {seller.verified && (
                        <div className="relative group">
                          <Award className="w-8 h-8 text-accent" />
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-foreground text-background text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                            Verified Seller
                          </div>
                        </div>
                      )}
                    </div>
                    <p className="text-lg text-foreground/70">{seller.category} • {seller.bio}</p>
                  </div>
                </div>

                {/* Rating */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-5 h-5 ${
                            i < Math.floor(seller.rating)
                              ? "fill-accent text-accent"
                              : "text-foreground/20"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-semibold text-lg">{seller.rating}</span>
                    <span className="text-foreground/60">({seller.totalReviews} reviews)</span>
                  </div>
                </div>

                {/* Location & Join Date */}
                <div className="flex flex-wrap gap-6 text-foreground/70">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {seller.location}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Joined {new Date(seller.joinDate).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Followers", value: seller.stats.followers.toLocaleString(), icon: Users },
                  { label: "Avg Rating", value: seller.stats.avgRating, icon: Star },
                  { label: "Completion", value: `${seller.stats.completionRate}%`, icon: TrendingUp },
                  { label: "Response", value: `${seller.stats.responseRate}%`, icon: MessageCircle },
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <div key={i} className="glass-effect p-4 rounded-lg space-y-2">
                      <div className="flex items-center gap-2 text-foreground/60">
                        <Icon className="w-4 h-4" />
                        <span className="text-xs">{stat.label}</span>
                      </div>
                      <div className="text-2xl font-bold">{stat.value}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sidebar Stats */}
            <div className="space-y-4">
              <div className="glass-effect p-6 rounded-lg space-y-4">
                <div className="space-y-1">
                  <div className="text-sm text-foreground/60">Total Sales</div>
                  <div className="text-3xl font-bold text-accent">{seller.totalSales.toLocaleString()}</div>
                </div>

                <div className="border-t border-border/50 pt-4 space-y-1">
                  <div className="text-sm text-foreground/60">Total Earnings</div>
                  <div className="text-3xl font-bold text-secondary">${seller.totalEarnings.toLocaleString()}</div>
                </div>

                <div className="border-t border-border/50 pt-4 space-y-1">
                  <div className="text-sm text-foreground/60">Response Time</div>
                  <div className="text-lg font-semibold">{seller.responseTime}</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <Button
                  onClick={() => setIsFollowing(!isFollowing)}
                  className={`w-full ${
                    isFollowing
                      ? "bg-secondary/20 text-secondary hover:bg-secondary/30"
                      : "bg-accent hover:bg-accent/90 text-accent-foreground"
                  }`}
                >
                  <Heart className={`w-4 h-4 mr-2 ${isFollowing ? "fill-current" : ""}`} />
                  {isFollowing ? "Following" : "Follow"}
                </Button>

                <Button variant="outline" className="w-full">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Contact Seller
                </Button>

                <Button variant="outline" className="w-full">
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Profile
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Portfolio Section */}
      <section className="section-padding border-b border-border/50">
        <div className="container space-y-8">
          <div className="space-y-2">
            <h2>Portfolio</h2>
            <p className="text-foreground/70">Available characters and datasets from this seller</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {seller.characters.map((character) => (
              <div key={character.id} className="glass-effect rounded-lg overflow-hidden hover:border-accent/50 transition-colors group">
                <div className="relative overflow-hidden h-64 bg-card/50">
                  <img
                    src={character.image}
                    alt={character.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
                </div>

                <div className="p-4 space-y-4">
                  <div className="space-y-1">
                    <h3 className="font-semibold text-lg">{character.name}</h3>
                    <p className="text-sm text-foreground/60">{character.category}</p>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold text-accent">${character.price}</div>
                    <div className="text-sm text-foreground/60">{character.sales} sold</div>
                  </div>

                  <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                    View Details
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="section-padding border-b border-border/50">
        <div className="container space-y-8">
          <div className="space-y-2">
            <h2>Customer Reviews</h2>
            <p className="text-foreground/70">What buyers say about this seller</p>
          </div>

          <div className="space-y-4">
            {seller.reviews.map((review) => (
              <div key={review.id} className="glass-effect p-6 rounded-lg space-y-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h4 className="font-semibold">{review.author}</h4>
                    <p className="text-sm text-foreground/60">
                      {new Date(review.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < review.rating
                            ? "fill-accent text-accent"
                            : "text-foreground/20"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-foreground/80">{review.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Additional Info Section */}
      <section className="section-padding bg-card/30 border-b border-border/50">
        <div className="container max-w-3xl space-y-8">
          <div className="space-y-2">
            <h2>About This Seller</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="font-semibold">Specialties</h3>
              <div className="flex flex-wrap gap-2">
                {["Movies", "Professional", "High Quality", "Fast Delivery", "Responsive"].map((tag) => (
                  <span key={tag} className="px-3 py-1 bg-accent/20 text-accent rounded-full text-sm">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold">Social Links</h3>
              <div className="flex gap-3">
                {["Instagram", "Twitter", "Website"].map((social) => (
                  <Button key={social} variant="outline" size="sm" className="gap-2">
                    <LinkIcon className="w-4 h-4" />
                    {social}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">Description</h3>
            <p className="text-foreground/70 leading-relaxed">
              {seller.bio} I provide high-quality datasets with multiple angles, lighting conditions, and expressions to ensure optimal AI model training. All content is original and I have full rights to my likeness. Professional communication and quick turnaround times guaranteed.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-gradient-to-b from-accent/10 to-transparent">
        <div className="container max-w-2xl mx-auto text-center space-y-6">
          <h2>Ready to Use This Seller's Likeness?</h2>
          <p className="text-lg text-foreground/70">
            Browse their portfolio and purchase a license to start generating AI content.
          </p>
          <Button className="bg-accent hover:bg-accent/90 text-accent-foreground py-3 text-lg">
            Browse All Characters
          </Button>
        </div>
      </section>
    </div>
  );
}
