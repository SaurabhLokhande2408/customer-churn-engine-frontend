import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Cpu,
  Layers,
  BarChart3,
  Terminal,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Code2,
} from 'lucide-react';

const PRIMARY_NAV = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/training', label: 'Model Training', icon: Cpu },
  { to: '/ensemble', label: 'Ensemble Evaluation', icon: Layers },
  { to: '/metrics', label: 'Performance Metrics', icon: BarChart3 },
];

const SYSTEM_NAV = [
  { to: '/logs', label: 'Live Logs', icon: Terminal },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/developer', label: 'Developer', icon: Code2 },
];

function BrandMark({ collapsed }) {
  return (
    <div
      className="flex items-center gap-2.5 overflow-hidden"
      title="MEOW – Model Evaluation & Optimization Workbench"
    >
      <img
        src="/logo.jpg"
        alt="MEOW logo"
        className="h-8 w-8 shrink-0 rounded-lg object-cover border border-[#E5E5E5] dark:border-neutral-800"
      />
      {!collapsed && (
        <div className="min-w-0">
          <div className="truncate text-[13px] font-semibold tracking-tight text-[#171717] dark:text-[#F5F5F5]">
            MEOW
          </div>
          <div className="truncate text-[11px] text-[#737373] dark:text-[#A3A3A3]">
            Model Evaluation & Optimization Workbench
          </div>
        </div>
      )}
    </div>
  );
}

function NavGroup({ label, items, collapsed, isMobile, onCloseMobile }) {
  return (
    <div className="space-y-1">
      {(!collapsed || isMobile) && label && (
        <div className="px-2.5 pb-1 text-[11px] font-medium text-[#A3A3A3] dark:text-[#737373]">
          {label}
        </div>
      )}
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={isMobile ? onCloseMobile : undefined}
            title={collapsed && !isMobile ? item.label : undefined}
            className={({ isActive }) =>
              `group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors duration-150 ${
                collapsed && !isMobile ? 'justify-center px-2' : ''
              } ${
                isActive
                  ? 'bg-[#EFF6FF] text-[#2563EB] dark:bg-[#2563EB]/15 dark:text-[#60A5FA]'
                  : 'text-[#525252] hover:bg-[#F5F5F5] hover:text-[#171717] dark:text-[#A3A3A3] dark:hover:bg-neutral-800/70 dark:hover:text-[#F5F5F5]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`h-4 w-4 shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-[#2563EB] dark:text-[#60A5FA]'
                      : 'text-[#737373] group-hover:text-[#171717] dark:text-[#737373] dark:group-hover:text-[#F5F5F5]'
                  }`}
                />
                {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
              </>
            )}
          </NavLink>
        );
      })}
    </div>
  );
}

function SidebarContent({ collapsed, onToggleCollapse, onCloseMobile, isMobile = false }) {
  return (
    <div className="flex h-full flex-col justify-between border-r border-[#E5E5E5] bg-white dark:border-neutral-800 dark:bg-[#111111]">
      <div>
        {/* Header */}
        <div className="flex h-14 items-center justify-between border-b border-[#E5E5E5] px-4 dark:border-neutral-800">
          <BrandMark collapsed={collapsed && !isMobile} />
          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-md p-1.5 text-[#737373] transition-colors hover:bg-[#F5F5F5] hover:text-[#171717] dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden rounded-md p-1.5 text-[#737373] transition-colors hover:bg-[#F5F5F5] hover:text-[#171717] dark:hover:bg-neutral-800 dark:hover:text-white lg:inline-flex"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav aria-label="Primary navigation" className="space-y-6 p-3">
          <NavGroup
            label="Analytics"
            items={PRIMARY_NAV}
            collapsed={collapsed}
            isMobile={isMobile}
            onCloseMobile={onCloseMobile}
          />
          <NavGroup
            label="System"
            items={SYSTEM_NAV}
            collapsed={collapsed}
            isMobile={isMobile}
            onCloseMobile={onCloseMobile}
          />
        </nav>
      </div>

      {/* Footer */}
      <div className="border-t border-[#E5E5E5] p-3 dark:border-neutral-800">
        {!collapsed || isMobile ? (
          <div className="rounded-lg bg-[#F5F5F5] px-3 py-2.5 dark:bg-neutral-900">
            <p className="text-[11px] font-medium text-[#171717] dark:text-[#F5F5F5]">
              MEOW
            </p>
            <p className="mt-0.5 text-[11px] text-[#737373] dark:text-[#A3A3A3]">
              Model Evaluation & Optimization Workbench
            </p>
          </div>
        ) : (
          <div className="flex justify-center py-1">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#2563EB]"
              title="MEOW – Model Evaluation & Optimization Workbench"
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  return (
    <>
      <aside
        className={`hidden shrink-0 transition-[width] duration-200 ease-out lg:block ${
          collapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent collapsed={collapsed} onToggleCollapse={onToggleCollapse} />
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/25 backdrop-blur-[2px] transition-opacity"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-64 max-w-[82vw]">
            <SidebarContent collapsed={false} onCloseMobile={onCloseMobile} isMobile />
          </aside>
        </div>
      )}
    </>
  );
}
