import type { Dictionary } from './index';

export const en: Dictionary = {
  brand: {
    name: 'Servexa',
    tagline: 'Medical Equipment Maintenance System',
  },

  auth: {
    loginTitle: 'Sign In',
    loginSubtitle: 'Enter your credentials to access your facility portal',
    tenantCodeLabel: 'رمز المنشأة',
    tenantCodePlaceholder: 'e.g. elsayed',
    tenantCodeHelper: 'Provided by your system administrator.',
    currentTenantLabel: 'المنشأة:',
    changeTenant: 'تغيير',
    emailLabel: 'Email Address',
    emailPlaceholder: 'name@hospital.com',
    passwordLabel: 'Password',
    passwordPlaceholder: '••••••••',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    submitLogin: 'Sign In',
    submittingLogin: 'Signing in...',
    logout: 'Sign Out',
  },

  dashboard: {
    greetingPrefix: 'Welcome,',
    sectionTitle: 'Operations Overview',
    retry: 'Retry',
    loading: 'Loading...',
  },

  nav: {
    ariaLabel: 'Primary navigation',
    home: 'Home',
    tasks: 'Tasks',
    devices: 'Devices',
    warranties: 'Warranties',
    more: 'More',
  },

  controls: {
    languageToggleLabel: 'Switch language (ع / EN)',
    languageToggleText: 'ع / EN',
    themeLight: 'Light theme',
    themeDark: 'Dark theme',
    themeSystem: 'System theme',
  },

  errors: {
    offlineBanner: 'You are offline. Please check your network connection.',
    offlineError: 'No internet connection. Check your network and try again.',
    unexpectedError: 'An unexpected error occurred. Please try again.',
    dashboardLoadFailed: 'Unable to load dashboard data.',
    tenantRequired: 'Please enter the facility code.',
    emailRequired: 'Please enter your email address.',
    passwordRequired: 'Please enter your password.',
  },
};
