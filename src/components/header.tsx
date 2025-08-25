
"use client";

import * as React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { AgentSettingsDialog } from "./agent-settings-dialog";
import { LogoIcon } from "./icons";
import { Settings, Menu, Star } from "lucide-react";

interface HeaderProps {
  agentName: string;
  setAgentName: (name: string) => void;
}

export function Header({ agentName, setAgentName }: HeaderProps) {
  const [settingsOpen, setSettingsOpen] = React.useState(false);

  return (
    <>
      <header className="flex h-16 items-center justify-between border-b border-border bg-card px-4 md:px-6 shrink-0">
        <div className="flex items-center gap-4">
          <LogoIcon className="h-8 w-8" />
          <div className="hidden md:flex flex-col">
            <h1 className="text-md font-semibold tracking-tight">{agentName}</h1>
            <p className="text-xs text-muted-foreground">A Realtime Voice-First Business Dialogue AI Agent</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground mr-4">
                <Star className="w-4 h-4 text-yellow-400 fill-current" />
                <span>7.2k</span>
                <span className="text-foreground">logon_ai</span>
            </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>Marketplace</DropdownMenuLabel>
                    <DropdownMenuItem>Pre-built Agent Templates</DropdownMenuItem>
                    <DropdownMenuItem>Custom Agent Marketplace</DropdownMenuItem>
                    <DropdownMenuItem>Community Configurations</DropdownMenuItem>
                    <DropdownMenuItem>Premium Solutions</DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <DropdownMenuLabel>Vendors</DropdownMenuLabel>
                    <DropdownMenuItem>Integration Partners</DropdownMenuItem>
                    <DropdownMenuItem>Service Providers</DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                 <DropdownMenuGroup>
                    <DropdownMenuLabel>Connect With Us</DropdownMenuLabel>
                    <DropdownMenuItem>Support & Documentation</DropdownMenuItem>
                    <DropdownMenuItem>Community Forums</DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="ghost" size="icon" onClick={() => setSettingsOpen(true)}>
            <Settings className="h-5 w-5" />
            <span className="sr-only">Agent Settings</span>
          </Button>

          <Button variant="destructive" size="sm">Disconnect</Button>
          
        </div>
      </header>
      <AgentSettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        agentName={agentName}
        setAgentName={setAgentName}
      />
    </>
  );
}
