import {LiveCenter} from './LiveCenter';
import {PAGES_CATALOG} from './content/CMSPageSectionEditor';
import React, { useState } from "react";
import {
  canEditContent,
  canManageLeads,
  canManageSettings,
  AdminRole,
} from "../types/backend-schema";
import {
  LayoutDashboard,
  Building,
  Layers,
  BookOpen,
  Users,
  Settings,
  LogOut,
  Globe,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  FileEdit,
  Award,
  MailCheck,
  UserCheck,
  HelpCircle,
  MapPin,
  TrendingUp,
  Building2,
  FileText,
  Calendar,
  Sliders,
  Trash2,
  Moon,
  Sun,
  HardHat,
  ThermometerSnowflake,
} from "lucide-react";
import { Language } from "../types";

export type CMSTab =
  | "dashboard"
  | "properties"
  | "projects"
  | "content"
  | "forms"
  | "calculators"
  | "team"
  | "testimonials"
  | "faqs"
  | "offices"
  | "certifications"
  | "statistics"
  | "partners"
  | "blog"
  | "subscribers"
  | "leads"
  | "appointments"
  | "construction_projects"
  | "hvac_services"
  | "operations"
  | "settings";

interface CMSLayoutProps {
  onJump:(r:{kind:string;ref:string})=>void;
  activeTab: CMSTab;
  onSelectTab: (tab: CMSTab) => void;
  onOpenCatalog: () => void;
  onLogout: () => void;
  isSigningOut: boolean;
  signOutFailed: boolean;
  onViewLiveSite: () => void;
  adminUser: { name: string; email: string; role: string };
  language: Language;
  onLanguageChange: (lang: Language) => void;
  children: React.ReactNode;
}

