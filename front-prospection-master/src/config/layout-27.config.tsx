import { MenuConfig } from "@/config/types";
import {
  LayoutDashboard,
  Users,
  Calendar,
  CheckCircle,
  Bell,
  Settings,
  UserCircle,
  Shield,
  Building2,
  MapPin,
} from 'lucide-react';

export const MENU_SIDEBAR_MAIN: MenuConfig = [
  {
    icon: LayoutDashboard,
    title: 'Tableau de bord',
    path: '/dashboard',
  },
  {
    icon: Building2,
    title: 'Clients',
    path: '/clients',
  },
  {
    icon: Calendar,
    title: 'Visites',
    path: '/visits',
  },
  {
    icon: CheckCircle,
    title: 'Actions de suivi',
    path: '/follow-ups',
  },
  {
    icon: Bell,
    title: 'Rappels',
    path: '/reminders',
  },
  {
    icon: Users,
    title: 'Utilisateurs',
    path: '/users',
  },
  {
    icon: Settings,
    title: 'Paramètres',
    path: '/settings',
  },
];

export const MENU_SIDEBAR: MenuConfig = [
  {
    title: 'Vue d\'ensemble',
    children: [
      {
        title: 'Tableau de bord',
        path: '/dashboard',
        icon: LayoutDashboard
      },
    ],
  },
  {
    title: 'Prospection',
    children: [
      {
        title: 'Tous les clients',
        path: '/clients',
        icon: Building2
      },
      {
        title: 'Prospects',
        path: '/clients?status=PROSPECT',
        icon: Users
      },
      {
        title: 'Clients actifs',
        path: '/clients?status=ACTIVE',
        icon: CheckCircle
      },
    ],
  },
  {
    title: 'Planification',
    children: [
      {
        title: 'Calendrier',
        path: '/visits/calendar',
        icon: Calendar
      },
      {
        title: 'Visites',
        path: '/visits',
        icon: MapPin
      },
      {
        title: 'Rappels',
        path: '/reminders',
        icon: Bell
      },
    ],
  },
  {
    title: 'Suivi',
    children: [
      {
        title: 'Actions à faire',
        path: '/follow-ups',
        icon: CheckCircle
      },
    ],
  },
  {
    title: 'Équipe',
    children: [
      {
        title: 'Mon Équipe',
        path: '/users/team',
        icon: Users,
        permission: 'view-team-data'
      },
      {
        title: 'Tous les utilisateurs',
        path: '/users',
        icon: Users,
        // Accessible à tous les utilisateurs authentifiés
      },
    ],
  },
  {
    title: 'Configuration',
    children: [
      {
        title: 'Mon profil',
        path: '/settings/profile',
        icon: UserCircle
      },
      {
        title: 'Sécurité',
        path: '/settings/security',
        icon: Shield
      },
      {
        title: 'Rôles & Permissions',
        path: '/settings/roles',
        icon: Shield,
        permission: 'users.manage-roles'
      },
    ],
  }
];
