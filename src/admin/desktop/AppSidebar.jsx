import { ExternalLink, Fingerprint, LogOut, Moon, MoreVertical, Plus, Sun } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { AdminAvatar } from '../shared/AdminAvatar';
import { NAV_ITEMS } from '../lib/nav';

export function AppSidebar({ view, onNavigate, counts, user, theme, toggleTheme, onLogout, onAddPasskey, onNewProject, ...props }) {
  const name = user.display_name || user.email || 'المدير';

  return (
    <Sidebar side="right" collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild className="data-[slot=sidebar-menu-button]:!p-1.5">
              <a href="/" aria-label="العودة إلى الموقع">
                <img src="/black-circle.svg" alt="" className="h-5 w-5 invert" />
                <span className="text-base font-semibold text-white">لوحة التحكم</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent className="flex flex-col gap-2">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="مشروع جديد"
                  onClick={onNewProject}
                  className="min-w-8 bg-sidebar-primary font-medium text-sidebar-primary-foreground duration-200 ease-linear hover:bg-sidebar-primary/90 hover:text-sidebar-primary-foreground active:bg-sidebar-primary/90 active:text-sidebar-primary-foreground"
                >
                  <Plus />
                  <span>مشروع جديد</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>مساحة العمل</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => (
                <SidebarMenuItem key={item.key}>
                  <SidebarMenuButton
                    tooltip={item.label}
                    isActive={view === item.key}
                    onClick={() => onNavigate(item.key)}
                  >
                    <item.icon strokeWidth={view === item.key ? 2.3 : 1.8} />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                  {counts[item.key] ? (
                    <SidebarMenuBadge className={item.key === 'messages' ? 'rounded-full bg-ios-tint px-1.5 text-white peer-hover/menu-button:text-white peer-data-[active=true]/menu-button:text-white' : undefined}>
                      {counts[item.key]}
                    </SidebarMenuBadge>
                  ) : null}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={toggleTheme}>
                  {theme === 'dark' ? <Sun /> : <Moon />}
                  <span>{theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <a href="/" target="_blank" rel="noreferrer">
                    <ExternalLink />
                    <span>فتح الموقع</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
                  <AdminAvatar className="h-8 w-8" />
                  <div className="grid flex-1 text-start text-sm leading-tight">
                    <span className="truncate font-medium text-sidebar-accent-foreground">{name}</span>
                    <span className="truncate text-xs text-sidebar-foreground/70" dir="ltr">{user.email}</span>
                  </div>
                  <MoreVertical className="ms-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg" side="top" align="end" sideOffset={4}>
                <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-2 px-1 py-1.5 text-start text-sm">
                    <AdminAvatar className="h-8 w-8" />
                    <div className="grid flex-1 leading-tight">
                      <span className="truncate font-medium">{name}</span>
                      <span className="truncate text-xs text-muted-foreground" dir="ltr">{user.email}</span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={toggleTheme}>
                  {theme === 'dark' ? <Sun /> : <Moon />}
                  {theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
                </DropdownMenuItem>
                {onAddPasskey && (
                  <DropdownMenuItem onSelect={onAddPasskey}>
                    <Fingerprint />
                    إضافة مفتاح مرور (Passkey)
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={onLogout} className="text-destructive focus:text-destructive">
                  <LogOut className="rtl:rotate-180" />
                  تسجيل الخروج
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