export const CMSLayout: React.FC<CMSLayoutProps> = ({
  activeTab,
  onSelectTab,onJump,
  onOpenCatalog,
  onLogout,
  isSigningOut,
  signOutFailed,
  onViewLiveSite,
  adminUser,
  language,
  onLanguageChange,
  children,
}) => {
  const isAr = language === "ar";
  const logoutLabel = isAr ? "تسجيل الخروج" : "Log Out";
  const logoutText = isSigningOut
    ? (isAr ? "جاري تسجيل الخروج…" : "Signing out…")
    : logoutLabel;
  const [collapsedDesktop, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const userRole = (adminUser.role || "superadmin") as AdminRole;

  const allNavItems: {
    id: CMSTab;
    labelEn: string;
    labelAr: string;
    icon: React.FC<{ className?: string }>;
    roleGuard?: (role: AdminRole) => boolean;
  }[] = [
    {
      id: "dashboard",
      labelEn: "Executive Dashboard",
      labelAr: "لوحة التحكم والمؤشرات",
      icon: LayoutDashboard,
    },
    {
      id: "properties",
      labelEn: "Properties & Listings",
      labelAr: "إدارة العقارات والأصول",
      icon: Building,
      roleGuard: canEditContent,
    },
    {
      id: "projects",
      labelEn: "Major Projects & Off-Plan",
      labelAr: "المشاريع التطويرية والواجهات",
      icon: Layers,
      roleGuard: canEditContent,
    },
    {
      id: "content",
      labelEn: "Site Content & Drafts",
      labelAr: "إدارة المحتوى والمسودات",
      icon: FileEdit,
      roleGuard: canEditContent,
    },
    {
      id: "leads",
      labelEn: "Inquiries & Leads",
      labelAr: "الطلبات واستفسارات العملاء",
      icon: Users,
      roleGuard: canManageLeads,
    },
    {
      id: "forms",
      labelEn: "Customer Form Builder",
      labelAr: "بناء نماذج الخدمة",
      icon: FileText,
      roleGuard: canEditContent,
    },
    {
      id: "calculators",
      labelEn: "Calculators & Estimators",
      labelAr: "حاسبات التكلفة والتقديرات",
      icon: Sliders,
      roleGuard: canEditContent,
    },
    {
      id: "team",
      labelEn: "Team Members",
      labelAr: "فريق العمل والقيادات",
      icon: UserCheck,
      roleGuard: canEditContent,
    },
    {
      id: "testimonials",
      labelEn: "Client Success Stories",
      labelAr: "قصص نجاح العملاء",
      icon: Award,
      roleGuard: canEditContent,
    },
    {
      id: "faqs",
      labelEn: "Frequently Asked Questions",
      labelAr: "الأسئلة الشائعة (FAQs)",
      icon: HelpCircle,
      roleGuard: canEditContent,
    },
    {
      id: "offices",
      labelEn: "Offices & Locations",
      labelAr: "الفروع والمقرات الرسمية",
      icon: MapPin,
      roleGuard: canEditContent,
    },
    {
      id: "certifications",
      labelEn: "Certifications & Licenses",
      labelAr: "الاعتمادات والتراخيص",
      icon: Award,
      roleGuard: canEditContent,
    },
    {
      id: "statistics",
      labelEn: "Key Statistics & Claims",
      labelAr: "المؤشرات والأرقام الإحصائية",
      icon: TrendingUp,
      roleGuard: canEditContent,
    },
    {
      id: "partners",
      labelEn: "Partners & Brands",
      labelAr: "الشركاء والعلامات التجارية",
      icon: Building2,
      roleGuard: canEditContent,
    },
    {
      id: "blog",
      labelEn: "Blog & Market Insights",
      labelAr: "المدونة والتقارير العقارية",
      icon: BookOpen,
      roleGuard: canEditContent,
    },
    {
      id: "subscribers",
      labelEn: "Join List",
      labelAr: "قائمة الانضمام",
      icon: MailCheck,
      roleGuard: canManageLeads,
    },
    {
      id: "appointments",
      labelEn: "Viewings & Appointments",
      labelAr: "المعاينة والمواعيد الميدانية",
      icon: Calendar,
      roleGuard: canManageLeads,
    },
    { id: "construction_projects", labelAr: "مشاريع المقاولات", labelEn: "Construction Projects", icon: HardHat, roleGuard: canEditContent },
    { id: "hvac_services", labelAr: "خدمات صيانة التكييف", labelEn: "HVAC Services", icon: ThermometerSnowflake, roleGuard: canEditContent },
    {
      id: "operations",
      labelAr: "إدارة العمليات",
      labelEn: "Operations",
      icon: Layers,
      roleGuard: canManageLeads,
    },
    {
      id: "settings",
      labelEn: "System Settings",
      labelAr: "إعدادات النظام والصلاحيات",
      icon: Settings,
      roleGuard: canManageSettings,
    },
  ];

  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem('hard-cms-theme') === 'dark'; }
    catch { return false; }
  });
  const themeLabel = darkMode
    ? (isAr ? 'الوضع الفاتح' : 'Light mode')
    : (isAr ? 'الوضع الليلي' : 'Dark mode');
  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    try { localStorage.setItem('hard-cms-theme', next ? 'dark' : 'light'); }
    catch { /* The current page still uses the selected theme. */ }
  };
  const ThemeIcon = darkMode ? Sun : Moon;

  const navGroups: { ar: string; en: string; tabs: CMSTab[] }[] = [
    { ar: 'العقارات', en: 'Real Estate', tabs: ['properties', 'projects', 'blog', 'subscribers', 'appointments', 'testimonials', 'team', 'partners'] },
    { ar: 'المقاولات', en: 'Construction', tabs: ['construction_projects', 'calculators'] },
    { ar: 'صيانة التكييف', en: 'HVAC Maintenance', tabs: ['hvac_services', 'faqs'] },
    { ar: 'إدارة المجموعة', en: 'Group Administration', tabs: ['dashboard', 'content', 'leads', 'forms',
      'offices', 'certifications', 'statistics', 'operations', 'settings'] },
  ];
  const navItems = allNavItems.filter(
    (item) => !item.roleGuard || item.roleGuard(userRole),
  );

  const [small,resize]=React.useState(()=>innerWidth<1024);
  React.useEffect(()=>{const fn=()=>resize(innerWidth<1024);window.addEventListener('resize',fn);return ()=>window.removeEventListener('resize',fn)},[]);
  const sidebarCollapsed=collapsedDesktop&&!small;
  const center=<LiveCenter ar={isAr} jump={onJump} allowed={navItems.some(x=>x.id==='operations')} items={[
  ...navItems.map(x=>({kind:'tab',ref:x.id,label:isAr?x.labelAr:x.labelEn,hint:isAr?'قسم لوحة التحكم':'Workspace'})),
  ...(navItems.some(x=>x.id==='content')?PAGES_CATALOG.map(x=>({kind:'draft',ref:x.id,label:isAr?x.nameAr:x.nameEn,hint:(isAr?'مسودات · ':'Drafts · ')+x.slug})):[])
  ]}/>;
  return (
    <div
      data-cms-theme={darkMode ? "dark" : "light"}
      dir={isAr ? "rtl" : "ltr"}
      onKeyDown={(event) => {
        if (event.key === "Escape") setMobileSidebarOpen(false);
      }}
      className="min-h-screen bg-slate-900/10 flex flex-col lg:flex-row font-ui-sans selection:bg-blue-600 selection:text-white"
    >
      {/* Mobile Top Bar */}
      <div className="lg:hidden sticky top-0 gap-1 bg-slate-950 text-white px-2 py-2 flex items-center justify-between border-b border-slate-800 z-30">
        {small&&center}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onLogout}
            disabled={isSigningOut}
            aria-label={logoutLabel}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-red-300 hover:bg-white/10 disabled:opacity-60"
          >
            <LogOut aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">{logoutText}</span>
          </button>
          <button
            aria-label="Language" onClick={() => onLanguageChange(isAr ? "en" : "ar")}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white/10 text-white"
          >
            {isAr ? "EN" : "عربي"}
          </button>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label={isAr ? "فتح القائمة" : "Open menu"}
            aria-expanded={mobileSidebarOpen}
            aria-controls="cms-sidebar"
            className="grid size-11 place-items-center rounded-lg text-white hover:bg-white/10 hover:text-white"
          >
            <Menu aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>

      <div
        aria-hidden="true"
        onClick={() => setMobileSidebarOpen(false)}
        className={`fixed inset-0 z-30 touch-none bg-slate-950/60 transition-opacity duration-200 motion-reduce:transition-none lg:hidden ${
          mobileSidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* SIDEBAR NAVIGATION (Desktop & Mobile Drawer) */}
      <aside
        id="cms-sidebar"
        data-collapsed={sidebarCollapsed}
        className={`fixed inset-y-0 start-0 z-40 flex w-72 max-w-[calc(100vw-3rem)] flex-col justify-between overflow-y-auto overscroll-contain border-e border-slate-800/80 bg-slate-950 text-white shadow-2xl transition-[translate,visibility] duration-200 ease-out lg:visible lg:sticky lg:top-0 lg:h-dvh lg:self-start lg:max-w-none lg:shrink-0 lg:overflow-y-auto lg:shadow-none lg:transition-[width] lg:ltr:translate-x-0 lg:rtl:translate-x-0 motion-reduce:transition-none ${
          sidebarCollapsed ? "lg:w-20" : "lg:w-72"
        } ${mobileSidebarOpen ? "visible translate-x-0" : "invisible ltr:-translate-x-full rtl:translate-x-full"}`}
      >
        {/* Sidebar Top: Branding + Collapse button */}
        <div>
          <div className="p-6 border-b border-slate-800/80 flex items-center justify-between">
            {!sidebarCollapsed && (
              <div className="flex items-center gap-3">
                <img src="/logo.svg?v=20261212" alt="HARD" className="w-9 h-9 shrink-0 rounded-lg bg-white p-1 object-contain" />
                <div>
                  <div className="font-extrabold text-white text-sm font-display-serif tracking-tight flex items-center gap-1.5">
                    <span>HARD Real Estate</span>
                  </div>
                  <span className="text-[10px] text-white font-bold uppercase tracking-wider block">
                    {isAr ? "بوابة الإدارة السحابية" : "Enterprise CMS"}
                  </span>
                </div>
              </div>
            )}

            {sidebarCollapsed && (
              <img src="/logo.svg?v=20261212" alt="HARD" className="w-9 h-9 shrink-0 rounded-lg bg-white p-1 object-contain" />
            )}

            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label={isAr ? "إغلاق القائمة" : "Close menu"}
              className="grid size-11 shrink-0 place-items-center rounded-lg text-white hover:bg-white/10 hover:text-white lg:hidden"
            >
              <X aria-hidden="true" className="size-5" />
            </button>

            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden lg:flex p-1.5 text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              aria-expanded={!sidebarCollapsed} aria-controls="hard-side-links"
              title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              {sidebarCollapsed ? (
                isAr ? (
                  <ChevronLeft className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )
              ) : isAr ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Nav Items List */}
          <nav id="hard-side-links" className="p-4 space-y-1.5">
            {navGroups.map((group) => {
              const items = navItems.filter((item) => group.tabs.includes(item.id));
              if (!items.length) return null;
              return <div role="group" aria-label={isAr ? group.ar : group.en} key={group.en} className="space-y-1 border-b border-slate-800/80 pb-2">
                {!sidebarCollapsed && <p className="px-3 pt-3 text-xs font-semibold text-white">{isAr ? group.ar : group.en}</p>}
                {items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  aria-label={isAr ? item.labelAr : item.labelEn}
                  aria-current={isActive?"page":undefined}
                  onClick={() => {
                    onSelectTab(item.id);
                    setMobileSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    isActive
                      ? "bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-lg shadow-blue-900/30"
                      : "text-white hover:bg-slate-900/80"
                  } ${sidebarCollapsed ? "justify-center px-2" : ""}`}
                  title={isAr ? item.labelAr : item.labelEn}
                >
                  <Icon
                    className={`w-5 h-5 shrink-0 text-white`}
                  />
                  {!sidebarCollapsed && (
                    <span className="truncate">
                      {isAr ? item.labelAr : item.labelEn}
                    </span>
                  )}
                </button>
              );
                })}
              </div>;
            })}
          </nav>
        </div>

        {/* Sidebar Bottom: Admin Profile + Return to Site & Logout */}
        <div className="p-4 border-t border-slate-800/80 space-y-3">
          <button type="button" onClick={toggleTheme} aria-label={themeLabel} aria-pressed={darkMode} title={themeLabel}
            className="flex w-full items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2.5 text-xs font-semibold text-white">
            <ThemeIcon className="size-4 shrink-0" />
            {!sidebarCollapsed && themeLabel}
          </button>
          {/* View Live Site Quick Action */}
          <button
            aria-label="زيارة الموقع" title="زيارة الموقع" onClick={onViewLiveSite}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer border border-slate-800 ${
              sidebarCollapsed ? "justify-center px-2" : ""
            }`}
          >
            <ExternalLink className="w-4 h-4 text-white shrink-0" />
            {!sidebarCollapsed && (
              <span>{isAr ? "معاينة الموقع الحي" : "View Live Website"}</span>
            )}
          </button>

          {/* Admin Info */}
          {!sidebarCollapsed && (
            <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800/60 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-600/30 text-white font-bold flex items-center justify-center text-xs shrink-0">
                {adminUser.name.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-xs font-bold text-white block truncate">
                  {adminUser.name}
                </span>
                <span className="text-[10px] text-white block truncate">
                  {adminUser.role}
                </span>
              </div>
            </div>
          )}

          {/* Logout Button */}
          <button
            type="button"
            onClick={onLogout}
            disabled={isSigningOut}
            aria-label={logoutLabel}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-red-400 disabled:opacity-60 hover:text-red-300 hover:bg-red-950/30 rounded-xl transition-colors cursor-pointer ${
              sidebarCollapsed ? "justify-center px-2" : ""
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && (
              <span>{logoutText}</span>
            )}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="hardHeader hidden lg:flex items-center gap-4 justify-between px-5 py-4 bg-white border-b border-slate-200/80 sticky top-0 z-20 shadow-xs">
          {!small&&center}

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="الكتالوج" title="الكتالوج" onClick={onOpenCatalog}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
              <span>{isAr ? "الكتالوج والأرشفة" : "Catalog & Archive"}</span>
            </button>

            {/* Language Switcher */}
            <button
              aria-label="Language" onClick={() => onLanguageChange(isAr ? "en" : "ar")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl text-slate-700 hover:text-blue-700 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-blue-600" />
              <span>{isAr ? "English" : "العربية"}</span>
            </button>

            {/* View Live Site Button */}
            <button
              onClick={onViewLiveSite}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 text-slate-600" />
              <span>{isAr ? "زيارة الموقع الحي" : "Live Website"}</span>
            </button>
            <button
              type="button"
              aria-label={logoutLabel} onClick={onLogout}
              disabled={isSigningOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3.5 py-1.5 text-xs font-bold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-60"
            >
              <LogOut aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span>{logoutText}</span>
            </button>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {signOutFailed && (
            <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {isAr ? "تعذّر تسجيل الخروج. حاول مرة أخرى." : "Could not sign out. Try again."}
            </p>
          )}
          {children}
        </main>

      </div>
    </div>
  );
};
