'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/lib/store';
import { ROLE_PERMISSIONS, UserRole } from '@/lib/types';
import {
  LayoutDashboard,
  Box,
  Network,
  FileText,
  Shield,
  ClipboardList,
  Settings,
  Users,
  Map,
  Sparkles,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Cpu,
  ListTodo,
  BarChart3,
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const navItems = [
  { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'asset_manager', 'operator', 'viewer'] as UserRole[] },
  { title: 'Assets', href: '/assets', icon: Box, roles: ['admin', 'asset_manager', 'operator', 'viewer'] as UserRole[] },
  { title: 'AI Models', href: '/ai-models', icon: Cpu, roles: ['admin', 'asset_manager'] as UserRole[] },
  { title: 'Relationships', href: '/relationships', icon: Network, roles: ['admin', 'asset_manager', 'operator'] as UserRole[] },
  { title: 'AI Suggestions', href: '/ai-suggestions', icon: Sparkles, roles: ['admin', 'asset_manager', 'operator'] as UserRole[] },
  { title: 'Documents', href: '/documents', icon: FileText, roles: ['admin', 'asset_manager', 'operator', 'viewer'] as UserRole[] },
  { title: 'GIS Map', href: '/gis-map', icon: Map, roles: ['admin', 'asset_manager'] as UserRole[] },
  { title: 'Dependencies', href: '/dependencies', icon: TrendingUp, roles: ['admin', 'asset_manager'] as UserRole[] },
  { title: 'Tasks', href: '/tasks', icon: ListTodo, roles: ['admin', 'asset_manager', 'operator'] as UserRole[] },
  { title: 'Analytics', href: '/analytics', icon: BarChart3, roles: ['admin', 'asset_manager', 'operator', 'viewer'] as UserRole[] },
  { title: 'Compliance', href: '/compliance', icon: Shield, roles: ['admin', 'asset_manager'] as UserRole[] },
  { title: 'Audit Logs', href: '/audit-logs', icon: ClipboardList, roles: ['admin'] as UserRole[] },
  { title: 'Users', href: '/users', icon: Users, roles: ['admin'] as UserRole[] },
  { title: 'Settings', href: '/settings', icon: Settings, roles: ['admin'] as UserRole[] },
];

export function DynamicSidebar() {
  const pathname = usePathname();
  const { currentUser, logout, sidebarCollapsed, toggleSidebar } = useAppStore();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [colorIndex, setColorIndex] = useState(0);

  // Dynamic color cycling using CSS animation instead of JS for smoother performance
  useEffect(() => {
    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setColorIndex((prev) => (prev + 1) % 8);
        setIsTransitioning(false);
      }, 300);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const filteredNavItems = navItems.filter((item) =>
    currentUser ? item.roles.includes(currentUser.role) : false
  );

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  if (!currentUser) return null;

  const roleLabel = ROLE_PERMISSIONS[currentUser.role]?.label || currentUser.role;

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          'fixed right-0 top-0 z-40 h-screen transition-all duration-500 ease-in-out sidebar-animated',
          sidebarCollapsed ? 'w-20' : 'w-72',
          isTransitioning && 'opacity-95'
        )}
      >
        {/* Animated overlay for smooth transitions */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-black/10 pointer-events-none" />
        
        {/* Animated particles/dots effect */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-white/20 rounded-full animate-pulse" />
          <div className="absolute top-1/2 right-1/4 w-1.5 h-1.5 bg-white/15 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
          <div className="absolute bottom-1/4 left-1/3 w-1 h-1 bg-white/25 rounded-full animate-pulse" style={{ animationDelay: '700ms' }} />
          <div className="absolute top-3/4 right-1/3 w-1.5 h-1.5 bg-white/10 rounded-full animate-pulse" style={{ animationDelay: '1000ms' }} />
        </div>

        <div className="relative flex flex-col h-full">
          {/* Header */}
          <div className={cn(
            'flex items-center gap-3 p-4 border-b border-white/10',
            sidebarCollapsed ? 'justify-center' : 'justify-between'
          )}>
            {!sidebarCollapsed && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <Cpu className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="font-bold text-white text-lg">AI Asset</h1>
                  <p className="text-xs text-white/70">Management</p>
                </div>
              </div>
            )}
            {sidebarCollapsed && (
              <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <Cpu className="w-6 h-6 text-white" />
              </div>
            )}
          </div>

          {/* Toggle Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="absolute -left-3 top-20 z-50 h-6 w-6 rounded-full border bg-background shadow-md hover:bg-muted"
          >
            {sidebarCollapsed ? (
              <ChevronLeft className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
            {filteredNavItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;

              const navLink = (
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
                    isActive
                      ? 'bg-white/20 text-white shadow-lg backdrop-blur-sm'
                      : 'text-white/70 hover:bg-white/10 hover:text-white',
                    sidebarCollapsed && 'justify-center px-2'
                  )}
                >
                  <Icon className={cn('flex-shrink-0', isActive ? 'w-5 h-5' : 'w-5 h-5')} />
                  {!sidebarCollapsed && (
                    <span className="font-medium text-sm">{item.title}</span>
                  )}
                </Link>
              );

              if (sidebarCollapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>{navLink}</TooltipTrigger>
                    <TooltipContent side="left" className="font-medium">
                      {item.title}
                    </TooltipContent>
                  </Tooltip>
                );
              }

              return <div key={item.href}>{navLink}</div>;
            })}
          </nav>

          {/* User Section */}
          <div className={cn(
            'p-4 border-t border-white/10',
            sidebarCollapsed ? 'flex flex-col items-center gap-2' : ''
          )}>
            <div className={cn(
              'flex items-center gap-3 mb-3',
              sidebarCollapsed && 'flex-col'
            )}>
              <Avatar className="h-10 w-10 border-2 border-white/30">
                <AvatarFallback className="bg-white/20 text-white font-semibold">
                  {currentUser.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              {!sidebarCollapsed && (
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white text-sm truncate">{currentUser.name}</p>
                  <p className="text-xs text-white/60 truncate">{roleLabel}</p>
                </div>
              )}
            </div>
            
            {sidebarCollapsed ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleLogout}
                    className="text-white/70 hover:text-white hover:bg-white/10"
                  >
                    <LogOut className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="left">Logout</TooltipContent>
              </Tooltip>
            ) : (
              <Button
                variant="ghost"
                onClick={handleLogout}
                className="w-full justify-start text-white/70 hover:text-white hover:bg-white/10"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            )}
          </div>
        </div>
      </aside>
    </TooltipProvider>
  );
}
