import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Calendar, 
  CheckCircle, 
  Bell, 
  Building2, 
  BarChart3,
  UserPlus,
  CalendarPlus,
  Shield
} from 'lucide-react';
import { useCan } from '@/presentation/hooks/use-can';

export function QuickAccessWidget() {
  const navigate = useNavigate();
  const can = useCan();

  const quickActions = [
    {
      icon: Building2,
      label: 'Client',
      path: '/clients',
      gradient: 'from-blue-500 to-blue-600',
      show: can.createClient,
    },
    {
      icon: CalendarPlus,
      label: 'Visite',
      path: '/visits',
      gradient: 'from-green-500 to-green-600',
      show: can.createVisit,
    },
    {
      icon: CheckCircle,
      label: 'Action',
      path: '/follow-ups',
      gradient: 'from-purple-500 to-purple-600',
      show: can.createFollowUp,
    },
    {
      icon: Bell,
      label: 'Rappel',
      path: '/reminders',
      gradient: 'from-orange-500 to-orange-600',
      show: can.createReminder,
    },
  ];

  const quickNav = [
    {
      icon: Users,
      label: 'Clients',
      path: '/clients',
      gradient: 'from-indigo-500 to-indigo-600',
      show: true,
    },
    {
      icon: Calendar,
      label: 'Calendrier',
      path: '/visits/calendar',
      gradient: 'from-teal-500 to-teal-600',
      show: true,
    },
    {
      icon: UserPlus,
      label: 'Utilisateurs',
      path: '/users',
      gradient: 'from-pink-500 to-pink-600',
      show: can.viewUser,
    },
    {
      icon: BarChart3,
      label: 'Stats',
      path: '/users/stats',
      gradient: 'from-cyan-500 to-cyan-600',
      show: can.viewUser,
    },
    {
      icon: Shield,
      label: 'Rôles',
      path: '/settings/roles',
      gradient: 'from-red-500 to-red-600',
      show: can.manageRoles,
    },
  ];

  const visibleActions = quickActions.filter(link => link.show);
  const visibleNav = quickNav.filter(link => link.show);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Actions Rapides */}
      <div className="relative overflow-hidden rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200 dark:border-slate-800 shadow-lg">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <div className="p-1.5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg">
              <UserPlus className="size-4 text-white" />
            </div>
            Actions Rapides
          </h3>
        </div>
        <div className="p-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {visibleActions.map((link, index) => (
              <button
                key={index}
                onClick={() => navigate(link.path)}
                className="group relative overflow-hidden rounded-lg p-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-200 hover:scale-105 hover:shadow-md"
              >
                <div className="flex flex-col items-center gap-2">
                  <div className={`p-2.5 bg-gradient-to-br ${link.gradient} rounded-lg shadow-md group-hover:shadow-lg transition-shadow`}>
                    <link.icon className="size-5 text-white" />
                  </div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {link.label}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation Rapide */}
      <div className="relative overflow-hidden rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200 dark:border-slate-800 shadow-lg">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <div className="p-1.5 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg">
              <BarChart3 className="size-4 text-white" />
            </div>
            Navigation Rapide
          </h3>
        </div>
        <div className="p-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {visibleNav.map((link, index) => (
              <button
                key={index}
                onClick={() => navigate(link.path)}
                className="group relative overflow-hidden rounded-lg p-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-200 hover:scale-105 hover:shadow-md"
              >
                <div className="flex flex-col items-center gap-2">
                  <div className={`p-2.5 bg-gradient-to-br ${link.gradient} rounded-lg shadow-md group-hover:shadow-lg transition-shadow`}>
                    <link.icon className="size-5 text-white" />
                  </div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {link.label}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
