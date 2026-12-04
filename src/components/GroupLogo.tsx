import React, { useState } from 'react';
import {
  Bot,
  Code2,
  Cpu,
  Figma as FigmaIcon,
  Layers,
  Mail,
  Scissors,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';

export const ICON_OPTIONS = [
  { key: 'chatgpt', label: 'ChatGPT / AI Chat' },
  { key: 'gemini', label: 'Gemini / Spark' },
  { key: 'figma', label: 'Figma / Design' },
  { key: 'capcut', label: 'CapCut / Video' },
  { key: 'claude', label: 'Claude / Writing' },
  { key: 'cursor', label: 'Cursor / Code IDE' },
  { key: 'codex', label: 'API / Terminal' },
  { key: 'mailbox', label: 'Mail Box' },
  { key: 'layers', label: 'Suite / Layers' },
  { key: 'shield', label: 'Security / VPN' },
  { key: 'tool', label: 'General Tool' },
] as const;

interface GroupLogoProps {
  name: string;
  iconKey: string;
  logoUrl?: string;
  accentColor?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export const GroupLogo: React.FC<GroupLogoProps> = ({
  name,
  iconKey,
  logoUrl,
  accentColor = '#3B82F6',
  size = 'md',
}) => {
  const [imgError, setImgError] = useState(false);

  const dimensions =
    size === 'xs'
      ? 'w-5 h-5 rounded-md'
      : size === 'sm'
        ? 'w-9 h-9 rounded-lg'
        : size === 'lg'
          ? 'w-14 h-14 rounded-xl'
          : 'w-11 h-11 rounded-xl';

  const iconSize =
    size === 'xs'
      ? 'w-3 h-3'
      : size === 'sm'
        ? 'w-4 h-4'
        : size === 'lg'
          ? 'w-7 h-7'
          : 'w-5 h-5';

  if (logoUrl && logoUrl.trim() !== '' && !imgError) {
    return (
      <div
        className={`${dimensions} shrink-0 overflow-hidden bg-zinc-900 border border-white/10 flex items-center justify-center`}
      >
        <img
          src={logoUrl}
          alt={`${name} logo`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const renderGlyph = () => {
    switch (iconKey) {
      case 'chatgpt':
        return <Bot className={iconSize} style={{ color: accentColor }} />;
      case 'gemini':
        return <Sparkles className={iconSize} style={{ color: accentColor }} />;
      case 'figma':
        return <FigmaIcon className={iconSize} style={{ color: accentColor }} />;
      case 'capcut':
        return <Scissors className={iconSize} style={{ color: accentColor }} />;
      case 'claude':
        return <Cpu className={iconSize} style={{ color: accentColor }} />;
      case 'cursor':
        return <Code2 className={iconSize} style={{ color: accentColor }} />;
      case 'codex':
        return <Terminal className={iconSize} style={{ color: accentColor }} />;
      case 'mailbox':
        return <Mail className={iconSize} style={{ color: accentColor }} />;
      case 'layers':
        return <Layers className={iconSize} style={{ color: accentColor }} />;
      case 'shield':
        return <ShieldCheck className={iconSize} style={{ color: accentColor }} />;
      default:
        return <Wrench className={iconSize} style={{ color: accentColor }} />;
    }
  };

  return (
    <div
      className={`${dimensions} shrink-0 flex items-center justify-center border border-white/10`}
      style={{
        backgroundColor: `${accentColor}16`,
      }}
      aria-hidden="true"
    >
      {renderGlyph()}
    </div>
  );
};
