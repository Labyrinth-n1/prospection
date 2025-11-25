import { ReactNode } from 'react'
import { AnimatedBackground } from '@/presentation/components/auth/AnimatedBackground'
import { FeatureCard } from '@/presentation/components/auth/FeatureCard'

interface AuthLayoutProps {
  children: ReactNode
  showFeatures?: boolean
  customGradient?: string
}

export const AuthLayout = ({ 
  children, 
  showFeatures = true,
  customGradient 
}: AuthLayoutProps) => {
  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row">
      {/* Left Side - Branding Section (40% on desktop) */}
      <div className="relative hidden lg:flex lg:w-[40%] lg:min-h-screen flex-col items-center justify-center overflow-hidden">
        {/* Animated Background */}
        <AnimatedBackground 
          gradient={customGradient}
          showParticles={false}
        />

        {/* Content Container */}
        <div className="relative z-10 flex flex-col items-center justify-center px-8 py-16 w-full max-w-xl h-full">
          {/* Logo with Pulse Animation */}
          <div className="mb-12 text-center auth-fade-in">
            <div className="auth-pulse mb-6 inline-flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-white/30 to-white/10 backdrop-blur-sm shadow-lg shadow-white/20 border border-white/20">
              <i className="ki-duotone ki-chart-line-up-2 text-6xl text-white drop-shadow-lg">
                <span className="path1"></span>
                <span className="path2"></span>
              </i>
            </div>
            <h1 
              className="mb-4 text-6xl font-bold tracking-wider text-white drop-shadow-2xl"
              style={{ 
                fontFamily: 'var(--auth-font-brand)', 
                letterSpacing: '0.1em',
                textShadow: '0 0 40px rgba(255, 255, 255, 0.3)'
              }}
            >
              LeadPath
            </h1>
            <p className="text-xl font-semibold text-white/90 drop-shadow-lg">
              Gestion de Prospection Commerciale
            </p>
          </div>

          {/* Feature Cards */}
          {showFeatures && (
            <div className="w-full space-y-4">
              <FeatureCard
                icon={
                  <i className="ki-duotone ki-shield-tick text-2xl">
                    <span className="path1"></span>
                    <span className="path2"></span>
                  </i>
                }
                title="Sécurisé et Fiable"
                description="Protection avancée de vos données"
                delay={100}
              />
              <FeatureCard
                icon={
                  <i className="ki-duotone ki-graph-up text-2xl">
                    <span className="path1"></span>
                    <span className="path2"></span>
                  </i>
                }
                title="Suivi en Temps Réel"
                description="Tableaux de bord interactifs"
                delay={200}
              />
              <FeatureCard
                icon={
                  <i className="ki-duotone ki-people text-2xl">
                    <span className="path1"></span>
                    <span className="path2"></span>
                  </i>
                }
                title="Collaboration d'Équipe"
                description="Travaillez ensemble efficacement"
                delay={300}
              />
            </div>
          )}
        </div>

        {/* Decorative Grid Pattern - Hidden on mobile */}
        <div 
          className="absolute inset-0 opacity-10 hidden lg:block" 
          style={{ zIndex: 1 }}
          aria-hidden="true"
        >
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="auth-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#auth-grid)" />
          </svg>
        </div>
      </div>

      {/* Right Side - Form Section (60% on desktop) */}
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-body lg:w-[60%] px-5 py-10">
        <div className="w-full" style={{ maxWidth: 'var(--auth-form-max-width)' }}>
          {children}
        </div>
      </div>
    </div>
  )
}
