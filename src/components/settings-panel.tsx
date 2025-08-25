
"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { AudioVisualizer } from "./audio-visualizer";
import { ScreenShare, Video, VideoOff } from "lucide-react";
import { Separator } from "./ui/separator";

interface SettingsPanelProps {
  videoSource: "none" | "camera" | "screen";
  setVideoSource: (source: "none" | "camera" | "screen") => void;
  videoRef: React.RefObject<HTMLVideoElement>;
  audioSource: string;
  setAudioSource: (source: string) => void;
  audioStream: MediaStream | null;
}

const Section: React.FC<{title: string, children: React.ReactNode, className?: string}> = ({title, children, className}) => (
    <div className={`p-5 border-b border-border ${className}`}>
        <h3 className="text-sm font-semibold mb-4 text-foreground uppercase">{title}</h3>
        {children}
    </div>
)


export function SettingsPanel({
  videoSource,
  setVideoSource,
  videoRef,
  audioSource,
  setAudioSource,
  audioStream
}: SettingsPanelProps) {

  const [audioDevices, setAudioDevices] = React.useState<{deviceId: string, label: string}[]>([]);

  React.useEffect(() => {
    navigator.mediaDevices.enumerateDevices()
      .then(devices => {
        const audioInputDevices = devices.filter(device => device.kind === 'audioinput');
        setAudioDevices(audioInputDevices.map(d => ({deviceId: d.deviceId, label: d.label})));
      })
      .catch(err => console.error('Error enumerating devices: ', err));
  }, []);


  return (
    <div className="w-full bg-card flex flex-col overflow-y-auto">
        <Section title="AI Model">
             <Select defaultValue="gemini-pro">
              <SelectTrigger id="ai-model">
                <SelectValue placeholder="Select a model" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gemini-pro">Gemini Pro</SelectItem>
                <SelectItem value="claude-3">Claude 3</SelectItem>
                <SelectItem value="gpt-4">GPT-4</SelectItem>
              </SelectContent>
            </Select>
        </Section>
        
        <Section title="Agent" className="flex-1 flex flex-col justify-center items-center text-center">
            <AudioVisualizer audioStream={null} label="Agent Voice" isAgent={true} />
        </Section>
        
        <Section title="Microphone">
             <div className="space-y-2">
                <div className="flex items-center gap-2 mb-3">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    <span className="text-sm text-muted-foreground">
                        {audioDevices.find(d => d.deviceId === audioSource)?.label || 'Default Microphone'}
                    </span>
                </div>
              <Select value={audioSource} onValueChange={setAudioSource}>
                <SelectTrigger id="audio-input">
                  <SelectValue placeholder="Select an input" />
                </SelectTrigger>
                <SelectContent>
                  {audioDevices.map(device => (
                    <SelectItem key={device.deviceId} value={device.deviceId}>
                      {device.label || `Microphone ${audioDevices.indexOf(device) + 1}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="mt-4">
                <AudioVisualizer audioStream={audioStream} label="Your Voice" />
            </div>
        </Section>
        
        <Section title="Video">
             <div className="space-y-2">
                <RadioGroup
                value={videoSource}
                onValueChange={(value: "none" | "camera" | "screen") => setVideoSource(value)}
                className="flex gap-4 pt-2"
                >
                <Label htmlFor="vs-none" className="cursor-pointer flex flex-col items-center justify-center flex-1 gap-2 p-3 rounded-md border-2 border-transparent has-[:checked]:border-primary transition-all bg-muted/50 hover:bg-muted h-20">
                    <RadioGroupItem value="none" id="vs-none" className="sr-only" />
                    <VideoOff className="w-5 h-5" />
                    <span className="text-xs font-medium">None</span>
                </Label>
                <Label htmlFor="vs-camera" className="cursor-pointer flex flex-col items-center justify-center flex-1 gap-2 p-3 rounded-md border-2 border-transparent has-[:checked]:border-primary transition-all bg-muted/50 hover:bg-muted h-20">
                    <RadioGroupItem value="camera" id="vs-camera" className="sr-only" />
                    <Video className="w-5 h-5" />
                    <span className="text-xs font-medium">Camera</span>
                </Label>
                <Label htmlFor="vs-screen" className="cursor-pointer flex flex-col items-center justify-center flex-1 gap-2 p-3 rounded-md border-2 border-transparent has-[:checked]:border-primary transition-all bg-muted/50 hover:bg-muted h-20">
                    <RadioGroupItem value="screen" id="vs-screen" className="sr-only" />
                    <ScreenShare className="w-5 h-5" />
                    <span className="text-xs font-medium">Screen</span>
                </Label>
                </RadioGroup>
            </div>
            <div className="aspect-video w-full rounded-lg bg-muted flex items-center justify-center overflow-hidden mt-4">
                {videoSource === 'none' ? (
                <div className="text-center text-muted-foreground">
                    <VideoOff className="w-10 h-10 mx-auto mb-2" />
                    <p className="text-sm">Video is off</p>
                </div>
                ) : (
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                />
                )}
            </div>
        </Section>
    </div>
  );
}
