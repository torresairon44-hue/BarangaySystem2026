// src/utils/responsive.js

// Responsive breakpoints (matches MUI defaults)
export const breakpoints = {
  xs: 0,
  sm: 600,
  md: 900,
  lg: 1200,
  xl: 1536,
};

// Check if current viewport matches a breakpoint
export const isBreakpoint = (breakpoint) => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth >= breakpoints[breakpoint];
};

// Get current breakpoint
export const getCurrentBreakpoint = () => {
  if (typeof window === 'undefined') return 'md';
  const width = window.innerWidth;
  
  if (width >= breakpoints.xl) return 'xl';
  if (width >= breakpoints.lg) return 'lg';
  if (width >= breakpoints.md) return 'md';
  if (width >= breakpoints.sm) return 'sm';
  return 'xs';
};

// Responsive hook
export const useResponsive = () => {
  const [breakpoint, setBreakpoint] = React.useState(getCurrentBreakpoint());

  React.useEffect(() => {
    const handleResize = () => {
      setBreakpoint(getCurrentBreakpoint());
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return {
    breakpoint,
    isMobile: breakpoint === 'xs' || breakpoint === 'sm',
    isTablet: breakpoint === 'md',
    isDesktop: breakpoint === 'lg' || breakpoint === 'xl',
    isXs: breakpoint === 'xs',
    isSm: breakpoint === 'sm',
    isMd: breakpoint === 'md',
    isLg: breakpoint === 'lg',
    isXl: breakpoint === 'xl',
  };
};

// Responsive table helpers
export const getResponsiveTableProps = (isMobile) => ({
  size: isMobile ? 'small' : 'medium',
  sx: {
    '& .MuiTableCell-root': {
      fontSize: isMobile ? '0.75rem' : '0.875rem',
      padding: isMobile ? '8px' : '16px',
    },
  },
});

// Responsive card helpers
export const getResponsiveCardProps = (isMobile) => ({
  sx: {
    p: isMobile ? 2 : 3,
    mb: isMobile ? 2 : 3,
  },
});

// Responsive typography helpers
export const getResponsiveTypography = (variant, isMobile) => {
  const mobileVariants = {
    h1: 'h3',
    h2: 'h4',
    h3: 'h5',
    h4: 'h6',
    h5: 'subtitle1',
    h6: 'subtitle2',
  };

  return isMobile && mobileVariants[variant] ? mobileVariants[variant] : variant;
};

// Debounce helper for search
export const debounce = (func, wait = 300) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

// Format responsive spacing
export const getResponsiveSpacing = (mobile, desktop) => ({
  xs: mobile,
  sm: mobile,
  md: desktop,
  lg: desktop,
  xl: desktop,
});
