import { LayoutDashboard, Plus, Users, Settings, Archive, UserCircle } from 'lucide-react';

export type ViewMode = 'kanban' | 'clients' | 'people' | 'settings' | 'archived';

interface AppSidebarProps {
  onAddDemand: () => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  archivedCount?: number;
}

const navItems: { icon: typeof LayoutDashboard; label: string; mode: ViewMode }[] = [
  { icon: LayoutDashboard, label: 'Kanban', mode: 'kanban' },
  { icon: Users, label: 'Clientes', mode: 'clients' },
  { icon: UserCircle, label: 'Pessoas', mode: 'people' },
  { icon: Archive, label: 'Arquivadas', mode: 'archived' },
  { icon: Settings, label: 'Configurações', mode: 'settings' },
];

export function AppSidebar({ onAddDemand, viewMode, onViewModeChange, archivedCount = 0 }: AppSidebarProps) {
  return (
    <aside className="w-64 bg-sidebar text-sidebar-foreground flex flex-col min-h-full shrink-0 sticky top-0 h-screen overflow-y-auto">
      <div className="p-6">
        <h1 className="font-display text-xl font-bold text-sidebar-accent-foreground tracking-tight">
          <span className="text-sidebar-primary">●</span> Cancha Marketing
        </h1>
      </div>

      <button
        onClick={onAddDemand}
        className="mx-4 mb-6 flex items-center gap-2 rounded-lg bg-sidebar-primary px-4 py-2.5 text-sm font-semibold text-sidebar-primary-foreground transition-all hover:opacity-90 active:scale-[0.98]"
      >
        <Plus size={18} />
        Nova Demanda
      </button>

      <nav className="flex-1 px-3">
        {navItems.map((item) => (
          <button
            key={item.label}
            onClick={() => onViewModeChange(item.mode)}
            className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors mb-1 ${
              item.mode === viewMode
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
            }`}
          >
            <item.icon size={18} />
            {item.label}
          </button>
        ))}
      </nav>

    </aside>
  );
}
