"use client";

import * as React from "react";
import { analyzeScreenContent } from "@/ai/flows/analyze-screen-content";
import { useToast } from "@/hooks/use-toast";
import { Header } from "@/components/header";
import { SettingsPanel } from "@/components/settings-panel";
import { ChatPanel, type Message } from "@/components/chat-panel";

export default function Home() {
  const { toast } = useToast();
  const [messages, setMessages] = React.useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! How can I help you today? Please share your screen or camera for context-aware assistance.",
    },
  ]);
  const [videoSource, setVideoSource] = React.useState<"none" | "camera" | "screen">("none");
  const [videoStream, setVideoStream] = React.useState<MediaStream | null>(null);
  const [audioSource, setAudioSource] = React.useState<string>("default");
  const [audioStream, setAudioStream] = React.useState<MediaStream | null>(null);
  const [agentName, setAgentName] = React.useState("LOG_ON AI");
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [isSending, setIsSending] = React.useState(false);

  React.useEffect(() => {
    const getStream = async () => {
      if (videoStream) {
        videoStream.getTracks().forEach((track) => track.stop());
      }
      if (videoSource === "none") {
        setVideoStream(null);
        return;
      }

      try {
        const stream =
          videoSource === "camera"
            ? await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
            : await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
        setVideoStream(stream);
        setAudioStream(stream);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error("Error accessing media devices.", error);
        toast({
          variant: "destructive",
          title: "Media Access Error",
          description: "Could not access your camera or screen. Please check permissions and try again.",
        });
        setVideoSource("none");
      }
    };
    getStream();

    return () => {
      if (videoStream) {
        videoStream.getTracks().forEach((track) => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoSource, toast]);


  const handleSendMessage = async (message: string) => {
    if (!message.trim()) return;

    const newUserMessage: Message = { role: "user", content: message };
    setMessages((prev) => [...prev, newUserMessage]);
    setIsSending(true);

    try {
      if (videoSource === "screen" && videoRef.current && videoRef.current.readyState >= 2) {
        const canvas = document.createElement("canvas");
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
          const screenDataUri = canvas.toDataURL("image/jpeg");

          const result = await analyzeScreenContent({
            screenDataUri: screenDataUri,
            query: message,
          });

          setMessages((prev) => [...prev, { role: "assistant", content: result.response }]);
        }
      } else {
         setMessages((prev) => [...prev, { role: "assistant", content: "I can only analyze content from a screen share. Please share your screen to continue." }]);
      }
    } catch (error) {
      console.error("Error analyzing screen content:", error);
       toast({
        variant: "destructive",
        title: "AI Error",
        description: "Failed to get a response from the AI. Please try again.",
      });
       // Optionally add an error message to chat
       setMessages((prev) => [...prev, { role: "assistant", content: "Sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsSending(false);
    }
  };


  return (
    <div className="flex flex-col h-screen bg-background text-foreground font-body">
      <Header agentName={agentName} setAgentName={setAgentName} />
      <main className="flex flex-1 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4 w-full">
          <div className="lg:col-span-1 xl:col-span-1">
            <SettingsPanel
              videoSource={videoSource}
              setVideoSource={setVideoSource}
              videoRef={videoRef}
              audioSource={audioSource}
              setAudioSource={setAudioSource}
              audioStream={audioStream}
            />
          </div>
          <div className="md:col-span-1 lg:col-span-2 xl:col-span-3">
            <ChatPanel
              messages={messages}
              onSendMessage={handleSendMessage}
              agentName={agentName}
              isSending={isSending}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
