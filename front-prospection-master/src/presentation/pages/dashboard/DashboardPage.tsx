/**
 * DashboardPage Component
 * Main dashboard page displaying statistics, charts, and recent activities
 */

import { useState, useEffect } from 'react'
import { useDashboard } from '@/presentation/hooks/use-dashboard'
import { useAuth } from '@/infrastructure/auth/AuthContext'
import { ActivityFeed } from '@/presentation/components/dashboard/ActivityFeed'
import { DueRemindersWidget } from '@/presentation/components/dashboard/DueRemindersWidget'
import { UpcomingActionsWidget } from '@/presentation/components/dashboard/UpcomingActionsWidget'
import { UpcomingVisitsCalendar } from '@/presentation/components/dashboard/UpcomingVisitsCalendar'
import { QuickAccessWidget } from '@/presentation/components/dashboard/QuickAccessWidget'
import { TeamMembersWidget } from '@/presentation/components/users/TeamMembersWidget'
import {
  RiUserLine,
  RiCalendarLine,
  RiCheckboxCircleLine,
  RiBellLine,
} from '@remixicon/react'

export const DashboardPage = () => {
  const { data: dashboardData, isLoading, error } = useDashboard()
  const { isManager } = useAuth()
  
  // Progressive loading to avoid rate limiting
  const [showWidgets, setShowWidgets] = useState(false)
  
  useEffect(() => {
    // Delay widget loading by 500ms to avoid simultaneous requests
    const timer = setTimeout(() => setShowWidgets(true), 500)
    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Tableau de bord</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm animate-pulse"
            >
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Tableau de bord</h1>
        <div className="rounded-lg border border-red-200 bg-red-50 p-6">
          <p className="text-red-600">Impossible de charger les données du tableau de bord. Veuillez réessayer plus tard.</p>
        </div>
      </div>
    )
  }

  if (!dashboardData) {
    return null
  }

  const { 
    client_stats = { total: 0, prospects: 0, active: 0 }, 
    visit_stats = { total: 0, planned: 0, completed: 0 }, 
    follow_up_stats = { total: 0, pending: 0, completed: 0 }, 
    reminder_stats = { total: 0, due: 0, upcoming: 0 }, 
    recent_activities = [] 
  } = dashboardData

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Compact Premium Header */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 shadow-2xl">
          <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,transparent,black)]"></div>
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-1 tracking-tight">
                Tableau de bord
              </h1>
              <p className="text-blue-100">
                {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-3">
              <div className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
                <p className="text-xs text-blue-100">Total Clients</p>
                <p className="text-2xl font-bold text-white">{client_stats?.total ?? 0}</p>
              </div>
              <div className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
                <p className="text-xs text-blue-100">Visites ce mois</p>
                <p className="text-2xl font-bold text-white">{visit_stats?.total ?? 0}</p>
              </div>
            </div>
          </div>
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl"></div>
        </div>

        {/* Compact Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="group relative overflow-hidden rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-blue-100 dark:border-slate-800 p-4 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10 flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-md">
                <RiUserLine className="size-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                  {client_stats?.total ?? 0}
                </p>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate">Clients</p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500">
                <span className="font-semibold text-blue-600">{client_stats?.prospects ?? 0}</span> prospects • 
                <span className="font-semibold text-green-600 ml-1">{client_stats?.active ?? 0}</span> actifs
              </p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-green-100 dark:border-slate-800 p-4 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10 flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-md">
                <RiCalendarLine className="size-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-2xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
                  {visit_stats?.total ?? 0}
                </p>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate">Visites</p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500">
                <span className="font-semibold text-blue-600">{visit_stats?.planned ?? 0}</span> planifiées • 
                <span className="font-semibold text-green-600 ml-1">{visit_stats?.completed ?? 0}</span> terminées
              </p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-purple-100 dark:border-slate-800 p-4 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10 flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-md">
                <RiCheckboxCircleLine className="size-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-700 bg-clip-text text-transparent">
                  {follow_up_stats?.total ?? 0}
                </p>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate">Actions</p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500">
                <span className="font-semibold text-orange-600">{follow_up_stats?.pending ?? 0}</span> en attente • 
                <span className="font-semibold text-green-600 ml-1">{follow_up_stats?.completed ?? 0}</span> faites
              </p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-orange-100 dark:border-slate-800 p-4 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10 flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                <RiBellLine className="size-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent">
                  {reminder_stats?.total ?? 0}
                </p>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate">Rappels</p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500">
                <span className="font-semibold text-red-600">{reminder_stats?.due ?? 0}</span> à traiter • 
                <span className="font-semibold text-blue-600 ml-1">{reminder_stats?.upcoming ?? 0}</span> à venir
              </p>
            </div>
          </div>
        </div>

        {/* Quick Access Widget */}
        <QuickAccessWidget />

        {/* Main Content - Priority Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {/* Priority 1: Calendrier des visites - Plus grand */}
          <div className="lg:col-span-2 xl:col-span-2 space-y-4">
            {/* Calendar des visites */}
            {showWidgets && <UpcomingVisitsCalendar />}
            
            {/* Recent Activities */}
            <ActivityFeed activities={recent_activities} />
          </div>

          {/* Priority 2: Actions et Rappels */}
          <div className="space-y-4">
            {/* Actions à venir - Priorité haute */}
            {showWidgets && <UpcomingActionsWidget showViewAll />}
            
            {/* Rappels à traiter */}
            {showWidgets && <DueRemindersWidget />}
            
            {/* Team Members Widget - Only for managers */}
            {showWidgets && isManager && <TeamMembersWidget />}
          </div>
        </div>
      </div>
    </div>
  )
}
