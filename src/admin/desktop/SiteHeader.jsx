import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

export function SiteHeader({ title, loading, onRefresh, children }) {
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/85 backdrop-blur-md md:rounded-t-xl">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ms-1" />
        <Separator orientation="vertical" className="mx-2 h-4" />
        <h1 className="text-base font-semibold">{title}</h1>
        <div className="ms-auto flex items-center gap-2">
          {children}
          <Button variant="ghost" size="icon" onClick={onRefresh} disabled={loading} aria-label="تحديث">
            <RefreshCw className={cn(loading && 'animate-spin')} />
          </Button>
        </div>
      </div>
    </header>
  );
}
