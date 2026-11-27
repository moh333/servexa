export const ar = {
  brand: {
    name: 'Servexa',
    tagline: 'نظام إدارة صيانة الأجهزة الطبية',
  },

  auth: {
    loginTitle: 'تسجيل الدخول',
    loginSubtitle: 'أدخل بيانات حسابك للوصول إلى بوابة المنشأة',
    tenantCodeLabel: 'رمز المنشأة',
    tenantCodePlaceholder: 'مثال: elsayed',
    tenantCodeHelper: 'يتم تزويدك برمز المنشأة من قِبل مدير النظام.',
    currentTenantLabel: 'المنشأة:',
    changeTenant: 'تغيير',
    emailLabel: 'البريد الإلكتروني',
    emailPlaceholder: 'name@hospital.com',
    passwordLabel: 'كلمة المرور',
    passwordPlaceholder: '••••••••',
    showPassword: 'إظهار كلمة المرور',
    hidePassword: 'إخفاء كلمة المرور',
    submitLogin: 'تسجيل الدخول',
    submittingLogin: 'جاري تسجيل الدخول...',
    logout: 'تسجيل الخروج',
  },

  dashboard: {
    greetingPrefix: 'مرحباً،',
    sectionTitle: 'ملخص العمليات',
    retry: 'إعادة المحاولة',
    loading: 'جاري التحميل...',
  },

  nav: {
    ariaLabel: 'التنقل الرئيسي',
    home: 'الرئيسية',
    tasks: 'المهام',
    devices: 'الأجهزة',
    warranties: 'الضمانات',
    more: 'المزيد',
  },

  controls: {
    languageToggleLabel: 'تبديل اللغة (ع / EN)',
    languageToggleText: 'ع / EN',
    themeLight: 'المظهر الفاتح',
    themeDark: 'المظهر الداكن',
    themeSystem: 'مظهر النظام التلقائي',
  },

  errors: {
    offlineBanner: 'أنت غير متصل بالإنترنت. يرجى التحقق من اتصالك بالشبكة.',
    offlineError: 'لا يوجد اتصال بالإنترنت. تحقق من الشبكة وحاول مرة أخرى.',
    unexpectedError: 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.',
    dashboardLoadFailed: 'تعذر تحميل بيانات لوحة التحكم.',
    tenantRequired: 'يرجى إدخال رمز المنشأة.',
    emailRequired: 'يرجى إدخال البريد الإلكتروني.',
    passwordRequired: 'يرجى إدخال كلمة المرور.',
  },
} as const;
