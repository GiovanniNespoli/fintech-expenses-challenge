import { LogOutIcon, Settings2Icon } from 'lucide-react';
import { ProfilePanel } from '@/components/pages/private/profile/ProfilePanel';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuthContext } from '@/contexts/AuthContext';
import { usePanel } from '@/hooks/ui/usePanel';
import { getInitials } from '@/lib/format';

export function UserMenu() {
  const { user, logout } = useAuthContext();
  const profile = usePanel();
  if (!user) return null;

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          aria-label={`Menu de ${user.name}`}
          className="group flex items-center gap-3 rounded-sm text-sm font-medium focus-ring"
        >
          <span className="max-w-50 truncate max-md:hidden">{user.name}</span>
          <Avatar className="transition-[scale] duration-300 ease-smooth group-hover:motion-safe:scale-106 max-md:size-8">
            <AvatarFallback className="max-md:text-xs">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={10} className="w-58">
          <DropdownMenuLabel className="flex flex-col gap-0.5 border-b pb-2.5">
            <span className="truncate text-[13px] font-medium text-foreground">
              {user.name}
            </span>
            <span className="truncate">{user.email}</span>
          </DropdownMenuLabel>
          <DropdownMenuItem onSelect={() => profile.show()}>
            <Settings2Icon />
            Configurações
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={logout}>
            <LogOutIcon />
            Sair
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ProfilePanel
        key={profile.key}
        user={user}
        open={profile.isOpen}
        onOpenChange={profile.setOpen}
      />
    </>
  );
}
