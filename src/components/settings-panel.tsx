"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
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
    <div className="space-y-4 h-full flex flex-col">
      <Card className="flex-grow flex flex-col">
        <CardHeader>
          <CardTitle>Configuration</CardTitle>
          <CardDescription>
            Setup your audio, video, and AI model.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 flex-grow">
          <div className="space-y-2">
            <Label htmlFor="ai-model">AI Model</Label>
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
          </div>

          <div className="space-y-2">
            <Label>Video Source</Label>
            <RadioGroup
              value={videoSource}
              onValueChange={(value: "none" | "camera" | "screen") => setVideoSource(value)}
              className="flex gap-4 pt-2"
            >
              <Label htmlFor="vs-none" className="cursor-pointer flex flex-col items-center gap-2 p-3 rounded-md border-2 border-transparent has-[:checked]:border-primary transition-all bg-muted/50 hover:bg-muted">
                <RadioGroupItem value="none" id="vs-none" className="sr-only" />
                <VideoOff className="w-6 h-6" />
                <span className="text-sm font-medium">None</span>
              </Label>
               <Label htmlFor="vs-camera" className="cursor-pointer flex flex-col items-center gap-2 p-3 rounded-md border-2 border-transparent has-[:checked]:border-primary transition-all bg-muted/50 hover:bg-muted">
                <RadioGroupItem value="camera" id="vs-camera" className="sr-only" />
                <Video className="w-6 h-6" />
                <span className="text-sm font-medium">Camera</span>
              </Label>
              <Label htmlFor="vs-screen" className="cursor-pointer flex flex-col items-center gap-2 p-3 rounded-md border-2 border-transparent has-[:checked]:border-primary transition-all bg-muted/50 hover:bg-muted">
                <RadioGroupItem value="screen" id="vs-screen" className="sr-only" />
                <ScreenShare className="w-6 h-6" />
                <span className="text-sm font-medium">Screen</span>
              </Label>
            </RadioGroup>
          </div>
          <div className="aspect-video w-full rounded-lg bg-muted flex items-center justify-center overflow-hidden">
            {videoSource === 'none' ? (
              <VideoOff className="w-12 h-12 text-muted-foreground" />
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
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="audio-input">Audio Input</Label>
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
                   <SelectItem value="speaker">Speaker</SelectItem>
                   <SelectItem value="earphone">Earphone</SelectItem>
                </SelectContent>
              </Select>
            </div>
          <Separator />
          <div className="grid grid-cols-2 gap-4">
             <AudioVisualizer audioStream={audioStream} label="Your Voice" />
             <AudioVisualizer audioStream={null} label="Agent Voice" isAgent={true} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
