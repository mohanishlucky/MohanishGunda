import React from 'react';
import {
  Cpu,
  Globe,
  Terminal,
  Layers,
  Radio,
  Wrench,
  Code2,
  GitBranch,
  Sparkles,
  Link2,
  Network,
  Bot,
  Database,
  ShieldCheck,
  Braces,
  Zap,
} from 'lucide-react';

export const TechBadgeIcon: React.FC<{ brandKey: string }> = ({ brandKey }) => {
  switch (brandKey) {
    case 'js':
      return (
        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] bg-[#f7df1e] font-mono text-[8px] font-bold text-black">
          JS
        </span>
      );
    case 'ts':
      return (
        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] bg-[#3178c6] font-mono text-[8px] font-bold text-white">
          TS
        </span>
      );
    case 'cpp':
      return (
        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] bg-[#00599c] font-mono text-[7px] font-bold text-white">
          C+
        </span>
      );
    case 'c':
      return (
        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] bg-[#2563eb] font-mono text-[8px] font-bold text-white">
          C
        </span>
      );
    case 'python':
      return (
        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] bg-[#3776ab] font-mono text-[8px] font-bold text-[#ffd343]">
          Py
        </span>
      );
    case 'java':
      return (
        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] bg-[#ea580c] font-mono text-[8px] font-bold text-white">
          Jv
        </span>
      );
    case 'react':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#61dafb]" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
          <ellipse cx="12" cy="12" rx="10" ry="4" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
        </svg>
      );
    case 'nextjs':
      return (
        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white font-mono text-[9px] font-bold text-black">
          N
        </span>
      );
    case 'tailwind':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#38bdf8]" fill="currentColor">
          <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C13.39 10.83 14.5 12 17 12c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.17 14.5 6 12 6zm-5 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C8.39 16.83 9.5 18 12 18c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.17 9.5 12 7 12z" />
        </svg>
      );
    case 'gsap':
      return <Zap className="h-3.5 w-3.5 shrink-0 text-[#88ce02]" />;
    case 'framer':
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-white" fill="currentColor">
          <path d="M4 2h16v7h-8L4 2zm0 7h8l8 7H4V9zm0 7h8v6l-8-6z" />
        </svg>
      );
    case 'nodejs':
      return (
        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border border-[#68a063]/60 bg-[#68a063]/15 font-mono text-[8px] font-bold text-[#68a063]">
          JS
        </span>
      );
    case 'express':
      return <span className="font-mono text-[10px] font-semibold text-neutral-300">ex</span>;
    case 'rest':
      return <Braces className="h-3.5 w-3.5 shrink-0 text-neutral-300" />;
    case 'socketio':
      return (
        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-white/60 font-mono text-[8px] font-bold text-white">
          ⚡
        </span>
      );
    case 'jwt':
      return <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#fb015b]" />;
    case 'passport':
      return <Code2 className="h-3.5 w-3.5 shrink-0 text-[#34e27a]" />;
    case 'google':
      return (
        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white font-sans text-[10px] font-bold text-[#4285f4]">
          G
        </span>
      );
    case 'mongodb':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#10aa50]" fill="currentColor">
          <path d="M12 2C9.5 6.2 7 9.5 7 13.5c0 3.2 2 5.6 4.4 6.3L12 22l.6-2.2c2.4-.7 4.4-3.1 4.4-6.3C17 9.5 14.5 6.2 12 2z" />
        </svg>
      );
    case 'mongoose':
      return <Database className="h-3.5 w-3.5 shrink-0 text-[#880000]" />;
    case 'docker':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#2496ed]" fill="currentColor">
          <path d="M4 13h3v-3H4v3zm4 0h3v-3H8v3zm4 0h3v-3h-3v3zm-4-4h3V6H8v3zm4 0h3V6h-3v3zm8.2 2.4c-.6-.4-1.7-.5-2.6-.3-.2-1-.9-1.9-1.8-2.4l-.4-.2-.2.4c-.4.9-.5 2.1-.1 3-.4.2-1 .4-1.8.4H2.3l-.1.6c-.2 2.3.5 4.7 2 6.3 1.4 1.5 3.6 2.3 6.2 2.3 4.8 0 8.6-2.3 10.4-6.4.8 0 2.3 0 3.1-1.5l.2-.4-.9-.8z" />
        </svg>
      );
    case 'aws':
      return (
        <span className="font-mono text-[9px] font-bold tracking-tight text-[#ff9900]">
          aws
        </span>
      );
    case 'git':
      return <GitBranch className="h-3.5 w-3.5 shrink-0 text-[#f05032]" />;
    case 'github':
      return <GitBranch className="h-3.5 w-3.5 shrink-0 text-white" />;
    case 'vercel':
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-white" fill="currentColor">
          <polygon points="12,4 22,20 2,20" />
        </svg>
      );
    case 'openai':
      return <Sparkles className="h-3.5 w-3.5 shrink-0 text-neutral-200" />;
    case 'gemini':
      return <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#60a5fa]" />;
    case 'langchain':
      return <Link2 className="h-3.5 w-3.5 shrink-0 text-neutral-200" />;
    case 'langgraph':
      return <Network className="h-3.5 w-3.5 shrink-0 text-neutral-200" />;
    case 'mistral':
      return <Code2 className="h-3.5 w-3.5 shrink-0 text-[#f97316]" />;
    case 'agents':
      return <Bot className="h-3.5 w-3.5 shrink-0 text-neutral-200" />;
    case 'rag':
      return <Database className="h-3.5 w-3.5 shrink-0 text-neutral-200" />;
    case 'linux':
      return <Terminal className="h-3.5 w-3.5 shrink-0 text-neutral-300" />;
    case 'globe':
      return <Globe className="h-3.5 w-3.5 shrink-0 text-neutral-300" />;
    case 'layers':
      return <Layers className="h-3.5 w-3.5 shrink-0 text-neutral-300" />;
    case 'radio':
      return <Radio className="h-3.5 w-3.5 shrink-0 text-neutral-300" />;
    case 'wrench':
      return <Wrench className="h-3.5 w-3.5 shrink-0 text-neutral-300" />;
    case 'code':
      return <Code2 className="h-3.5 w-3.5 shrink-0 text-neutral-300" />;
    default:
      return <Cpu className="h-3.5 w-3.5 shrink-0 text-neutral-300" />;
  }
};
