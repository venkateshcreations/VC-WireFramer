import {
  ArrowRight,
  BarChart3,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Clock,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Folder,
  Globe,
  Grid3X3,
  Heart,
  Home,
  Image as ImageIcon,
  List,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Monitor,
  MoreHorizontal,
  Phone,
  PieChart,
  Play,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShoppingCart,
  SlidersHorizontal,
  Smartphone,
  Star,
  Tablet,
  Trash2,
  TrendingUp,
  Upload,
  UserPlus,
  UserRound,
  X,
  type LucideIcon
} from 'lucide-react';
import { FONT_UI, PLACEHOLDER } from '../../constants';
import type { WFElement } from '../../types';
import { measureLine, wrapText } from '../../lib/text';

export function pString(el: WFElement, key: string, fallback = ''): string {
  const value = el.props[key];
  return typeof value === 'string' ? value : fallback;
}

export function pNumber(el: WFElement, key: string, fallback = 0): number {
  const value = el.props[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export function pBool(el: WFElement, key: string, fallback = false): boolean {
  const value = el.props[key];
  return typeof value === 'boolean' ? value : fallback;
}

export function pLines(el: WFElement, key: string, fallback: string[] = []): string[] {
  const value = el.props[key];
  if (typeof value === 'string') {
    return value
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }
  return fallback;
}

export function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export interface TextBlockProps {
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  fontSize: number;
  fontFamily: string;
  fontWeight?: number;
  fontStyle?: 'normal' | 'italic';
  color: string;
  align?: 'left' | 'center' | 'right';
  lineHeight?: number;
  letterSpacing?: number;
  vAlign?: 'top' | 'middle' | 'bottom';
  padding?: number;
  maxLines?: number;
  opacity?: number;
}

export function TextBlock({
  x,
  y,
  w,
  h,
  text,
  fontSize,
  fontFamily,
  fontWeight = 400,
  fontStyle = 'normal',
  color,
  align = 'left',
  lineHeight = 1.3,
  letterSpacing = 0,
  vAlign = 'top',
  padding = 0,
  maxLines,
  opacity = 1
}: TextBlockProps) {
  const availableWidth = Math.max(1, w - padding * 2);
  const lines = wrapText(text, {
    maxWidth: availableWidth,
    fontSize,
    fontFamily,
    fontWeight,
    fontStyle,
    letterSpacing,
    maxLines
  });
  if (!lines.length) return null;
  const totalHeight = lines.length * fontSize * lineHeight;
  let startY = y + padding + fontSize * 0.84;
  if (vAlign === 'middle') startY = y + (h - totalHeight) / 2 + fontSize * 0.84;
  if (vAlign === 'bottom') startY = y + h - padding - totalHeight + fontSize * 0.84;
  let anchorX = x + padding;
  let textAnchor: 'start' | 'middle' | 'end' = 'start';
  if (align === 'center') {
    anchorX = x + w / 2;
    textAnchor = 'middle';
  } else if (align === 'right') {
    anchorX = x + w - padding;
    textAnchor = 'end';
  }
  return (
    <text
      fontFamily={fontFamily}
      fontSize={fontSize}
      fontWeight={fontWeight}
      fontStyle={fontStyle}
      fill={color}
      textAnchor={textAnchor}
      letterSpacing={letterSpacing || undefined}
      opacity={opacity}
      xmlSpace="preserve"
    >
      {lines.map((line, index) => (
        <tspan key={index} x={anchorX} y={startY + index * fontSize * lineHeight}>
          {line.length ? line : '\u00a0'}
        </tspan>
      ))}
    </text>
  );
}

export function linesWidth(text: string, fontSize: number, fontFamily: string, maxWidth: number): boolean {
  return measureLine(text, fontSize, fontFamily) > maxWidth;
}

export interface BoxProps {
  x?: number;
  y?: number;
  w: number;
  h: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  radius?: number;
  dash?: string;
  opacity?: number;
  strokeDasharray?: string;
}

export function Box({
  x = 0,
  y = 0,
  w,
  h,
  fill = '#ffffff',
  stroke = '#2b2d33',
  strokeWidth = 1.5,
  radius = 4,
  opacity = 1,
  strokeDasharray
}: BoxProps) {
  return (
    <rect
      x={x}
      y={y}
      width={Math.max(0, w)}
      height={Math.max(0, h)}
      rx={Math.min(radius, Math.min(w, h) / 2)}
      fill={fill === 'transparent' ? 'none' : fill}
      stroke={strokeWidth > 0 ? stroke : 'none'}
      strokeWidth={strokeWidth > 0 ? strokeWidth : 0}
      strokeLinejoin="round"
      opacity={opacity}
      strokeDasharray={strokeDasharray}
    />
  );
}

export function Line({
  x1,
  y1,
  x2,
  y2,
  stroke = '#2b2d33',
  strokeWidth = 1.5,
  dash,
  opacity = 1
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke?: string;
  strokeWidth?: number;
  dash?: string;
  opacity?: number;
}) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeDasharray={dash}
      opacity={opacity}
    />
  );
}

