import { Link } from "wouter";
import { Star, Users, Award } from "lucide-react";

interface ActorCardProps {
  id: number;
  name: string;
  category: string;
  avatarUrl?: string;
  characterCount: number;
  averageRating?: number;
  verified: boolean;
  sellerId?: number;
  sellerName?: string;
  sellerRating?: number;
  sellerVerified?: boolean;
}

export function ActorCard({
  id,
  name,
  category,
  avatarUrl,
  characterCount,
  averageRating = 4.5,
  verified,
  sellerId,
  sellerName,
  sellerRating = 4.8,
  sellerVerified = true,
}: ActorCardProps) {
  return (
    <Link href={`/actor/${id}`}>
      <div className="glass-effect rounded-lg overflow-hidden card-hover cursor-pointer group">
        {/* Avatar */}
        <div className="relative w-full h-48 bg-gradient-to-br from-accent/20 to-secondary/20 overflow-hidden">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl">
              {category === "Movies" && "🎬"}
              {category === "Games" && "🎮"}
              {category === "Bloggers" && "📱"}
              {category === "Anime" && "✨"}
            </div>
          )}
          
          {/* Verified Badge */}
          {verified && (
            <div className="absolute top-2 right-2 bg-accent/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-accent-foreground flex items-center gap-1">
              ✓ Verified
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          <div>
            <h3 className="font-semibold text-lg line-clamp-1">{name}</h3>
            <p className="text-xs text-foreground/60 uppercase tracking-wide">{category}</p>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-foreground/70">
              <Users className="w-4 h-4" />
              <span>{characterCount} character{characterCount !== 1 ? 's' : ''}</span>
            </div>
            <div className="flex items-center gap-1 text-accent">
              <Star className="w-4 h-4 fill-current" />
              <span className="font-medium">{averageRating.toFixed(1)}</span>
            </div>
          </div>

          {/* Seller Info */}
          {sellerName && (
            <Link href={`/seller/${sellerId || 1}`}>
              <div className="pt-2 border-t border-border/50 flex items-center justify-between cursor-pointer hover:bg-accent/10 -mx-4 -mb-4 px-4 py-2 transition-colors">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center text-xs flex-shrink-0 font-semibold">
                    {sellerName.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium line-clamp-1">{sellerName}</p>
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 fill-secondary text-secondary flex-shrink-0" />
                      <span className="text-xs text-foreground/60">{sellerRating}</span>
                      {sellerVerified && <Award className="w-3 h-3 text-accent flex-shrink-0" />}
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          )}

          {/* CTA */}
          <button className="w-full py-2 px-3 bg-accent/20 hover:bg-accent/30 text-accent rounded-lg font-medium transition-colors text-sm">
            View Details
          </button>
        </div>
      </div>
    </Link>
  );
}
