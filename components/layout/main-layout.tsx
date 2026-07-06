'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAppStore } from '@/lib/store';
import { ROLE_PERMISSIONS } from '@/lib/types';
import { DynamicSidebar } from './dynamic-sidebar';
import { TopHeader } from './top-header';
import { cn } from '@/lib/utils';

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { currentUser, isAuthenticated, sidebarCollapsed, canAccessRoute, hydrateSession } = useAppStore();

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  // Auth protection and role-based access
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    if (currentUser) {
      // Check if current route is allowed for this role
      const isAllowed = canAccessRoute(pathname);

      if (!isAllowed && pathname !== '/unauthorized') {
        router.push('/unauthorized');
      }
    }
  }, [isAuthenticated, currentUser, pathname, router, canAccessRoute]);

  if (!isAuthenticated || !currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <DynamicSidebar />
      <TopHeader />
      <main
        className={cn(
          'pt-16 min-h-screen transition-all duration-300',
          sidebarCollapsed ? 'pr-20' : 'pr-72'
        )}
      >
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
