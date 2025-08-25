
"use client";

import * as React from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Send, Paperclip, Mic, Bot, User } from "lucide-react";
import { Skeleton } from "./ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

export interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ChatPanelProps {
  messages: Message[];
  onSendMessage: (message: string) => void;
  agentName: string;
  isSending: boolean;
}

export function ChatPanel({ messages, onSendMessage, agentName, isSending }: ChatPanelProps) {
  const [input, setInput] = React.useState("");
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input);
    setInput("");
  };

  return (
    <Card className="flex flex-col h-full w-full bg-background shadow-none rounded-none border-0">
      <CardHeader className="flex flex-row items-center justify-between p-5 border-b border-border">
        <div className="text-sm text-muted-foreground">Voice-Agent with Gemini Pro</div>
        <Select defaultValue="en">
            <SelectTrigger className="w-[120px] h-8 text-xs bg-secondary border-input">
                <SelectValue placeholder="Language" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="es">Spanish</SelectItem>
                <SelectItem value="fr">French</SelectItem>
            </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-5">
        <ScrollArea className="h-full pr-4" ref={scrollAreaRef}>
          <div className="space-y-6">
            {messages.map((message, index) => (
              <div
                key={index}
                className={cn(
                  "flex items-start gap-3",
                  message.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {message.role === "assistant" && (
                  <Avatar className="w-8 h-8 bg-secondary">
                    <AvatarFallback><Bot size={18} className="text-muted-foreground" /></AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    "max-w-[85%] md:max-w-xl p-3 px-4 rounded-xl",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-none"
                      : "bg-muted text-foreground rounded-bl-none"
                  )}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
                {message.role === "user" && (
                  <Avatar className="w-8 h-8 bg-secondary">
                    <AvatarFallback><User size={18} className="text-muted-foreground"/></AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
             {isSending && (
              <div className="flex items-start gap-3 justify-start">
                <Avatar className="w-8 h-8 bg-secondary">
                  <AvatarFallback><Bot size={18} className="text-muted-foreground"/></AvatarFallback>
                </Avatar>
                <div className="max-w-md lg:max-w-xl p-3 px-4 rounded-xl bg-muted rounded-bl-none">
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-[250px]" />
                        <Skeleton className="h-4 w-[200px]" />
                    </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter className="p-5 border-t border-border">
        <form onSubmit={handleSubmit} className="flex w-full items-center gap-2">
          <Button variant="ghost" size="icon" type="button" className="shrink-0 text-muted-foreground hover:text-foreground">
            <Paperclip className="w-5 h-5" />
            <span className="sr-only">Attach file</span>
          </Button>
          <Input
            autoComplete="off"
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isSending}
            className="bg-secondary border-input focus-visible:ring-primary"
          />
          <Button variant="ghost" size="icon" type="button" className="shrink-0 text-muted-foreground hover:text-foreground">
            <Mic className="w-5 h-5"/>
            <span className="sr-only">Use microphone</span>
          </Button>
          <Button type="submit" size="icon" className="shrink-0 bg-primary hover:bg-primary/90" disabled={!input.trim() || isSending}>
            <Send className="w-5 h-5"/>
            <span className="sr-only">Send message</span>
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
