"use client";

import React, { useRef, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface AudioVisualizerProps {
  audioStream: MediaStream | null;
  label: string;
  isAgent?: boolean;
}

export function AudioVisualizer({ audioStream, label, isAgent = false }: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isAgent) {
      setIsAnimating(true); // Agent visualizer is always 'active' for simulation
      return;
    }

    if (!audioStream) {
      setIsAnimating(false);
      return;
    }

    setIsAnimating(true);
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(audioStream);
    source.connect(analyser);
    analyser.fftSize = 32;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    let animationFrameId: number;

    const renderFrame = () => {
      animationFrameId = requestAnimationFrame(renderFrame);
      analyser.getByteFrequencyData(dataArray);

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      const barWidth = width / bufferLength;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i] / 2;
        const barHeightPercent = barHeight / 100;
        
        ctx.fillStyle = `hsla(160, 84%, ${25 + barHeightPercent * 40}%, ${0.2 + barHeightPercent * 0.8})`;
        ctx.fillRect(x, height - barHeight, barWidth - 1, barHeight);

        x += barWidth;
      }
    };
    renderFrame();

    return () => {
      cancelAnimationFrame(animationFrameId);
      audioContext.close();
    };
  }, [audioStream, isAgent]);

  useEffect(() => {
    if (!isAgent || !isAnimating) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height } = canvas;
    const numBars = 16;
    const barWidth = width / numBars;

    let animationFrameId: number;
    let time = 0;

    const renderAgentFrame = () => {
        time += 0.05;
        animationFrameId = requestAnimationFrame(renderAgentFrame);

        ctx.clearRect(0, 0, width, height);
        let x = 0;
        for (let i = 0; i < numBars; i++) {
            const noise = (Math.sin(time + i * 0.5) + 1) / 2; // value between 0 and 1
            const barHeight = noise * height * 0.7 + height * 0.1; // Min height 10%, max 80%
            ctx.fillStyle = `hsla(217, 91%, ${60 + noise * 20}%, ${0.5 + noise * 0.5})`;
            ctx.fillRect(x, height - barHeight, barWidth - 1, barHeight);
            x += barWidth;
        }
    }
    renderAgentFrame();

    return () => cancelAnimationFrame(animationFrameId);

  }, [isAgent, isAnimating])

  return (
    <div className="flex flex-col items-center">
      <canvas ref={canvasRef} className="w-full h-12 rounded-lg bg-background/20" />
      <p className="text-xs text-muted-foreground mt-1">{label}</p>
    </div>
  );
}
