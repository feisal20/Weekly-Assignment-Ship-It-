import type { ComponentType } from 'react';
import { CalendarDays, BookOpen, BriefcaseBusiness, ShoppingBag, ShieldAlert } from 'lucide-react';
import { EventsPage } from '../modules/events/EventsPage';
import { LearningPage } from '../modules/learning/LearningPage';
import { WorkPage } from '../modules/work/WorkPage';
import { MarketplacePage } from '../modules/marketplace/MarketplacePage';
import { SecurityPage } from '../modules/security/SecurityPage';

export interface PlatformModule {
  id: string; name: string; path: string; description?: string; enabled: boolean;
  navigationLabel?: string; icon?: ComponentType<{ size?: number }>;
  component?: ComponentType; requiresAuth?: boolean;
}
const configuredIds = import.meta.env.VITE_ENABLED_MODULES;
const enabledIds = configuredIds !== undefined
  ? configuredIds.split(',').map((value) => value.trim()).filter(Boolean)
  : (import.meta.env.VITE_FEATURE_EVENTS === 'false' ? [] : ['events']);
const definitions: Omit<PlatformModule,'enabled'>[] = [
  { id:'events', name:'Events', path:'/events', description:'Discover community events', navigationLabel:'Events', icon:CalendarDays, component:EventsPage, requiresAuth:true },
  { id:'learning', name:'Learning', path:'/learning', description:'Courses and verified skills', navigationLabel:'Learning', icon:BookOpen, component:LearningPage, requiresAuth:true },
  { id:'work', name:'Work', path:'/work', description:'Gigs matched to verified skills', navigationLabel:'Work', icon:BriefcaseBusiness, component:WorkPage, requiresAuth:true },
  { id:'marketplace', name:'Marketplace', path:'/marketplace', description:'Community products and payments', navigationLabel:'Marketplace', icon:ShoppingBag, component:MarketplacePage, requiresAuth:true },
  { id:'security', name:'Security', path:'/security', description:'Anonymous reporting and case status', navigationLabel:'Security', icon:ShieldAlert, component:SecurityPage, requiresAuth:false },
];
export const platformModules: PlatformModule[] = definitions.map((module) => ({...module,enabled:enabledIds.includes(module.id)}));
export function getEnabledModules(modules: PlatformModule[] = platformModules): PlatformModule[] { return modules.filter((module) => module.enabled); }
