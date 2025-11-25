import React from 'react';

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  delay?: number;
}

/**
 * FeatureCard Component
 * 
 * Display key features in the branding section of auth pages.
 * Features fade-in and slide-up entrance animation with staggered delays.
 * 
 * @param icon - Icon element to display
 * @param title - Feature title
 * @param description - Feature description
 * @param delay - Animation delay in milliseconds (for staggering)
 */
export const FeatureCard: React.FC<FeatureCardProps> = ({
  icon,
  title,
  description,
  delay = 0,
}) => {
  return (
    <div
      className="auth-fade-slide-up group flex items-start gap-4 rounded-xl bg-white/5 p-4 backdrop-blur-sm border border-white/10 transition-all duration-150 hover:bg-white/10 hover:border-white/20 hover:shadow-lg hover:shadow-white/10 hover:-translate-y-1"
      style={{
        animationDelay: `${delay}ms`,
      }}
    >
      {/* Icon */}
      <div className="flex-shrink-0 rounded-lg bg-gradient-to-br from-white/20 to-white/5 p-3 text-white transition-transform duration-150 group-hover:scale-110 group-hover:rotate-3">
        {icon}
      </div>

      {/* Content */}
      <div className="flex-1">
        <h3 className="mb-1 text-lg font-semibold text-white transition-colors duration-150 group-hover:text-white">{title}</h3>
        <p className="text-sm text-white/70 transition-colors duration-150 group-hover:text-white/90">{description}</p>
      </div>
    </div>
  );
};
