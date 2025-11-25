import { Bell, User, Shield, LogOut, Sun, Moon, Search, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toAbsoluteUrl } from "@/lib/helpers";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  AvatarIndicator,
  AvatarStatus,
} from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "next-themes";
import { Input, InputWrapper } from "@/components/ui/input";
import { useLayout } from "./context";
import { useAuth } from "@/infrastructure/auth";
import { useDueReminders } from "@/presentation/hooks/use-reminders";
import { useCan } from "@/presentation/hooks/use-can";

export function HeaderToolbar() {
  const { theme, setTheme } = useTheme();
  const { isMobile } = useLayout();
  const { user, logout, subordinates } = useAuth();
  const navigate = useNavigate();
  const { data: dueReminders = [] } = useDueReminders();
  const can = useCan();

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleInputChange = () => {};

  const dueRemindersCount = dueReminders.length;
  const userInitials = user?.name
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase() || 'U';

  return (
    <nav className="flex items-center gap-2.5">
      <InputWrapper className="w-full lg:w-55 hidden lg:inline-flex">
        <Search />
        <Input type="search" placeholder="Rechercher dans LeadPath" onChange={handleInputChange} />
      </InputWrapper>
      
      {isMobile ? (
        <Button variant="ghost" onClick={() => navigate('/clients')}>
          <Plus />
        </Button>
      ) : (
        <Button variant="ghost" onClick={() => navigate('/clients')}>
          <Plus /> New Client
        </Button>
      )}

      <div className="flex items-center gap-1">
        {/* Due Reminders Notification */}
        <Button 
          variant="ghost" 
          size="icon" 
          className="text-muted-foreground hover:text-foreground relative"
          onClick={() => navigate('/reminders')}
        >
          <Bell className="opacity-100"/>
          {dueRemindersCount > 0 && (
            <Badge 
              variant="destructive" 
              size="sm" 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {dueRemindersCount}
            </Badge>
          )}
        </Button>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger className="cursor-pointer">
          <Avatar className="size-7">
            <AvatarImage src={toAbsoluteUrl('/media/avatars/300-2.png')} alt={user?.name || 'User'} />
            <AvatarFallback>{userInitials}</AvatarFallback>
            <AvatarIndicator className="-end-2 -top-2">
              <AvatarStatus variant="online" className="size-2.5" />
            </AvatarIndicator>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" side="bottom" align="end" sideOffset={11}>
          {/* User Information Section */}
          <div className="flex items-center gap-3 px-3 py-2">
            <Avatar>
              <AvatarImage src={toAbsoluteUrl('/media/avatars/300-2.png')} alt={user?.name || 'User'} />
              <AvatarFallback>{userInitials}</AvatarFallback>
              <AvatarIndicator className="-end-1.5 -top-1.5">
                <AvatarStatus variant="online" className="size-2.5" />
              </AvatarIndicator>
            </Avatar>
            <div className="flex flex-col items-start">
              <span className="text-sm font-semibold text-foreground">{user?.name || 'User'}</span>
              <span className="text-xs text-muted-foreground">{user?.email || ''}</span>
            </div>
          </div>

          <DropdownMenuSeparator />

          {/* Settings */}
          <DropdownMenuItem onClick={() => navigate('/settings/profile')}>
            <User/>
            <span>Profile Settings</span>
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => navigate('/settings/security')}>
            <Shield/>
            <span>Security</span>
          </DropdownMenuItem>

          {/* My Team - Managers only */}
          {can.viewTeamData && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate('/users/team')}>
                <User/>
                <span>My Team</span>
                {subordinates.length > 0 && (
                  <Badge variant="secondary" size="sm" className="ml-auto">
                    {subordinates.length}
                  </Badge>
                )}
              </DropdownMenuItem>
            </>
          )}

          <DropdownMenuSeparator />

          {/* Theme Toggle */}
          <DropdownMenuItem onClick={toggleTheme}>
            {theme === "light" ? <Moon className="size-4" /> : <Sun className="size-4" />}
            <span>{theme === "light" ? "Dark mode" : "Light mode"}</span>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {/* Logout */}
          <DropdownMenuItem onClick={handleLogout}>
            <LogOut/>
            <span>Sign out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
}
