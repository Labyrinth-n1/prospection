/**
 * User Statistics Page
 * Page for displaying aggregated user statistics and performance metrics
 */

import { useState } from 'react';
import { useUserStats, useUsers } from '@/presentation/hooks/use-users';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Users, UserCheck, UserX, Shield, TrendingUp, Activity } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export function UserStatsPage() {
  const { data: stats, isLoading: statsLoading } = useUserStats();
  const { data: usersData, isLoading: usersLoading } = useUsers({
    per_page: 100,
    include: 'stats',
  });

  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');

  const isLoading = statsLoading || usersLoading;

  // Prepare role distribution data
  const roleDistributionData = stats
    ? [
        { name: 'Managers', value: stats.managers_count, color: COLORS[0] },
        { name: 'Agents', value: stats.agents_count, color: COLORS[1] },
        { name: 'Admins', value: stats.admins_count, color: COLORS[2] },
      ]
    : [];

  // Prepare user activity data (top 10 users by visits)
  const userActivityData = usersData?.data
    ? usersData.data
        .filter((user) => user.stats)
        .sort((a, b) => (b.stats?.visits_count || 0) - (a.stats?.visits_count || 0))
        .slice(0, 10)
        .map((user) => ({
          name: user.name,
          visites: user.stats?.visits_count || 0,
          rapports: user.stats?.reports_count || 0,
          followUps: user.stats?.follow_ups_count || 0,
        }))
    : [];

  // Prepare status distribution data
  const statusDistributionData = stats
    ? [
        { name: 'Actifs', value: stats.active_users, color: COLORS[1] },
        { name: 'Inactifs', value: stats.inactive_users, color: COLORS[3] },
      ]
    : [];

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Statistiques Utilisateurs</h1>
          <p className="text-muted-foreground mt-1">
            Vue d'ensemble des performances et de l'activité des utilisateurs
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={selectedPeriod === 'week' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setSelectedPeriod('week')}
          >
            Semaine
          </Button>
          <Button
            variant={selectedPeriod === 'month' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setSelectedPeriod('month')}
          >
            Mois
          </Button>
          <Button
            variant={selectedPeriod === 'year' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setSelectedPeriod('year')}
          >
            Année
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Utilisateurs</p>
                  <p className="text-3xl font-bold">{stats.total_users}</p>
                </div>
                <Users className="size-10 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Utilisateurs Actifs</p>
                  <p className="text-3xl font-bold text-green-600">{stats.active_users}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {((stats.active_users / stats.total_users) * 100).toFixed(1)}% du total
                  </p>
                </div>
                <UserCheck className="size-10 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Utilisateurs Inactifs</p>
                  <p className="text-3xl font-bold text-red-600">{stats.inactive_users}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {((stats.inactive_users / stats.total_users) * 100).toFixed(1)}% du total
                  </p>
                </div>
                <UserX className="size-10 text-red-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Managers</p>
                  <p className="text-3xl font-bold text-blue-600">{stats.managers_count}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stats.agents_count} agents
                  </p>
                </div>
                <Shield className="size-10 text-blue-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Role Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Distribution des Rôles</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={roleDistributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {roleDistributionData.map((entry) => (
                    <Cell key={`cell-${entry.name}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Statut des Utilisateurs</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusDistributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusDistributionData.map((entry) => (
                    <Cell key={`cell-${entry.name}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* User Activity Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="size-5" />
            Top 10 Utilisateurs par Activité
          </CardTitle>
        </CardHeader>
        <CardContent>
          {userActivityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={userActivityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="visites" fill={COLORS[0]} name="Visites" />
                <Bar dataKey="rapports" fill={COLORS[1]} name="Rapports" />
                <Bar dataKey="followUps" fill={COLORS[2]} name="Follow-ups" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Activity className="size-12 mx-auto mb-2 opacity-50" />
              <p>Aucune donnée d'activité disponible</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Performance Comparison Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="size-5" />
            Comparaison des Performances
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Utilisateur</th>
                  <th className="text-right py-3 px-4">Visites</th>
                  <th className="text-right py-3 px-4">Rapports</th>
                  <th className="text-right py-3 px-4">Follow-ups</th>
                  <th className="text-right py-3 px-4">Subordonnés</th>
                </tr>
              </thead>
              <tbody>
                {usersData?.data
                  .filter((user) => user.stats)
                  .sort((a, b) => (b.stats?.visits_count || 0) - (a.stats?.visits_count || 0))
                  .slice(0, 15)
                  .map((user) => (
                    <tr key={user.id} className="border-b hover:bg-muted/50">
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-sm text-muted-foreground">{user.email}</div>
                        </div>
                      </td>
                      <td className="text-right py-3 px-4">{user.stats?.visits_count || 0}</td>
                      <td className="text-right py-3 px-4">{user.stats?.reports_count || 0}</td>
                      <td className="text-right py-3 px-4">
                        {user.stats?.follow_ups_count || 0}
                      </td>
                      <td className="text-right py-3 px-4">
                        {user.stats?.subordinates_count || 0}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
