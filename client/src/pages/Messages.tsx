import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { ChatBox } from "@/components/ChatBox";
import { Button } from "@/components/ui/button";
import { Loader2, MessageSquare, ArrowLeft } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Messages() {
  const { user, isAuthenticated } = useAuth();
  const [selectedConversationId, setSelectedConversationId] = useState<number | null>(null);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <MessageSquare className="w-16 h-16 mx-auto text-accent/50" />
          <h1 className="text-3xl font-bold">Please log in to view messages</h1>
          <p className="text-foreground/60">You need to be logged in to access your conversations.</p>
        </div>
      </div>
    );
  }

  // Fetch conversations
  const { data: conversations = [], isLoading } = trpc.messaging.getConversations.useQuery();

  const selectedConversation = conversations.find((c) => c.id === selectedConversationId);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 glass-effect border-b border-border/50">
        <div className="container h-16 flex items-center justify-between">
          <a href="/" className="text-xl font-bold gradient-text">ActorVerse</a>
          <a href="/dashboard" className="text-foreground/60 hover:text-accent">← Back to Dashboard</a>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container section-padding">
        <h1 className="mb-8">Messages</h1>

        <div className="grid lg:grid-cols-3 gap-6 h-[600px]">
          {/* Conversations List */}
          <div className="lg:col-span-1 glass-effect rounded-lg overflow-hidden flex flex-col border border-border/50">
            <div className="p-4 border-b border-border/50 font-semibold">Conversations</div>

            {isLoading ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-accent" />
              </div>
            ) : conversations.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-foreground/60 text-center p-4">
                <p>No conversations yet. Start chatting with sellers!</p>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto">
                {conversations.map((conversation) => (
                  <button
                    key={conversation.id}
                    onClick={() => setSelectedConversationId(conversation.id)}
                    className={`w-full text-left px-4 py-3 border-b border-border/50 hover:bg-accent/10 transition-colors ${
                      selectedConversationId === conversation.id ? "bg-accent/20" : ""
                    }`}
                  >
                    <div className="font-medium truncate">
                      Seller #{conversation.sellerId}
                    </div>
                    <div className="text-xs text-foreground/60 truncate">
                      Last message:{" "}
                      {new Date(conversation.lastMessageAt).toLocaleDateString()}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-2">
            {selectedConversation ? (
              <ChatBox
                conversationId={selectedConversation.id}
                recipientName={`Seller #${selectedConversation.sellerId}`}
              />
            ) : (
              <div className="glass-effect rounded-lg border border-border/50 h-full flex items-center justify-center text-foreground/60">
                <div className="text-center">
                  <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Select a conversation to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
