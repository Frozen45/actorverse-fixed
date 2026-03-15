import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Star, Shield, Users, Play, Loader2, Award, MessageCircle, AlertCircle } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Link } from "wouter";


export default function ActorDetails() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const [selectedLicense, setSelectedLicense] = useState<number | null>(null);

  const actorId = id ? parseInt(id) : 0;

  const { data: actor, isLoading } = trpc.catalog.getActorDetails.useQuery(
    { actorId },
    { enabled: !!actorId }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!actor) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold">Actor Not Found</h1>
          <p className="text-foreground/60">The actor you're looking for doesn't exist.</p>
          <a href="/catalog" className="text-accent hover:text-accent/80">
            ← Back to Catalog
          </a>
        </div>
      </div>
    );
  }

  const avgRating = actor.characters.length > 0
    ? actor.characters.reduce((sum, c) => sum + c.averageRating, 0) / actor.characters.length
    : 0;

  const handleRequestLicense = (licenseTermId: number) => {
    if (!isAuthenticated) {
      window.location.href = `/login?redirect=/actor/${actorId}`;
      return;
    }

    // Navigate to license request flow
    window.location.href = `/license-request/${licenseTermId}?actor=${actorId}`;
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
      <section className="section-padding bg-gradient-to-b from-accent/10 to-transparent border-b border-border/50">
        <div className="container">
          <div className="grid md:grid-cols-3 gap-8 items-start">
            {/* Avatar */}
            <div className="md:col-span-1">
              <div className="glass-effect rounded-lg overflow-hidden aspect-square flex items-center justify-center text-6xl">
                {actor.avatarUrl ? (
                  <img src={actor.avatarUrl} alt={actor.name} className="w-full h-full object-cover" />
                ) : (
                  <>
                    {actor.category === "Movies" && "🎬"}
                    {actor.category === "Games" && "🎮"}
                    {actor.category === "Bloggers" && "📱"}
                    {actor.category === "Anime" && "✨"}
                  </>
                )}
              </div>

              {/* Stats Card */}
              <div className="glass-effect p-6 rounded-lg mt-6 space-y-4">
                <div className="space-y-2">
                  <div className="text-sm text-foreground/60">Average Rating</div>
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-5 h-5 ${
                            i < Math.round(avgRating) ? "fill-accent text-accent" : "text-foreground/20"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-semibold">{avgRating.toFixed(1)}</span>
                  </div>
                </div>

                <div className="border-t border-border/50 pt-4 space-y-2">
                  <div className="flex items-center gap-2 text-foreground/70">
                    <Users className="w-5 h-5" />
                    <span>{actor.characters.length} character{actor.characters.length !== 1 ? 's' : ''}</span>
                  </div>
                  {actor.verified && (
                    <div className="flex items-center gap-2 text-accent">
                      <Shield className="w-5 h-5" />
                      <span>Verified Creator</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="md:col-span-2 space-y-6">
              <div className="space-y-2">
                <h1>{actor.name}</h1>
                <p className="text-lg text-foreground/70 uppercase tracking-wide">{actor.category}</p>
              </div>

              {actor.bio && (
                <div className="space-y-2">
                  <h3 className="font-semibold">About</h3>
                  <p className="text-foreground/70 leading-relaxed">{actor.bio}</p>
                </div>
              )}

              {/* Seller Info Card */}
              <div className="glass-effect p-6 rounded-lg space-y-4">
                <h3 className="font-semibold">Seller Information</h3>
                <Link href={`/seller/${actor.userId}`}>
                  <div className="flex items-center gap-4 cursor-pointer hover:bg-accent/10 -mx-6 -mb-4 px-6 py-4 transition-colors rounded-b-lg">
                    <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center text-lg font-semibold flex-shrink-0">
                      {actor.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold line-clamp-1">{actor.name}</p>
                      <div className="flex items-center gap-2 text-sm text-foreground/60">
                        <Star className="w-4 h-4 fill-secondary text-secondary" />
                        <span>{avgRating.toFixed(1)} ({actor.characters.length} reviews)</span>
                        {actor.verified && <Award className="w-4 h-4 text-accent" />}
                      </div>
                    </div>
                    <Button size="sm" variant="outline" className="flex-shrink-0">
                      <MessageCircle className="w-4 h-4" />
                    </Button>
                  </div>
                </Link>
              </div>

              <div className="glass-effect p-6 rounded-lg space-y-4">
                <h3 className="font-semibold">Licensing Information</h3>
                <div className="space-y-3 text-sm text-foreground/70">
                  <p>
                    <strong>Category:</strong> {actor.category}
                  </p>
                  <p>
                    <strong>Verification:</strong> {actor.verified ? "✓ Verified" : "Pending Verification"}
                  </p>
                  <p>
                    <strong>Characters Available:</strong> {actor.characters.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Characters & Licenses */}
      <section className="section-padding">
        <div className="container">
          <h2 className="mb-8">Available Characters & Licenses</h2>

          <div className="space-y-8">
            {actor.characters.map((character) => (
              <div key={character.id} className="glass-effect rounded-lg overflow-hidden">
                <div className="grid md:grid-cols-3 gap-6 p-6">
                  {/* Character Preview */}
                  <div className="md:col-span-1 space-y-4">
                    {character.imageUrl && (
                      <div className="w-full aspect-square rounded-lg overflow-hidden">
                        <img
                          src={character.imageUrl}
                          alt={character.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    {character.exampleVideoUrl && (
                      <button className="w-full py-3 bg-accent/20 hover:bg-accent/30 text-accent rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                        <Play className="w-5 h-5" />
                        Watch Example
                      </button>
                    )}

                    {/* Ratings */}
                    <div className="space-y-2">
                      <div className="text-sm font-semibold">Quality Rating</div>
                      <div className="flex items-center gap-2">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < Math.round(character.averageRating)
                                  ? "fill-accent text-accent"
                                  : "text-foreground/20"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-foreground/60">
                          {character.reviewCount} review{character.reviewCount !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Character Info & Licenses */}
                  <div className="md:col-span-2 space-y-6">
                    <div>
                      <h3 className="text-2xl font-semibold mb-2">{character.name}</h3>
                      {character.description && (
                        <p className="text-foreground/70">{character.description}</p>
                      )}
                    </div>

                    {/* License Tiers */}
                    <div className="space-y-4">
                      <h4 className="font-semibold">License Tiers</h4>
                      <div className="grid gap-4">
                        {character.licenses && character.licenses.length > 0 ? (
                          character.licenses.map((license: any) => (
                            <div
                              key={license.id}
                              onClick={() => setSelectedLicense(license.id)}
                              className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                                selectedLicense === license.id
                                  ? "border-accent bg-accent/10"
                                  : "border-border/50 hover:border-accent/50"
                              }`}
                            >
                              <div className="flex items-start justify-between">
                                <div className="space-y-1">
                                  <h5 className="font-semibold">{license.tier}</h5>
                                  {license.description && (
                                    <p className="text-sm text-foreground/60">{license.description}</p>
                                  )}
                                  {license.usageRights && (
                                    <p className="text-xs text-foreground/50 mt-2">{license.usageRights}</p>
                                  )}
                                  {license.restrictions && (
                                    <p className="text-xs text-foreground/50 mt-1">
                                      <strong>Restrictions:</strong> {license.restrictions}
                                    </p>
                                  )}
                                </div>
                                <div className="text-right">
                                  <div className="text-2xl font-bold text-accent">
                                    ${Number(license.price).toFixed(2)}
                                  </div>
                                  {license.durationDays && (
                                    <div className="text-xs text-foreground/60">
                                      {license.durationDays} days access
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="p-4 rounded-lg border-2 border-border/50 flex items-center gap-2 text-foreground/60">
                            <AlertCircle className="w-5 h-5" />
                            <span>No licenses available for this character</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* CTA */}
                    {selectedLicense && (
                      <Button
                        onClick={() => handleRequestLicense(selectedLicense)}
                        className="w-full bg-accent hover:bg-accent/90 text-accent-foreground py-3 text-lg font-semibold"
                      >
                        Request License
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      {actor.characters.some((c) => c.reviews.length > 0) && (
        <section className="section-padding bg-card/30 border-y border-border/50">
          <div className="container">
            <h2 className="mb-8">Customer Reviews</h2>

            <div className="space-y-6">
              {actor.characters.flatMap((character) =>
                character.reviews.map((review) => (
                  <div key={review.id} className="glass-effect p-6 rounded-lg space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex gap-2">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating ? "fill-accent text-accent" : "text-foreground/20"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-foreground/60">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {review.comment && <p className="text-foreground/70">{review.comment}</p>}
                    <p className="text-sm text-foreground/60">
                      for <strong>{character.name}</strong>
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
