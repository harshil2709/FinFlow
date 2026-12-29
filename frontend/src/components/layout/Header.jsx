import { Database, LogOut, Menu, Moon, Settings, Sun, Trash2, User } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTheme } from '@/components/common/useTheme';

export default function Header({
  title, currentUser, showDemoButton, onLoadDemo, onSignIn, onOpenSidebar,
  menuOpen, onMenuOpenChange, onProfile, onSettings, onDeleteAccount, onLogout,
}) {
  const [theme, toggleTheme] = useTheme();
  const initial = currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U';

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur sm:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenSidebar} aria-label="Open navigation">
        <Menu />
      </Button>
      <p className="truncate text-sm text-muted-foreground">
        <span className="hidden sm:inline">FinFlow / </span>
        <span className="font-medium text-foreground">{title}</span>
      </p>

      <div className="ml-auto flex items-center gap-2">
        {showDemoButton && (
          <Button variant="outline" size="sm" onClick={onLoadDemo} title="Load Demo Data">
            <Database />
            <span className="hidden sm:inline">Load Demo Data</span>
          </Button>
        )}

        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme" title="Toggle theme">
          {theme === 'dark' ? <Sun /> : <Moon />}
        </Button>

        {currentUser ? (
          <DropdownMenu open={menuOpen} onOpenChange={onMenuOpenChange}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="gap-2 px-1.5" aria-label="Account menu">
                <Avatar className="size-7">
                  <AvatarFallback className="bg-primary text-xs text-primary-foreground">{initial}</AvatarFallback>
                </Avatar>
                <span className="hidden max-w-32 truncate sm:inline">{currentUser.name || 'User'}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="font-normal">
                <p className="truncate text-sm font-medium">{currentUser.name}</p>
                <p className="truncate text-xs text-muted-foreground">{currentUser.email}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={onProfile}><User /> My Profile</DropdownMenuItem>
              <DropdownMenuItem onSelect={onSettings}><Settings /> Account Settings</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={onDeleteAccount}><Trash2 /> Delete All Data</DropdownMenuItem>
              <DropdownMenuItem onSelect={onLogout}><LogOut /> Log Out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button size="sm" onClick={onSignIn}>
            <User />
            <span>Sign In<span className="hidden sm:inline"> / Register</span></span>
          </Button>
        )}
      </div>
    </header>
  );
}
