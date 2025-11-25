import React from 'react';

interface AnimatedBackgroundProps {
  gradient?: string;
  showParticles?: boolean;
  animationSpeed?: number;
}

/**
 * AnimatedBackground Component
 * 
 * Provides an animated gradient background with optional floating particles.
 * Used as the backdrop for authentication pages.
 * 
 * @param gradient - Custom gradient CSS string (optional)
 * @param showParticles - Whether to display floating SVG particles (default: false)
 * @param animationSpeed - Animation duration in seconds (default: 15)
 */
export const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({
  gradient,
  showParticles = false,
  animationSpeed = 15,
}) => {
  const customStyle = gradient
    ? {
        background: gradient,
        backgroundSize: '200% 200%',
        animationDuration: `${animationSpeed}s`,
      }
    : {
        animationDuration: `${animationSpeed}s`,
      };

  return (
    <div className="fixed inset-0 z-0 overflow-hidden">
      {/* Animated Gradient Background */}
      <div
        className="auth-gradient-bg absolute inset-0"
        style={customStyle}
        aria-hidden="true"
      />

      {/* Radial Gradient Overlay for depth */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at 30% 50%, rgba(139, 92, 246, 0.3) 0%, transparent 50%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at 70% 80%, rgba(14, 165, 233, 0.2) 0%, transparent 50%)',
        }}
        aria-hidden="true"
      />

      {/* Optional Floating Particles */}
      {showParticles && (
        <svg
          className="absolute inset-0 h-full w-full"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="particle-gradient">
              <stop offset="0%" stopColor="rgba(255, 255, 255, 0.3)" />
              <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
            </radialGradient>
          </defs>

          {/* Particle 1 */}
          <circle cx="10%" cy="20%" r="2" fill="url(#particle-gradient)">
            <animate
              attributeName="cy"
              values="20%;80%;20%"
              dur="20s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0.3;0.6;0.3"
              dur="20s"
              repeatCount="indefinite"
            />
          </circle>

          {/* Particle 2 */}
          <circle cx="85%" cy="30%" r="3" fill="url(#particle-gradient)">
            <animate
              attributeName="cy"
              values="30%;70%;30%"
              dur="25s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0.2;0.5;0.2"
              dur="25s"
              repeatCount="indefinite"
            />
          </circle>

          {/* Particle 3 */}
          <circle cx="50%" cy="60%" r="2.5" fill="url(#particle-gradient)">
            <animate
              attributeName="cy"
              values="60%;15%;60%"
              dur="30s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0.4;0.7;0.4"
              dur="30s"
              repeatCount="indefinite"
            />
          </circle>

          {/* Particle 4 */}
          <circle cx="20%" cy="75%" r="1.5" fill="url(#particle-gradient)">
            <animate
              attributeName="cy"
              values="75%;25%;75%"
              dur="22s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0.3;0.6;0.3"
              dur="22s"
              repeatCount="indefinite"
            />
          </circle>

          {/* Particle 5 */}
          <circle cx="70%" cy="50%" r="2" fill="url(#particle-gradient)">
            <animate
              attributeName="cy"
              values="50%;90%;50%"
              dur="28s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0.2;0.5;0.2"
              dur="28s"
              repeatCount="indefinite"
            />
          </circle>
        </svg>
      )}

      {/* Decorative Grid Pattern Overlay */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
        }}
        aria-hidden="true"
      />
    </div>
  );
};
