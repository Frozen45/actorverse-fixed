import { useState, useEffect, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Loader2 } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

interface ChatBoxProps {
  conversationId: number;
  recipientName: string;
  recipientAvatar?: string;
}

export function ChatBox({ conversationId, recipientName, recipientAvatar }: ChatBoxProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch messages
  const { data: fetchedMessages, isLoading: isFetching } = trpc.messaging.getMessages.useQuery(
    { conversationId, limit: 50, offset: 0 },
    { enabled: !!conversationId }
  );

  // Send message mutation
  const sendMessageMutation = trpc.messaging.sendMessage.useMutation({
    onSuccess: (newMsg) => {
      setMessages((prev) => [newMsg, ...prev]);
      setNewMessage("");
    },
  });

  // Mark as read mutation
  const markAsReadMutation = trpc.messaging.markAsRead.useMutation();

  useEffect(() => {
    if (fetchedMessages) {
      setMessages(fetchedMessages.reverse());
      markAsReadMutation.mutate({ conversationId });
    }
  }, [fetchedMessages, conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user) return;

    setIsLoading(true);
    try {
      await sendMessageMutation.mutateAsync({
        conversationId,
        content: newMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background rounded-lg border border-border/50">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-border/50">
        {recipientAvatar ? (
          <img src={recipientAvatar} alt={recipientName} className="w-10 h-10 rounded-full object-cover" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center font-semibold text-sm">
            {recipientName.charAt(0)}
          </div>
        )}
        <div>
          <h3 className="font-semibold">{recipientName}</h3>
          <p className="text-xs text-foreground/60">Online</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isFetching ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-6 h-6 animate-spin text-accent" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-foreground/60">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.senderId === user?.id ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-xs px-4 py-2 rounded-lg ${
                  msg.senderId === user?.id
                    ? "bg-accent text-accent-foreground"
                    : "bg-card text-foreground border border-border/50"
                }`}
              >
                <p className="text-sm break-words">{msg.content}</p>
                <p className="text-xs opacity-60 mt-1">
                  {new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex gap-2 p-4 border-t border-border/50">
        <Input
          placeholder="Type a message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
          disabled={isLoading}
          className="bg-card/50 border-border/50"
        />
        <Button
          onClick={handleSendMessage}
          disabled={isLoading || !newMessage.trim()}
          size="sm"
          className="flex-shrink-0"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </Button>
      </div>
    </div>
  );
}
