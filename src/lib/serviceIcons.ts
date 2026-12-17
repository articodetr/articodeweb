import {
  BarChart3,
  Bot,
  Brain,
  Cloud,
  Code2,
  Cpu,
  Database,
  Globe,
  GraduationCap,
  Headphones,
  Layers,
  LayoutDashboard,
  Lock,
  Megaphone,
  Palette,
  PenTool,
  Radio,
  Rocket,
  Search,
  Server,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Wifi,
  Workflow,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

/**
 * Icons a service can use. The database stores the name; the site and the
 * admin dashboard both resolve it here. Add an entry to offer a new icon.
 */
export const serviceIcons: Record<string, LucideIcon> = {
  Cpu,
  Smartphone,
  Globe,
  Radio,
  Search,
  Brain,
  Workflow,
  ShieldCheck,
  ShoppingBag,
  Bot,
  Cloud,
  Code2,
  Database,
  Server,
  Layers,
  LayoutDashboard,
  BarChart3,
  Lock,
  Wifi,
  Palette,
  PenTool,
  Megaphone,
  Rocket,
  Wrench,
  Headphones,
  GraduationCap,
  Sparkles,
};

export const serviceIconNames = Object.keys(serviceIcons);

export function serviceIcon(name: string): LucideIcon {
  return serviceIcons[name] ?? Sparkles;
}
