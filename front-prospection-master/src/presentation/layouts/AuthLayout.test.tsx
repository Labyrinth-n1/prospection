import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import { AuthLayout } from './AuthLayout';

/**
 * Feature: auth-pages-redesign, Property 2: Responsive Layout Integrity
 * 
 * Property: For any screen width, the authentication layout should maintain readability
 * with no content overflow or overlapping elements.
 * 
 * Validates: Requirements 2.1, 2.2, 2.3
 */
describe('AuthLayout - Property 2: Responsive Layout Integrity', () => {
  it('should maintain layout integrity across different viewport widths', () => {
    fc.assert(
      fc.property(
        // Generate random viewport widths from mobile to ultra-wide
        fc.integer({ min: 320, max: 2560 }),
        fc.integer({ min: 568, max: 1440 }),
        (width, height) => {
          // Set viewport size
          global.innerWidth = width;
          global.innerHeight = height;

          // Render the layout with sample content
          const { container } = render(
            <AuthLayout>
              <div data-testid="form-content">
                <h1>Test Form</h1>
                <input type="text" placeholder="Test Input" />
                <button>Submit</button>
              </div>
            </AuthLayout>
          );

          // Property 1: Container should not have horizontal overflow
          const mainContainer = container.firstChild as HTMLElement;
          expect(mainContainer).toBeInTheDocument();
          
          // Check that flex layout is applied via className
          const hasFlexClass = mainContainer.className.includes('flex');
          expect(hasFlexClass).toBe(true);
          
          // Property 2: Content should be contained within viewport
          // The layout should use flex-col on mobile and flex-row on desktop
          const hasFlexColumn = mainContainer.className.includes('flex-col');
          const hasFlexRow = mainContainer.className.includes('flex-row');
          
          // Should have one of the flex directions
          expect(hasFlexColumn || hasFlexRow).toBe(true);

          // Property 3: Form content should be accessible
          const formContent = container.querySelector('[data-testid="form-content"]');
          expect(formContent).toBeInTheDocument();
          
          // Property 4: On desktop (>= 1024px), branding section should be visible
          // On mobile (< 1024px), branding section should be hidden
          const brandingSection = container.querySelector('.lg\\:flex');
          if (width >= 1024) {
            // Desktop: branding section exists and has proper width constraint
            expect(brandingSection).toBeInTheDocument();
          } else {
            // Mobile: branding section should have hidden class
            if (brandingSection) {
              expect(brandingSection.className).toContain('hidden');
            }
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should properly stack layout on mobile viewports', () => {
    fc.assert(
      fc.property(
        // Generate mobile viewport widths (< 1024px)
        fc.integer({ min: 320, max: 1023 }),
        (width) => {
          global.innerWidth = width;

          const { container } = render(
            <AuthLayout>
              <div>Mobile Content</div>
            </AuthLayout>
          );

          // Property: On mobile, layout should stack vertically
          const mainContainer = container.firstChild as HTMLElement;
          
          // Should have flex-col class or column direction
          const hasVerticalLayout = mainContainer.className.includes('flex-col');
          expect(hasVerticalLayout).toBe(true);

          // Branding section should be hidden on mobile
          const brandingSection = container.querySelector('.lg\\:flex');
          if (brandingSection) {
            expect(brandingSection.className).toContain('hidden');
          }

          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should display two-column layout on desktop viewports', () => {
    fc.assert(
      fc.property(
        // Generate desktop viewport widths (>= 1024px)
        fc.integer({ min: 1024, max: 2560 }),
        (width) => {
          global.innerWidth = width;

          const { container } = render(
            <AuthLayout>
              <div>Desktop Content</div>
            </AuthLayout>
          );

          // Property: On desktop, layout should have two columns
          const mainContainer = container.firstChild as HTMLElement;
          
          // Should have flex-row class for desktop
          const hasHorizontalLayout = mainContainer.className.includes('lg:flex-row');
          expect(hasHorizontalLayout).toBe(true);

          // Branding section should exist
          const brandingSection = container.querySelector('.lg\\:flex');
          expect(brandingSection).toBeInTheDocument();

          // Form section should exist
          const formSection = container.querySelector('.lg\\:w-\\[60\\%\\]');
          expect(formSection).toBeInTheDocument();

          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should maintain proper width ratios on desktop (40% branding, 60% form)', () => {
    fc.assert(
      fc.property(
        // Generate desktop viewport widths
        fc.integer({ min: 1024, max: 2560 }),
        (width) => {
          global.innerWidth = width;

          const { container } = render(
            <AuthLayout showFeatures={true}>
              <div>Form Content</div>
            </AuthLayout>
          );

          // Property: Branding section should be 40% width on desktop
          const brandingSection = container.querySelector('.lg\\:w-\\[40\\%\\]');
          expect(brandingSection).toBeInTheDocument();

          // Property: Form section should be 60% width on desktop
          const formSection = container.querySelector('.lg\\:w-\\[60\\%\\]');
          expect(formSection).toBeInTheDocument();

          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should hide decorative elements on mobile as per requirement 2.3', () => {
    fc.assert(
      fc.property(
        // Generate mobile viewport widths
        fc.integer({ min: 320, max: 1023 }),
        (width) => {
          global.innerWidth = width;

          const { container } = render(
            <AuthLayout>
              <div>Content</div>
            </AuthLayout>
          );

          // Property: Decorative grid pattern should be hidden on mobile
          const decorativeGrid = container.querySelector('svg');
          if (decorativeGrid) {
            const parent = decorativeGrid.parentElement;
            // Should have hidden class on mobile
            expect(parent?.className).toContain('hidden');
            expect(parent?.className).toContain('lg:block');
          }

          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should render children content without overflow', () => {
    fc.assert(
      fc.property(
        // Generate random content strings
        fc.string({ minLength: 10, maxLength: 500 }),
        fc.integer({ min: 320, max: 2560 }),
        (content, width) => {
          global.innerWidth = width;

          const { container } = render(
            <AuthLayout>
              <div data-testid="child-content">{content}</div>
            </AuthLayout>
          );

          // Property: Children should be rendered and contained
          const childContent = container.querySelector('[data-testid="child-content"]');
          expect(childContent).toBeInTheDocument();
          expect(childContent?.textContent).toBe(content);

          // Content should be within a max-width container
          const formContainer = childContent?.parentElement;
          expect(formContainer).toBeInTheDocument();
          
          // Should have max-width styling
          const hasMaxWidth = formContainer?.style.maxWidth || 
                             formContainer?.className.includes('max-w');
          expect(hasMaxWidth).toBeTruthy();

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});

/**
 * Feature: auth-pages-redesign, Property 10: Brand Consistency
 * 
 * Property: For any authentication page, the VIGIPILOTE logo, name, and tagline
 * should be displayed with consistent styling.
 * 
 * Validates: Requirements 11.1, 11.2, 11.3
 */
describe('AuthLayout - Property 10: Brand Consistency', () => {
  it('should display VIGIPILOTE logo, name, and tagline consistently', () => {
    fc.assert(
      fc.property(
        // Generate random viewport widths (desktop only, as branding is hidden on mobile)
        fc.integer({ min: 1024, max: 2560 }),
        fc.boolean(), // showFeatures prop
        (width, showFeatures) => {
          global.innerWidth = width;

          const { container } = render(
            <AuthLayout showFeatures={showFeatures}>
              <div>Content</div>
            </AuthLayout>
          );

          // Property 1: Logo should be displayed with pulse animation
          const logoContainer = container.querySelector('.auth-pulse');
          expect(logoContainer).toBeInTheDocument();
          
          // Logo should contain the chart icon
          const logoIcon = logoContainer?.querySelector('.ki-chart-line-up-2');
          expect(logoIcon).toBeInTheDocument();

          // Property 2: VIGIPILOTE name should be displayed with brand typography
          const brandName = Array.from(container.querySelectorAll('h1'))
            .find(h1 => h1.textContent?.includes('VIGIPILOTE'));
          expect(brandName).toBeInTheDocument();
          expect(brandName?.textContent).toBe('VIGIPILOTE');
          
          // Should use brand font family
          const brandStyle = brandName?.style.fontFamily;
          expect(brandStyle).toContain('--auth-font-brand');

          // Property 3: Tagline should be displayed
          const tagline = Array.from(container.querySelectorAll('p'))
            .find(p => p.textContent?.includes('Gestion de Prospection Commerciale'));
          expect(tagline).toBeInTheDocument();
          expect(tagline?.textContent).toBe('Gestion de Prospection Commerciale');

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain consistent logo styling across renders', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1024, max: 2560 }),
        (width) => {
          global.innerWidth = width;

          const { container } = render(
            <AuthLayout>
              <div>Content</div>
            </AuthLayout>
          );

          // Property: Logo container should have consistent classes
          const logoContainer = container.querySelector('.auth-pulse');
          expect(logoContainer).toBeInTheDocument();
          
          // Should have rounded-full class for circular shape
          expect(logoContainer?.className).toContain('rounded-full');
          
          // Should have backdrop-blur for glassmorphism
          expect(logoContainer?.className).toContain('backdrop-blur');
          
          // Should have gradient background (updated design)
          expect(logoContainer?.className).toContain('bg-gradient-to-br');

          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should display brand name with consistent letter spacing', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1024, max: 2560 }),
        (width) => {
          global.innerWidth = width;

          const { container } = render(
            <AuthLayout>
              <div>Content</div>
            </AuthLayout>
          );

          // Property: Brand name should have tracking-wider class
          const brandName = Array.from(container.querySelectorAll('h1'))
            .find(h1 => h1.textContent?.includes('VIGIPILOTE'));
          
          expect(brandName).toBeInTheDocument();
          expect(brandName?.className).toContain('tracking-wider');
          
          // Should have letter spacing in style
          expect(brandName?.style.letterSpacing).toBe('0.1em');

          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should display three feature cards when showFeatures is true', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1024, max: 2560 }),
        (width) => {
          global.innerWidth = width;

          const { container } = render(
            <AuthLayout showFeatures={true}>
              <div>Content</div>
            </AuthLayout>
          );

          // Property: Should render exactly 3 feature cards
          const featureCards = container.querySelectorAll('.auth-fade-slide-up');
          expect(featureCards.length).toBe(3);

          // Each feature card should have proper structure
          featureCards.forEach((card) => {
            // Should have icon
            const icon = card.querySelector('.ki-duotone');
            expect(icon).toBeInTheDocument();
            
            // Should have title (h3)
            const title = card.querySelector('h3');
            expect(title).toBeInTheDocument();
            
            // Should have description (p)
            const description = card.querySelector('p');
            expect(description).toBeInTheDocument();
          });

          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should not display feature cards when showFeatures is false', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1024, max: 2560 }),
        (width) => {
          global.innerWidth = width;

          const { container } = render(
            <AuthLayout showFeatures={false}>
              <div>Content</div>
            </AuthLayout>
          );

          // Property: Should not render feature cards
          const featureCards = container.querySelectorAll('.auth-fade-slide-up');
          expect(featureCards.length).toBe(0);

          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should maintain brand consistency across different custom gradients', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1024, max: 2560 }),
        fc.oneof(
          fc.constant(undefined),
          fc.constant('linear-gradient(135deg, #667eea 0%, #764ba2 100%)'),
          fc.constant('linear-gradient(90deg, #0ea5e9 0%, #8b5cf6 100%)')
        ),
        (width, customGradient) => {
          global.innerWidth = width;

          const { container } = render(
            <AuthLayout customGradient={customGradient}>
              <div>Content</div>
            </AuthLayout>
          );

          // Property: Brand elements should be present regardless of gradient
          const logoContainer = container.querySelector('.auth-pulse');
          expect(logoContainer).toBeInTheDocument();

          const brandName = Array.from(container.querySelectorAll('h1'))
            .find(h1 => h1.textContent?.includes('VIGIPILOTE'));
          expect(brandName).toBeInTheDocument();

          const tagline = Array.from(container.querySelectorAll('p'))
            .find(p => p.textContent?.includes('Gestion de Prospection Commerciale'));
          expect(tagline).toBeInTheDocument();

          return true;
        }
      ),
      { numRuns: 50 }
    );
  });
});
