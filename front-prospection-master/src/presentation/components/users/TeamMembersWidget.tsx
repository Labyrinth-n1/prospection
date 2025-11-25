/**
 * Team Members Widget Component
 * Dashboard widget displaying team members for managers
 */

import { useNavigate } from 'react-router-dom';
import { useUserTeam } from '@/presentation/hooks/use-users';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserStatusBadge } from './UserStatusBadge';
import { Users, ArrowRight, Loader2, AlertCircle, Mail } from 'lucide-react';

interface TeamMembersWidgetProps {
  className?: string;
  maxMembers?: number;
}

export function TeamMembersWidget({ className, maxMembers = 5 }: TeamMembersWidgetProps) {
  const navigate = useNavigate();
  const { data: team, isLoading, isError } = useUserTeam();

  const handleViewAll = () => {
    navigate('/users/team');
  };

  const handleViewMember = (userId: number) => {
    navigate(`/users/${userId}`);
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="size-5" />
            Mon Équipe
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isError || !team || team.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="size-5" />
            Mon Équipe
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <AlertCircle className="size-8 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">
              {isError ? 'Erreur de chargement' : 'Aucun membre d\'équipe'}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const displayedMembers = team.slice(0, maxMembers);
  const remainingCount = team.length - maxMembers;

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="size-5" />
            Mon Équipe
          </CardTitle>
          <span className="text-sm text-muted-foreground">
            {team.length} membre{team.length > 1 ? 's' : ''}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {/* Team Members List */}
          {displayedMembers.map((member) => (
            <div
              key={member.id}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
              onClick={() => handleViewMember(parseInt(member.id))}
            >
              {/* Avatar */}
              <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-semibold text-primary">
                  {member.name.charAt(0).toUpperCase()}
                </span>
              </div>

              {/* Member Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium truncate">{member.name}</p>
                  <UserStatusBadge isActive={member.is_active === 'true'} showIcon={false} />
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Mail className="size-3" />
                  <span className="truncate">{member.email}</span>
                </div>
              </div>

              {/* Role Badge */}
              {member.role && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                  {member.role}
                </span>
              )}
            </div>
          ))}

          {/* Show More Button */}
          {remainingCount > 0 && (
            <div className="pt-2 border-t">
              <Button
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={handleViewAll}
              >
                Voir {remainingCount} membre{remainingCount > 1 ? 's' : ''} de plus
                <ArrowRight className="size-4 ml-2" />
              </Button>
            </div>
          )}

          {/* View All Button */}
          {team.length > 0 && remainingCount <= 0 && (
            <div className="pt-2 border-t">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={handleViewAll}
              >
                Voir toute l'équipe
                <ArrowRight className="size-4 ml-2" />
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
