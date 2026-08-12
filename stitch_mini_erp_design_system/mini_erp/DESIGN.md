---
name: MINI ERP
colors:
  surface: '#fcf8ff'
  surface-dim: '#dcd8e5'
  surface-bright: '#fcf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f2ff'
  surface-container: '#f0ecf9'
  surface-container-high: '#eae6f4'
  surface-container-highest: '#e4e1ee'
  on-surface: '#1b1b24'
  on-surface-variant: '#464555'
  inverse-surface: '#302f39'
  inverse-on-surface: '#f3effc'
  outline: '#777587'
  outline-variant: '#c7c4d8'
  surface-tint: '#4d44e3'
  primary: '#3525cd'
  on-primary: '#ffffff'
  primary-container: '#4f46e5'
  on-primary-container: '#dad7ff'
  inverse-primary: '#c3c0ff'
  secondary: '#505f76'
  on-secondary: '#ffffff'
  secondary-container: '#d0e1fb'
  on-secondary-container: '#54647a'
  tertiary: '#7e3000'
  on-tertiary: '#ffffff'
  tertiary-container: '#a44100'
  on-tertiary-container: '#ffd2be'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#d3e4fe'
  secondary-fixed-dim: '#b7c8e1'
  on-secondary-fixed: '#0b1c30'
  on-secondary-fixed-variant: '#38485d'
  tertiary-fixed: '#ffdbcc'
  tertiary-fixed-dim: '#ffb695'
  on-tertiary-fixed: '#351000'
  on-tertiary-fixed-variant: '#7b2f00'
  background: '#fcf8ff'
  on-background: '#1b1b24'
  surface-variant: '#e4e1ee'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-sm:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  title-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  mono-sm:
    fontFamily: jetbrainsMono
    fontSize: 12px
    fontWeight: '450'
    lineHeight: 16px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  page-margin: 24px
  gutter: 16px
  sidebar-width: 240px
  header-height: 64px
  unit-xs: 4px
  unit-sm: 8px
  unit-md: 16px
  unit-lg: 24px
---

## Brand & Style
The design system is engineered for high-performance enterprise resource planning and customer relationship management. The brand personality is **precise, reliable, and sophisticated**, drawing heavy inspiration from the "Linear" aesthetic of high-utility SaaS tools. 

The visual style is **Corporate Modern with Minimalist precision**. It prioritizes data density without sacrificing legibility. Every pixel serves a functional purpose, utilizing generous whitespace to separate complex data modules while maintaining a compact, efficient footprint for power users. The aesthetic relies on micro-interactions, subtle borders instead of heavy shadows, and a monochromatic foundation punctuated by a single high-energy primary accent.

## Colors
This design system utilizes a sophisticated neutral-heavy palette to ensure data clarity.
- **Primary:** The Indigo (#4F46E5) is reserved for primary actions, active states, and focus indicators.
- **Surface & Background:** A clear distinction is made between the app background (#F8FAFC) and surface elements (#FFFFFF) to create a subtle layered effect without relying on heavy shadows.
- **Semantic:** Status colors use mid-tone saturations for high legibility against white backgrounds.
- **Interactive States:** Use 10% opacity overlays of the primary color for hover states on light surfaces.

## Typography
The system uses **Inter** for all UI elements to provide a systematic, utilitarian feel. 
- **Hierarchy:** Use `title-lg` for card titles and `headline-sm` for page headers.
- **Data Density:** Use `body-sm` for data table rows to allow more information to be visible on screen.
- **Contrast:** Always use `#0F172A` for headings and `#64748B` for secondary/meta text to guide the eye through complex layouts.
- **Monospace:** Use `jetbrainsMono` specifically for ID strings, transaction hashes, or code snippets within the ERP.

## Layout & Spacing
The layout follows a **Hybrid Fixed-Fluid Grid** model:
- **Navigation:** A fixed 240px left sidebar for primary navigation.
- **Header:** A 64px fixed top header for global search, notifications, and profile.
- **Content:** The main content area uses a fluid 12-column grid with a maximum width of 1440px for optimal readability.
- **Density:** Standard spacing between modules (Cards, Tables) is 24px (`unit-lg`). Internal component spacing (e.g., within an input group) should utilize 8px (`unit-sm`).
- **Responsive:** On tablet, the sidebar collapses into a 64px icon-only bar. On mobile, the sidebar becomes a hidden drawer and margins reduce to 16px.

## Elevation & Depth
This design system uses **Tonal Layers** and **Low-contrast Outlines** to define hierarchy. 
- **Level 0 (Background):** #F8FAFC.
- **Level 1 (Cards/Surface):** #FFFFFF with a 1px border of #E2E8F0. No shadow is used for static containers.
- **Level 2 (Dropdowns/Popovers):** #FFFFFF with a 1px #E2E8F0 border and a "Soft Ambient" shadow: `0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)`.
- **Level 3 (Modals/Toasts):** High-diffusion shadow to imply significant float: `0 20px 25px -5px rgb(0 0 0 / 0.1)`.
- **Focus States:** 2px solid ring of `#4F46E5` with a 2px offset.

## Shapes
The shape language is **Soft and Precise**. 
- **Standard (0.25rem):** Used for Buttons, Inputs, and Badges. This maintains a professional "sharp" look while feeling modern.
- **Large (0.5rem):** Used for Cards, Modals, and Drawers to clearly define large content containers.
- **Interactive elements:** Never use pill-shaped buttons; stick to the standard roundedness for a more "tool-like" enterprise feel.

## Components
- **Buttons:** Primary buttons use solid indigo. Secondary buttons use a white fill with a #E2E8F0 border and #0F172A text. Ghost buttons are reserved for secondary actions in headers.
- **Data Tables:** Use #FFFFFF background. Header cells use `label-md` with #64748B text and a light gray bottom border. Row hover state should be #F8FAFC. 
- **Badges:** Use "Soft" style—10% opacity of the semantic color for the background with the 100% color for the text (e.g., Success badge: #ECFDF5 background, #059669 text).
- **Inputs:** 1px #E2E8F0 border. On focus, the border changes to #4F46E5 with a subtle blue outer glow.
- **Stat Cards:** Use `title-lg` for the value and `label-md` for the category. Include a small sparkline or percentage indicator in the top right corner.
- **Skeletons:** Use a subtle pulse animation on a #F1F5F9 background.
- **Modals:** Centered, max-width 600px, with a #0F172A backdrop at 40% opacity.