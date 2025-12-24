import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MessageCircle, Send, Loader2, Bot, User, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const ChatPage = () => {
  const [searchParams] = useSearchParams();
  const fileId = searchParams.get("fileId");
  const { toast } = useToast();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || !fileId) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          file_id: fileId,
          question: userMessage,
          conversation_id: conversationId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response");
      }

      const data = await response.json();

      if (data.error) {
        toast({
          title: "Error",
          description: data.answer,
          variant: "destructive",
        });
        setMessages((prev) => prev.slice(0, -1)); // Remove user message on error
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: data.answer }]);
        setConversationId(data.conversation_id);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to communicate with AI. Please try again.",
        variant: "destructive",
      });
      setMessages((prev) => prev.slice(0, -1)); // Remove user message on error
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = async () => {
    if (conversationId) {
      try {
        await fetch(`http://localhost:8000/chat/${conversationId}`, {
          method: "DELETE",
        });
      } catch (error) {
        console.error("Failed to clear chat history:", error);
      }
    }
    setMessages([]);
    setConversationId(null);
    toast({
      title: "Chat Cleared",
      description: "Conversation history has been reset.",
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!fileId) {
    return (
      <DashboardLayout>
        <PageHeader
          title="AI Chat"
          subtitle="Ask questions about your dataset"
          icon={MessageCircle}
        />
        <Alert>
          <AlertDescription>
            Please upload and clean a dataset first before using the chat feature.
          </AlertDescription>
        </Alert>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageHeader
        title="AI Data Analyst Chat"
        subtitle="Ask questions about your dataset and get intelligent insights"
        icon={MessageCircle}
      />

      <Card className="flex flex-col h-[calc(100vh-240px)]">
        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Bot className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Start a Conversation</h3>
                <p className="text-muted-foreground max-w-md">
                  I'm your AutoInsight AI Copilot. Ask me anything about your dataset:
                  statistics, patterns, correlations, or recommendations.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl mt-6">
                <Button
                  variant="outline"
                  className="text-left justify-start h-auto p-4"
                  onClick={() => setInput("What are the main statistics of this dataset?")}
                >
                  <span className="text-sm">What are the main statistics?</span>
                </Button>
                <Button
                  variant="outline"
                  className="text-left justify-start h-auto p-4"
                  onClick={() => setInput("Which columns have missing values?")}
                >
                  <span className="text-sm">Which columns have missing values?</span>
                </Button>
                <Button
                  variant="outline"
                  className="text-left justify-start h-auto p-4"
                  onClick={() => setInput("What correlations exist in the data?")}
                >
                  <span className="text-sm">What correlations exist?</span>
                </Button>
                <Button
                  variant="outline"
                  className="text-left justify-start h-auto p-4"
                  onClick={() => setInput("Provide insights about this dataset")}
                >
                  <span className="text-sm">Provide insights about this data</span>
                </Button>
              </div>
            </div>
          ) : (
            <>
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                      <Bot className="w-5 h-5 text-primary-foreground" />
                    </div>
                  )}
                  <div
                    className={`max-w-[70%] rounded-lg p-4 ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                  {message.role === "user" && (
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                      <User className="w-5 h-5 text-secondary-foreground" />
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <div className="bg-muted rounded-lg p-4">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t p-4">
          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask a question about your dataset..."
              className="min-h-[60px] resize-none"
              disabled={isLoading}
            />
            <div className="flex flex-col gap-2">
              <Button
                onClick={handleSendMessage}
                disabled={isLoading || !input.trim()}
                size="icon"
                className="h-[60px] w-12"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
              {messages.length > 0 && (
                <Button
                  onClick={handleClearChat}
                  disabled={isLoading}
                  size="icon"
                  variant="outline"
                  className="h-[28px] w-12"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Press Enter to send, Shift+Enter for new line
          </p>
        </div>
      </Card>
    </DashboardLayout>
  );
};

export default ChatPage;
