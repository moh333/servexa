import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { PageBarSlotContext } from './pageBarSlot';
import {
  Building2,
  ChevronDown,
  ClipboardCheck,
  Cpu,
  FileSpreadsheet,
  FileText,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldAlert,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import {
  Avatar,
  LanguageToggle,
  Logo,
  ThemeToggle,
  useAuthContext,
  useLocale,
  useRole,
  type StaffAbility,
} from '@servexa/shared';
import { NotificationsMenu, PushSync } from '../modules/notifications';
import './shell.css';

interface NavItemConfig {
  key: string;
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
  /** All of these are required. */
  abilities?: readonly StaffAbility[];
}

export function PortalShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuthContext();
  const { t } = useLocale();
  const { can } = useRole();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [pageBarSlot, setPageBarSlot] = useState<HTMLDivElement | null>(null);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [userMenuOpen, setUserMenuOpen] = useState<boolean>(false);
  const userMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!userMenuOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        event.target instanceof Node &&
        !userMenuRef.current.contains(event.target)
      ) {
        setUserMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [userMenuOpen]);

  const allNavItems: NavItemConfig[] = [
    {
      key: 'dashboard',
      to: '/',
      end: true,
      label: t.portal.nav.dashboard,
      icon: <LayoutDashboard size={20} strokeWidth={1.75} />,
      abilities: ['view_reports'],
    },
    {
      key: 'customers',
      to: '/customers',
      label: t.portal.nav.customers,
      icon: <Building2 size={20} strokeWidth={1.75} />,
      abilities: ['view_customers'],
    },
    {
      key: 'contracts',
      to: '/contracts',
      label: t.portal.nav.contracts,
      icon: <FileText size={20} strokeWidth={1.75} />,
      abilities: ['view_contracts'],
    },
    {
      key: 'devices',
      to: '/devices',
      label: t.portal.nav.devices,
      icon: <Cpu size={20} strokeWidth={1.75} />,
      abilities: ['view_devices'],
    },
    {
      key: 'visits',
      to: '/visits',
      label: t.portal.nav.visits,
      icon: <ClipboardCheck size={20} strokeWidth={1.75} />,
      abilities: ['view_all_visits'],
    },
    {
      key: 'warranties',
      to: '/warranties',
      label: t.portal.nav.warranties,
      icon: <ShieldAlert size={20} strokeWidth={1.75} />,
      abilities: ['view_reports', 'view_devices'],
    },
    {
      key: 'team',
      to: '/settings/team',
      label: t.portal.nav.team,
      icon: <Users size={20} strokeWidth={1.75} />,
      abilities: ['manage_users'],
    },
    {
      key: 'imports',
      to: '/imports',
      label: t.portal.nav.imports,
      icon: <FileSpreadsheet size={20} strokeWidth={1.75} />,
      abilities: ['manage_customers', 'manage_contracts', 'manage_devices'],
    },
    {
      key: 'settings',
      to: '/settings',
      // Not lit on /settings/team, which has its own item
      end: true,
      label: t.portal.nav.settings,
      icon: <Settings size={20} strokeWidth={1.75} />,
      abilities: ['manage_settings'],
    },
  ];

  const visibleNavItems = allNavItems.filter(
    (item) => (item.abilities ?? []).every((ability) => can(ability)),
  );

  const handleSignOut = async () => {
    setUserMenuOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div
      className={`portal-layout ${collapsed ? 'portal-layout--collapsed' : ''}`.trim()}
    >
      <PushSync />
      {/* Fixed Topbar */}
      <header className="portal-topbar">
        <div className="portal-topbar__start">
          <button
            type="button"
            className="portal-topbar__hamburger"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={
              drawerOpen ? t.portal.nav.closeMenu : t.portal.nav.openMenu
            }
          >
            {drawerOpen ? (
              <X size={20} strokeWidth={1.75} />
            ) : (
              <Menu size={20} strokeWidth={1.75} />
            )}
          </button>

          <NavLink to="/" className="portal-topbar__logo">
            <Logo height={28} loading="eager" />
          </NavLink>
        </div>

        <div className="portal-topbar__end">
          <NotificationsMenu />
          <ThemeToggle />
          <LanguageToggle />

          <div ref={userMenuRef} className="portal-user-menu">
            <button
              type="button"
              className="portal-user-menu__trigger"
              onClick={() => setUserMenuOpen((prev) => !prev)}
              aria-expanded={userMenuOpen}
              aria-haspopup="menu"
            >
              <Avatar name={user?.name ?? ''} src={user?.avatar_url} size="sm" />
              <div className="portal-user-menu__text">
                <span className="portal-user-menu__name">{user?.name}</span>
                {user?.role_label ? (
                  <span className="portal-user-menu__role">
                    {user.role_label}
                  </span>
                ) : null}
              </div>
              <ChevronDown
                size={16}
                strokeWidth={1.75}
                className="portal-user-menu__chevron"
                aria-hidden="true"
              />
            </button>

            {userMenuOpen ? (
              <div className="portal-user-menu__dropdown" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="portal-user-menu__item"
                  onClick={() => {
                    setUserMenuOpen(false);
                    navigate('/profile');
                  }}
                >
                  <UserIcon size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>{t.portal.userMenu.profile}</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className="portal-user-menu__item"
                  onClick={() => {
                    setUserMenuOpen(false);
                    navigate('/profile/password');
                  }}
                >
                  <KeyRound size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>{t.portal.userMenu.changePassword}</span>
                </button>

                <div className="portal-user-menu__divider" />

                <button
                  type="button"
                  role="menuitem"
                  className="portal-user-menu__item portal-user-menu__item--danger"
                  onClick={handleSignOut}
                >
                  <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>{t.portal.userMenu.signOut}</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {/* Mobile/Tablet Drawer Backdrop (< 960px) */}
      {drawerOpen ? (
        <div
          className="portal-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      <div className="portal-body-frame">
        {/* Fixed Sidebar / Responsive Drawer */}
        <aside
          className={`portal-sidebar ${drawerOpen ? 'portal-sidebar--drawer-open' : ''}`.trim()}
          aria-label={t.portal.nav.ariaLabel}
        >
          <nav className="portal-sidebar__nav">
            {visibleNavItems.map((item) => (
              <NavLink
                key={item.key}
                to={item.to}
                end={item.end}
                title={collapsed ? item.label : undefined}
                onClick={() => setDrawerOpen(false)}
                className={({ isActive }) =>
                  `portal-sidebar__link ${isActive ? 'portal-sidebar__link--active' : ''}`.trim()
                }
              >
                <span className="portal-sidebar__icon" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="portal-sidebar__label">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="portal-sidebar__footer">
            <button
              type="button"
              className="portal-sidebar__collapse-btn"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={
                collapsed
                  ? t.portal.nav.expandSidebar
                  : t.portal.nav.collapseSidebar
              }
              title={
                collapsed
                  ? t.portal.nav.expandSidebar
                  : t.portal.nav.collapseSidebar
              }
            >
              {collapsed ? (
                <PanelLeftOpen size={18} strokeWidth={1.75} />
              ) : (
                <PanelLeftClose size={18} strokeWidth={1.75} />
              )}
              <span className="portal-sidebar__label">
                {collapsed
                  ? t.portal.nav.expandSidebar
                  : t.portal.nav.collapseSidebar}
              </span>
            </button>
          </div>
        </aside>

        {/* Scrollable Content Area */}
        {/* Content column: the scrolling <main>, then the page's action bar
            (if any) below it, outside the scroll area */}
        <div className="portal-content-column">
          <PageBarSlotContext.Provider value={pageBarSlot}>
            <main key={location.pathname} className="portal-content">
              <div className="portal-content__inner">{children}</div>
            </main>
          </PageBarSlotContext.Provider>
          <div ref={setPageBarSlot} className="portal-page-bar-slot" />
        </div>
      </div>
    </div>
  );
}
