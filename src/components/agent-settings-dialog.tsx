"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface AgentSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  agentName: string;
  setAgentName: (name: string) => void;
}

export function AgentSettingsDialog({ open, onOpenChange, agentName, setAgentName }: AgentSettingsDialogProps) {
  const [name, setName] = React.useState(agentName);
  const [introduction, setIntroduction] = React.useState("I am LOG_ON AI, your intelligent assistant for analyzing on-screen content. Share your screen or camera, and I'll provide insights and answers based on what's visible.");
  const [promptPlaceholder, setPromptPlaceholder] = React.useState("e.g., 'Summarize the text in this document.' or 'What is the main point of this slide?'");

  const handleSave = () => {
    setAgentName(name);
    // Here you would typically call the generateAgentPrompt flow if needed.
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-card">
        <DialogHeader>
          <DialogTitle>Agent Settings</DialogTitle>
          <DialogDescription>
            Customize your AI agent's personality and appearance.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Agent Name
            </Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-start gap-4">
            <Label htmlFor="introduction" className="text-right pt-2">
              Introduction
            </Label>
            <Textarea
              id="introduction"
              value={introduction}
              onChange={(e) => setIntroduction(e.target.value)}
              className="col-span-3"
              rows={4}
            />
          </div>
          <div className="grid grid-cols-4 items-start gap-4">
            <Label htmlFor="placeholder" className="text-right pt-2">
              Prompt Placeholder
            </Label>
            <Textarea
              id="placeholder"
              value={promptPlaceholder}
              onChange={(e) => setPromptPlaceholder(e.target.value)}
              className="col-span-3"
              rows={2}
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleSave}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
