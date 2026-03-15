import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { ActorCard } from "@/components/ActorCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, Loader2 } from "lucide-react";
import { useLocation } from "wouter";

export default function Catalog() {
  const [location, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [offset, setOffset] = useState(0);

  // Parse URL params
  useEffect(() => {
    const params = new URLSearchParams(location.split("?")[1]);
    const category = params.get("category");
    if (category) {
      setSelectedCategory(category);
    }
  }, [location]);

  // Fetch categories
  const { data: categories = [] } = trpc.catalog.getCategories.useQuery();

  // Fetch actors by category
  const { data: categoryActors = [], isLoading: isCategoryLoading } = trpc.catalog.getByCategory.useQuery(
    {
      category: selectedCategory as any,
      limit: 20,
      offset,
    },
    {
      enabled: !!selectedCategory && !isSearching,
    }
  );

  // Search actors
  const { data: searchResults = [], isLoading: isSearchLoading } = trpc.catalog.search.useQuery(
    {
      query: searchQuery,
      limit: 20,
      offset,
    },
    {
      enabled: isSearching && searchQuery.length > 0,
    }
  );

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    setIsSearching(value.length > 0);
    setOffset(0);
  };

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    setSearchQuery("");
    setIsSearching(false);
    setOffset(0);
  };

  const actors = isSearching ? searchResults : categoryActors;
  const isLoading = isSearching ? isSearchLoading : isCategoryLoading;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 glass-effect border-b border-border/50">
        <div className="container h-16 flex items-center justify-between">
          <a href="/" className="text-xl font-bold gradient-text">ActorVerse</a>
          <a href="/" className="text-foreground/60 hover:text-accent">← Back to Home</a>
        </div>
      </nav>

      {/* Header */}
      <section className="section-padding bg-gradient-to-b from-accent/10 to-transparent border-b border-border/50">
        <div className="container space-y-8">
          <div className="space-y-4">
            <h1>Browse Digital Talents</h1>
            <p className="text-xl text-foreground/70 max-w-2xl">
              Discover verified actors and characters ready for AI-generated content creation
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
            <Input
              type="text"
              placeholder="Search actors, characters, or creators..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-12 py-3 bg-card/50 border-border/50 text-foreground placeholder:text-foreground/40"
            />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container section-padding">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar - Categories */}
          <div className="lg:col-span-1">
            <div className="glass-effect p-6 rounded-lg sticky top-24 space-y-4">
              <div className="flex items-center gap-2 font-semibold">
                <Filter className="w-5 h-5" />
                Categories
              </div>

              <div className="space-y-2">
                {categories.map((category) => (
                  <button
                    key={category.name}
                    onClick={() => handleCategorySelect(category.name)}
                    className={`w-full text-left px-4 py-3 rounded-lg transition-all ${
                      selectedCategory === category.name
                        ? "bg-accent text-accent-foreground"
                        : "hover:bg-card/50 text-foreground/80"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{category.icon} {category.name}</span>
                      <span className="text-xs opacity-60">{category.count}</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Price Range Filter (Placeholder) */}
              <div className="pt-4 border-t border-border/50 space-y-3">
                <h3 className="font-semibold text-sm">Price Range</h3>
                <div className="space-y-2 text-sm text-foreground/60">
                  <label className="flex items-center gap-2 cursor-pointer hover:text-foreground">
                    <input type="checkbox" className="rounded" />
                    <span>Under $100</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer hover:text-foreground">
                    <input type="checkbox" className="rounded" />
                    <span>$100 - $500</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer hover:text-foreground">
                    <input type="checkbox" className="rounded" />
                    <span>$500 - $1000</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer hover:text-foreground">
                    <input type="checkbox" className="rounded" />
                    <span>Over $1000</span>
                  </label>
                </div>
              </div>

              {/* Rating Filter (Placeholder) */}
              <div className="pt-4 border-t border-border/50 space-y-3">
                <h3 className="font-semibold text-sm">Rating</h3>
                <div className="space-y-2 text-sm text-foreground/60">
                  {[5, 4, 3].map((rating) => (
                    <label key={rating} className="flex items-center gap-2 cursor-pointer hover:text-foreground">
                      <input type="checkbox" className="rounded" />
                      <span>{'⭐'.repeat(rating)} & up</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Main Grid */}
          <div className="lg:col-span-3">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-accent" />
              </div>
            ) : actors.length === 0 ? (
              <div className="text-center py-20 space-y-4">
                <p className="text-foreground/60 text-lg">
                  {isSearching ? "No results found for your search" : "Select a category to browse"}
                </p>
                {isSearching && (
                  <Button
                    onClick={() => handleSearch("")}
                    variant="outline"
                  >
                    Clear Search
                  </Button>
                )}
              </div>
            ) : (
              <>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {actors.map((actor) => (
                    <ActorCard
                      key={actor.id}
                      id={actor.id}
                      name={actor.name}
                      category={actor.category}
                      avatarUrl={actor.avatarUrl || undefined}
                      characterCount={actor.characterCount}
                      verified={actor.verified}
                      sellerId={1}
                      sellerName={actor.name}
                      sellerRating={4.8}
                      sellerVerified={true}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {actors.length === 20 && (
                  <div className="flex justify-center gap-4">
                    <Button
                      onClick={() => setOffset(Math.max(0, offset - 20))}
                      disabled={offset === 0}
                      variant="outline"
                    >
                      Previous
                    </Button>
                    <Button
                      onClick={() => setOffset(offset + 20)}
                      variant="outline"
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