export function Chevron({ x, y, size = 5, direction = 'down', color = '#2b2d33' }: {
  x: number;
  y: number;
  size?: number;
  direction?: 'down' | 'up' | 'left' | 'right';
  color?: string;
}) {
  let points = `${x - size} ${y - size / 2} ${x} ${y + size / 2} ${x + size} ${y - size / 2}`;
  if (direction === 'up') points = `${x - size} ${y + size / 2} ${x} ${y - size / 2} ${x + size} ${y + size / 2}`;
  if (direction === 'left') points = `${x + size / 2} ${y - size} ${x - size / 2} ${y} ${x + size / 2} ${y + size}`;
  if (direction === 'right') points = `${x - size / 2} ${y - size} ${x + size / 2} ${y} ${x - size / 2} ${y + size}`;
  return <polyline points={points} fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />;
}

export function CheckGlyph({ x, y, size = 8, color = '#2b2d33', weight = 2 }: { x: number; y: number; size?: number; color?: string; weight?: number }) {
  return (
    <polyline
      points={`${x - size * 0.6} ${y} ${x - size * 0.15} ${y + size * 0.5} ${x + size * 0.65} ${y - size * 0.55}`}
      fill="none"
      stroke={color}
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

export function Dots({ x, y, color = '#2b2d33', gap = 5 }: { x: number; y: number; color?: string; gap?: number }) {
  return (
    <g fill={color}>
      <circle cx={x} cy={y} r={1.5} />
      <circle cx={x + gap} cy={y} r={1.5} />
      <circle cx={x + gap * 2} cy={y} r={1.5} />
    </g>
  );
}

export function PhotoGlyph({ x, y, w, h, color = '#9aa0a8', strokeWidth = 1.4 }: { x: number; y: number; w: number; h: number; color?: string; strokeWidth?: number }) {
  const size = Math.min(w, h) * 0.45;
  const cx = x + w / 2;
  const cy = y + h / 2;
  return (
    <g stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <rect x={cx - size / 2} y={cy - size / 2 + size * 0.1} width={size} height={size * 0.8} rx={2} />
      <circle cx={cx - size * 0.22} cy={cy - size * 0.15} r={size * 0.09} />
      <path d={`M ${cx - size / 2 + 2} ${cy + size / 2} L ${cx - size * 0.1} ${cy + size * 0.02} L ${cx + size * 0.12} ${cy + size * 0.22} L ${cx + size * 0.24} ${cy + size * 0.08} L ${cx + size / 2 - 2} ${cy + size / 2}`} />
    </g>
  );
}

export function PersonGlyph({ cx, cy, r, color = '#9aa0a8', strokeWidth = 1.4 }: { cx: number; cy: number; r: number; color?: string; strokeWidth?: number }) {
  return (
    <g stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round">
      <circle cx={cx} cy={cy - r * 0.28} r={r * 0.32} />
      <path d={`M ${cx - r * 0.5} ${cy + r * 0.55} C ${cx - r * 0.5} ${cy + r * 0.05}, ${cx + r * 0.5} ${cy + r * 0.05}, ${cx + r * 0.5} ${cy + r * 0.55}`} />
    </g>
  );
}

export function PlayGlyph({ cx, cy, r, color = '#2b2d33' }: { cx: number; cy: number; r: number; color?: string }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={1.4} />
      <polygon points={`${cx - r * 0.25},${cy - r * 0.35} ${cx + r * 0.42},${cy} ${cx - r * 0.25},${cy + r * 0.35}`} fill={color} />
    </g>
  );
}

export function StarGlyph({ cx, cy, r, filled, color = '#2b2d33' }: { cx: number; cy: number; r: number; filled: boolean; color?: string }) {
  const points: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? r : r * 0.45;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    points.push(`${cx + Math.cos(angle) * radius},${cy + Math.sin(angle) * radius}`);
  }
  return <polygon points={points.join(' ')} fill={filled ? color : 'none'} stroke={color} strokeWidth={1.2} strokeLinejoin="round" />;
}

