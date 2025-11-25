import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import { tokenManager } from './token-manager'
import { authService } from '@/infrastructure/api/services/auth.service'
import { User } from '@/domain/entities/user.entity'
import { UserDetailResource, parseUserDetailResource } from '@/domain/types/user.types'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  setUser: (user: User | null) => void
  logout: () => void
  refreshUser: () => Promise<void>
  // Expose additional user properties from UserDetailResource
  isManager: boolean
  hierarchyDepth: number
  subordinates: User[]
  stats: {
    visits_created: number
    visits_assigned: number
    visits_planned: number
    visits_closed: number
    reports_count: number
    follow_ups_count: number
    reminders_pending: number
    subordinates_count: number
  } | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const hasInitialized = useRef(false)

  const refreshUser = useCallback(async () => {
    const token = tokenManager.getToken()
    if (!token) {
      setUser(null)
      setIsLoading(false)
      return
    }

    try {
      const userData = await authService.getCurrentUser()
      // Parse UserDetailResource if it comes from /auth/me endpoint
      const parsedUser = userData.hierarchy_depth !== undefined 
        ? parseUserDetailResource(userData as UserDetailResource)
        : userData
      
      // Transform roles from string[] to Role[] if needed
      const roles = Array.isArray(parsedUser.roles) 
        ? parsedUser.roles.map((role: any) => {
            // If role is already an object, return it
            if (typeof role === 'object' && role !== null) {
              return role
            }
            // If role is a string, convert it to a Role object
            return {
              id: 0, // Temporary ID
              name: role,
              guard_name: 'web',
              created_at: null,
              updated_at: null,
              permissions: []
            }
          })
        : []

      // Transform permissions from string[] to Permission[] if needed
      const permissions = Array.isArray(parsedUser.permissions)
        ? parsedUser.permissions.map((permission: any) => {
            // If permission is already an object, return it
            if (typeof permission === 'object' && permission !== null) {
              return permission
            }
            // If permission is a string, convert it to a Permission object
            return {
              id: 0, // Temporary ID
              name: permission,
              display_name: permission,
              guard_name: 'web',
              parent_id: null,
              created_at: null,
              updated_at: null
            }
          })
        : []
      
      // Convert to User entity format
      const user: User = {
        id: parsedUser.id,
        name: parsedUser.name,
        email: parsedUser.email,
        email_verified_at: parsedUser.email_verified_at || null,
        manager_id: parsedUser.manager?.id || null,
        is_active: parsedUser.is_active,
        last_login_at: parsedUser.last_login_at || null,
        created_at: parsedUser.created_at || null,
        updated_at: parsedUser.updated_at || null,
        deleted_at: null,
        roles: roles,
        permissions: permissions,
        manager: parsedUser.manager || null,
        subordinates: parsedUser.subordinates || [],
        stats: parsedUser.stats ? {
          visits_count: parsedUser.stats.visits_created + parsedUser.stats.visits_assigned,
          reports_count: parsedUser.stats.reports_count,
          follow_ups_count: parsedUser.stats.follow_ups_count,
          subordinates_count: parsedUser.stats.subordinates_count,
        } : undefined,
        is_manager: parsedUser.is_manager || false,
        hierarchy_depth: parsedUser.hierarchy_depth || 0,
      }
      
      setUser(user)
    } catch (error) {
      // Si l'API échoue, on vide le token et on reste déconnecté
      tokenManager.clearToken()
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    tokenManager.clearToken()
    setUser(null)
  }, [])

  // Charger l'utilisateur si un token existe (une seule fois au démarrage)
  useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true
      refreshUser()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Compute derived values from user
  const isManager = user?.is_manager || false
  const hierarchyDepth = user?.hierarchy_depth || 0
  const subordinates = user?.subordinates || []
  const stats = user?.stats ? {
    visits_created: user.stats.visits_count,
    visits_assigned: 0, // Not available in simplified stats
    visits_planned: 0, // Not available in simplified stats
    visits_closed: 0, // Not available in simplified stats
    reports_count: user.stats.reports_count,
    follow_ups_count: user.stats.follow_ups_count,
    reminders_pending: 0, // Not available in simplified stats
    subordinates_count: user.stats.subordinates_count,
  } : null

  return (
    <AuthContext.Provider value={{ 
      user, 
      isLoading, 
      setUser, 
      logout, 
      refreshUser,
      isManager,
      hierarchyDepth,
      subordinates,
      stats,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
