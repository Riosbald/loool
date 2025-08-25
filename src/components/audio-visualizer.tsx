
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
  const animationFrameId = useRef<number>();

  useEffect(() => {
    if (isAgent) {
      setIsAnimating(true);
      return () => {
        if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
      };
    }

    if (!audioStream) {
      setIsAnimating(false);
      return () => {
        if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
      };
    }

    setIsAnimating(true);
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(audioStream);
    source.connect(analyser);
    analyser.fftSize = 32;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const renderFrame = () => {
      animationFrameId.current = requestAnimationFrame(renderFrame);
      analyser.getByteFrequencyData(dataArray);

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      const barWidth = (width / bufferLength) * 1.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * height;
        const alpha = dataArray[i] / 255;
        
        ctx.fillStyle = `hsla(158, 91%, 39%, ${0.2 + alpha * 0.8})`;
        ctx.fillRect(x, height - barHeight, barWidth, barHeight);

        x += barWidth + 2;
      }
    };
    renderFrame();

    return () => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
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
    const barWidth = (width / numBars) * 0.7;
    let time = 0;

    const renderAgentFrame = () => {
        time += 0.05;
        animationFrameId.current = requestAnimationFrame(renderAgentFrame);

        ctx.clearRect(0, 0, width, height);
        let x = 0;
        for (let i = 0; i < numBars; i++) {
            const noise = (Math.sin(time + i * 0.5) + 1) / 2; // value between 0 and 1
            const barHeight = noise * height * 0.9 + height * 0.1; // Min height 10%, max 100%
            ctx.fillStyle = `hsla(217, 91%, 60%, ${0.5 + noise * 0.5})`;
            ctx.fillRect(x, height - barHeight, barWidth, barHeight);
            x += barWidth + 4; // bar width + gap
        }
    }
    renderAgentFrame();

    return () => {
       if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    }

  }, [isAgent, isAnimating])

  return (
    <div className="flex flex-col items-center w-full">
      <canvas ref={canvasRef} className="w-full h-16 rounded-lg" />
      {label && <p className="text-xs text-muted-foreground mt-1">{label}</p>}
    </div>
  );
}