export function SearchGlyph({ x, y, size = 12, color = '#8a9099' }: { x: number; y: number; size?: number; color?: string }) {
  return (
    <g stroke={color} strokeWidth={1.4} fill="none" strokeLinecap="round">
      <circle cx={x} cy={y} r={size * 0.32} />
      <line x1={x + size * 0.24} y1={y + size * 0.24} x2={x + size * 0.48} y2={y + size * 0.48} />
    </g>
  );
}

export const ICON_LIBRARY: Record<string, LucideIcon> = {
  user: UserRound,
  mail: Mail,
  search: Search,
  settings: Settings,
  home: Home,
  image: ImageIcon,
  file: FileText,
  play: Play,
  star: Star,
  heart: Heart,
  bell: Bell,
  calendar: Calendar,
  cart: ShoppingCart,
  check: Check,
  arrow: ArrowRight,
  more: MoreHorizontal,
  trash: Trash2,
  plus: Plus,
  download: Download,
  upload: Upload,
  chevronDown: ChevronDown,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  close: X,
  menu: Menu,
  lock: Lock,
  eye: Eye,
  eyeOff: EyeOff,
  folder: Folder,
  card: CreditCard,
  message: MessageSquare,
  trend: TrendingUp,
  bars: BarChart3,
  pie: PieChart,
  grid: Grid3X3,
  list: List,
  pin: MapPin,
  phone: Phone,
  mobile: Smartphone,
  desktop: Monitor,
  tablet: Tablet,
  globe: Globe,
  cloud: Cloud,
  clock: Clock,
  filter: Filter,
  sliders: SlidersHorizontal,
  refresh: RefreshCw,
  logout: LogOut,
  userPlus: UserPlus
};

export const ICON_OPTIONS = Object.keys(ICON_LIBRARY).map((key) => ({
  value: key,
  label: key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())
}));

export function IconGlyph({
  name,
  x,
  y,
  size,
  color = '#2b2d33',
  strokeWidth = 1.7
}: {
  name: string;
  x: number;
  y: number;
  size: number;
  color?: string;
  strokeWidth?: number;
}) {
  const Icon = ICON_LIBRARY[name] ?? ImageIcon;
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 24 24" overflow="visible">
      <Icon x={0} y={0} width={24} height={24} color={color} strokeWidth={strokeWidth} absoluteStrokeWidth />
    </svg>
  );
}

export function PlaceholderLines({
  x,
  y,
  w,
  count,
  gap = 10,
  color = PLACEHOLDER,
  strokeWidth = 1.6,
  lastRatio = 0.62
}: {
  x: number;
  y: number;
  w: number;
  count: number;
  gap?: number;
  color?: string;
  strokeWidth?: number;
  lastRatio?: number;
}) {
  return (
    <g stroke={color} strokeWidth={strokeWidth} strokeLinecap="round">
      {Array.from({ length: count }, (_, i) => (
        <line
          key={i}
          x1={x}
          y1={y + i * gap}
          x2={x + (i === count - 1 ? w * lastRatio : w)}
          y2={y + i * gap}
        />
      ))}
    </g>
  );
}

export function Spinner({ cx, cy, r, color = '#2b2d33' }: { cx: number; cy: number; r: number; color?: string }) {
  return (
    <path
      d={`M ${cx - r} ${cy} A ${r} ${r} 0 1 1 ${cx} ${cy - r}`}
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
  );
}

export function ChipLabel({
  x,
  y,
  text,
  fontSize = 11,
  color = '#4b5563',
  fill = '#f1f3f5',
  paddingX = 7,
  height = 18
}: {
  x: number;
  y: number;
  text: string;
  fontSize?: number;
  color?: string;
  fill?: string;
  paddingX?: number;
  height?: number;
}) {
  const width = measureLine(text, fontSize, FONT_UI) + paddingX * 2;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx={height / 2} fill={fill} />
      <text
        x={x + paddingX}
        y={y + height / 2 + fontSize * 0.36}
        fontFamily={FONT_UI}
        fontSize={fontSize}
        fill={color}
      >
        {text}
      </text>
    </g>
  );
}
