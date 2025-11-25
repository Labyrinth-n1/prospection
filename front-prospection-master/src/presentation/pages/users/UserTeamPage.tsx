/**
 * User Team Page
 * Page for displaying team members for managers
 */

import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserTeam } from '@/presentation/hooks/use-users';
import { useAuth } from '@/infrastructure/auth/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Search,
  Loader2,
  Users as UsersIcon,
  TrendingUp,
  CheckCircle,
  Clock,
  Eye,
} from 'lucide-react';
import { parseUserListResource } from '@/domain/types/user.types';

export function UserTeamPage() {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  const { data: teamMembers, isLoading, isError, error } = useUserTeam();

  // Parse team members
  const parsedTeamMembers = useMemo(() => {
    if (!teamMembers) return [];
    return teamMembers.map(parseUserListResource);
  }, [teamMembers]);

  // Filter team members based on search
  const filteredMembers = useMemo(() => {
    if (!searchQuery) return parsedTeamMembers;
    const query = searchQuery.toLowerCase();
    return parsedTeamMembers.filter(
      (member) =>
        member.name.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query)
    );
  }, [parsedTeamMembers, searchQuery]);

  // Calculate team statistics
  const teamStats = useMemo(() => {
    const total = parsedTeamMembers.length;
    const active = parsedTeamMembers.filter((m) => m.is_active).length;
    const inactive = total - active;

    return {
      total,
      active,
      inactive,
    };
  }, [parsedTeamMembers]);

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center text-red-500">
          Erreur: {error?.message || 'Une erreur est survenue'}
        </div>
      </div>
    );
  }

  // Check if user is a manager
  const isManager = currentUser?.roles?.some((role) => role.name === 'manager' || role.name === 'admin');

  if (!isManager) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-muted-foreground">
              <UsersIcon className="size-12 mx-auto mb-4 text-muted-foreground/50" />
              <p className="text-lg font-medium">Accès réservé aux managers</p>
              <p className="text-sm mt-2">
                Vous devez avoir le rôle de manager pour accéder à cette page.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Mon Équipe</h1>
          <p className="text-muted-foreground mt-1">
            Gérez et suivez les membres de votre équipe
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Membres</p>
                <p className="text-2xl font-bold">{teamStats.total}</p>
              </div>
              <UsersIcon className="size-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Actifs</p>
                <p className="text-2xl font-bold text-green-600">{teamStats.active}</p>
              </div>
              <div className="size-8 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="size-4 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Inactifs</p>
                <p className="text-2xl font-bold text-red-600">{teamStats.inactive}</p>
              </div>
              <div className="size-8 rounded-full bg-red-100 flex items-center justify-center">
                <Clock className="size-4 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par nom ou email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Team Members Table */}
      <Card>
        <CardHeader>
          <CardTitle>Membres de l'équipe</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {filteredMembers.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <UsersIcon className="size-12 mx-auto mb-4 text-muted-foreground/50" />
              <p className="text-lg font-medium">
                {searchQuery ? 'Aucun membre trouvé' : 'Aucun membre dans votre équipe'}
              </p>
              <p className="text-sm mt-2">
                {searchQuery
                  ? 'Essayez de modifier votre recherche'
                  : 'Les membres de votre équipe apparaîtront ici'}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Rôle</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMembers.map((member) => (
                  <TableRow key={member.id} className="cursor-pointer hover:bg-muted/50">
                    <TableCell className="font-medium">{member.name}</TableCell>
                    <TableCell>{member.email}</TableCell>
                    <TableCell>
                      <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                        {member.role}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          member.is_active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {member.is_active ? 'Actif' : 'Inactif'}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/users/${member.id}`)}
                        title="Voir détails"
                      >
                        <Eye className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Team Performance Summary */}
      {filteredMembers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="size-5" />
              Résumé de l'équipe
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Membres actifs</span>
                <span className="text-sm font-medium">
                  {teamStats.active} / {teamStats.total}
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full transition-all"
                  style={{
                    width: `${teamStats.total > 0 ? (teamStats.active / teamStats.total) * 100 : 0}%`,
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {teamStats.total > 0
                  ? `${Math.round((teamStats.active / teamStats.total) * 100)}% de votre équipe est active`
                  : 'Aucun membre dans votre équipe'}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
