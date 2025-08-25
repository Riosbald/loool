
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
import { Video, VideoOff, ChevronsUpDown } from "lucide-react";
import { Button } from "./ui/button";

interface SettingsPanelProps {
  videoSource: "none" | "camera";
  setVideoSource: (source: "none" | "camera") => void;
  videoRef: React.RefObject<HTMLVideoElement>;
  audioSource: string;
  setAudioSource: (source: string) => void;
  audioStream: MediaStream | null;
  isMobile: boolean;
  toggleControls: () => void;
}

const Section: React.FC<{title: string, children: React.ReactNode, className?: string}> = ({title, children, className}) => (
    <div className={`p-5 border-b border-border ${className}`}>
        <h3 className="text-sm font-semibold mb-4 text-muted-foreground uppercase tracking-wider">{title}</h3>
        {children}
    </div>
)

export function SettingsPanel({
  videoSource,
  setVideoSource,
  videoRef,
  audioSource,
  setAudioSource,
  audioStream,
  isMobile,
  toggleControls
}: SettingsPanelProps) {

  const [audioDevices, setAudioDevices] = React.useState<{deviceId: string, label: string}[]>([]);

  React.useEffect(() => {
    const getDevices = async () => {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const audioInputDevices = devices.filter(device => device.kind === 'audioinput');
        setAudioDevices(audioInputDevices.map(d => ({deviceId: d.deviceId, label: d.label})));
      } catch (err) {
        console.error('Error enumerating devices: ', err);
      }
    };
    getDevices();
  }, []);

  const content = (
    <>
      <Section title="AI Model">
           <Select defaultValue="gemini-pro">
            <SelectTrigger id="ai-model" className="bg-secondary border-input">
              <SelectValue placeholder="Select a model" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gemini-pro">Gemini Pro</SelectItem>
              <SelectItem value="claude-3">Claude 3</SelectItem>
              <SelectItem value="gpt-4">GPT-4</SelectItem>
            </SelectContent>
          </Select>
      </Section>
      
      <div className="flex-1 flex flex-col md:flex-col-reverse">
        <div className="md:flex-1 flex flex-col justify-center">
            <Section title="Agent Voice" className="border-b-0 md:border-b md:border-border">
                <AudioVisualizer audioStream={null} label="" isAgent={true} />
            </Section>
        </div>

        <div className="flex flex-col">
            <Section title="Your Voice & Microphone">
                 <div className="space-y-2">
                    <div className="flex items-center gap-2 mb-3">
                        <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
                        </span>
                        <span className="text-sm text-muted-foreground">
                            {audioDevices.find(d => d.deviceId === audioSource)?.label || 'Default Microphone'}
                        </span>
                    </div>
                  <Select value={audioSource} onValueChange={setAudioSource}>
                    <SelectTrigger id="audio-input" className="bg-secondary border-input">
                      <SelectValue placeholder="Select an input" />
                    </SelectTrigger>
                    <SelectContent>
                      {audioDevices.map((device, index) => (
                        <SelectItem key={device.deviceId} value={device.deviceId}>
                          {device.label || `Microphone ${index + 1}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="mt-4">
                    <AudioVisualizer audioStream={audioStream} label="" />
                </div>
            </Section>
        
            <Section title="Video Source" className="border-b-0">
                 <div className="space-y-2">
                    <RadioGroup
                    value={videoSource}
                    onValueChange={(value: "none" | "camera") => setVideoSource(value)}
                    className="flex gap-4 pt-2"
                    >
                    <Label htmlFor="vs-none" className="cursor-pointer flex flex-col items-center justify-center flex-1 gap-2 p-3 rounded-md border-2 border-transparent has-[:checked]:border-primary transition-all bg-secondary hover:bg-muted h-24">
                        <RadioGroupItem value="none" id="vs-none" className="sr-only" />
                        <VideoOff className="w-6 h-6" />
                        <span className="text-xs font-medium">None</span>
                    </Label>
                    <Label htmlFor="vs-camera" className="cursor-pointer flex flex-col items-center justify-center flex-1 gap-2 p-3 rounded-md border-2 border-transparent has-[:checked]:border-primary transition-all bg-secondary hover:bg-muted h-24">
                        <RadioGroupItem value="camera" id="vs-camera" className="sr-only" />
                        <Video className="w-6 h-6" />
                        <span className="text-xs font-medium">Camera</span>
                    </Label>
                    </RadioGroup>
                </div>
                <div className="aspect-video w-full rounded-lg bg-black flex items-center justify-center overflow-hidden mt-4 border border-input">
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
      </div>
    </>
  );

  return (
    <div className="w-full bg-card flex flex-col">
       {isMobile && (
         <div 
           className="panel-handle py-2 px-4 border-b border-border text-center cursor-grab"
           onClick={toggleControls}
         >
          <ChevronsUpDown className="w-6 h-6 mx-auto text-muted-foreground" />
         </div>
       )}
       <div className="flex-1 overflow-y-auto">
         {content}
       </div>
    </div>
  );
}
