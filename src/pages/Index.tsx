import { useState, useMemo } from 'react';
import { Plus, PanelLeftClose, PanelLeft } from 'lucide-react';
import { AppSidebar, ViewMode } from '@/components/AppSidebar';
import { DashboardHeader } from '@/components/DashboardHeader';
import { KanbanColumn } from '@/components/KanbanColumn';
import { ClientView } from '@/components/ClientView';
import { PersonView } from '@/components/PersonView';
import { SettingsView } from '@/components/SettingsView';
import { ArchivedView } from '@/components/ArchivedView';

import { AddDemandDialog } from '@/components/AddDemandDialog';
import { EditDemandDialog } from '@/components/EditDemandDialog';
import { DemandFilters, FilterState, SortOption } from '@/components/DemandFilters';
import { useDemands } from '@/hooks/useDemands';
import { useSettings } from '@/hooks/useSettings';
import { Demand, DemandStatus } from '@/types/demand';

const COLUMNS: DemandStatus[] = ['todo', 'in_progress', 'done'];

const PRIORITY_ORDER: Record<string, number> = { high: 3, medium: 2, low: 1 };

function sortDemands(demands: Demand[], sort: SortOption): Demand[] {
  if (sort === 'none') return demands;
  const sorted = [...demands];
  switch (sort) {
    case 'due_asc':
      return sorted.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    case 'due_desc':
      return sorted.sort((a, b) => b.dueDate.localeCompare(a.dueDate));
    case 'priority_desc':
      return sorted.sort((a, b) => (PRIORITY_ORDER[b.priority] || 0) - (PRIORITY_ORDER[a.priority] || 0));
    case 'priority_asc':
      return sorted.sort((a, b) => (PRIORITY_ORDER[a.priority] || 0) - (PRIORITY_ORDER[b.priority] || 0));
    case 'title_asc':
      return sorted.sort((a, b) => a.title.localeCompare(b.title));
    default:
      return sorted;
  }
}

const Index = () => {
  const { demands, addDemand, updateDemandStatus, deleteDemand, updateDemand, archiveDemand, unarchiveDemand } = useDemands();
  const {
    settings,
    addClient, removeClient,
    addType, removeType,
    addMember, removeMember, updateMemberColor,
    addPriority, removePriority,
  } = useSettings();
  const [search, setSearch] = useState('');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editingDemand, setEditingDemand] = useState<Demand | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');
  const [filters, setFilters] = useState<FilterState>({ client: '', priority: '', type: '', assignee: '', dueDateFrom: '', dueDateTo: '' });
  const [sort, setSort] = useState<SortOption>('none');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const activeDemands = useMemo(() => demands.filter((d) => !d.archived), [demands]);
  const archivedDemands = useMemo(() => demands.filter((d) => d.archived), [demands]);

  const filteredDemands = useMemo(() => {
    let result = activeDemands;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.client.toLowerCase().includes(q) ||
          d.assignee?.toLowerCase().includes(q)
      );
    }
    if (filters.client) result = result.filter((d) => d.client === filters.client);
    if (filters.priority) result = result.filter((d) => d.priority === filters.priority);
    if (filters.type) result = result.filter((d) => d.type === filters.type);
    if (filters.assignee) result = result.filter((d) => d.assignee === filters.assignee);
    if (filters.dueDateFrom) result = result.filter((d) => d.dueDate >= filters.dueDateFrom);
    if (filters.dueDateTo) result = result.filter((d) => d.dueDate <= filters.dueDateTo);
    return sortDemands(result, sort);
  }, [activeDemands, search, filters, sort]);

  const memberNames = useMemo(() => settings.members.map((m) => m.name), [settings.members]);

  const typeLabels = useMemo(() => {
    const map: Record<string, string> = {};
    settings.types.forEach((t) => { map[t.key] = t.label; });
    return map;
  }, [settings.types]);

  const priorityLabels = useMemo(() => {
    const map: Record<string, string> = {};
    settings.priorities.forEach((p) => { map[p.key] = p.label; });
    return map;
  }, [settings.priorities]);

  const showSort = viewMode === 'kanban' || viewMode === 'people' || viewMode === 'clients';

  return (
    <div className="flex min-h-screen bg-background">
      <div className={`transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-0'} overflow-hidden shrink-0 bg-sidebar`}>
        <AppSidebar
          onAddDemand={() => setAddDialogOpen(true)}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          archivedCount={archivedDemands.length}
        />
      </div>

      <main className="flex-1 p-8 overflow-auto">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="mb-4 inline-flex items-center justify-center rounded-lg border border-border bg-card p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          title={sidebarOpen ? 'Esconder menu' : 'Mostrar menu'}
        >
          {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeft size={18} />}
        </button>
        {(viewMode === 'kanban' || viewMode === 'clients' || viewMode === 'people') && (
          <>
            <DashboardHeader
              search={search}
              onSearchChange={setSearch}
              totalDemands={activeDemands.filter((d) => d.status !== 'done').length}
            />
            <DemandFilters
              filters={filters}
              onFiltersChange={setFilters}
              clients={settings.clients}
              members={memberNames}
              sort={showSort ? sort : undefined}
              onSortChange={showSort ? setSort : undefined}
              typeLabels={typeLabels}
              priorityLabels={priorityLabels}
            />
          </>
        )}

        {viewMode === 'kanban' && (
          <div className="flex gap-6 overflow-x-auto pb-4">
            {COLUMNS.map((status) => (
              <KanbanColumn
                key={status}
                status={status}
                demands={filteredDemands.filter((d) => d.status === status)}
                onDeleteDemand={deleteDemand}
                onDropDemand={updateDemandStatus}
                onEditDemand={setEditingDemand}
                onArchiveDemand={archiveDemand}
                members={settings.members}
                typeLabels={typeLabels}
              />
            ))}
          </div>
        )}

        {viewMode === 'clients' && (
          <ClientView
            demands={filteredDemands}
            onEditDemand={setEditingDemand}
            onDropDemand={updateDemandStatus}
            onArchiveDemand={archiveDemand}
            typeLabels={typeLabels}
            members={settings.members}
          />
        )}

        {viewMode === 'people' && (
          <PersonView
            demands={filteredDemands}
            members={settings.members}
            onEditDemand={setEditingDemand}
            onDropDemand={updateDemandStatus}
            onArchiveDemand={archiveDemand}
            typeLabels={typeLabels}
          />
        )}

        {viewMode === 'archived' && (
          <ArchivedView
            demands={archivedDemands}
            typeLabels={typeLabels}
            onUnarchive={unarchiveDemand}
            onDelete={deleteDemand}
          />
        )}

        {viewMode === 'settings' && (
          <SettingsView
            settings={settings}
            onAddClient={addClient}
            onRemoveClient={removeClient}
            onAddType={addType}
            onRemoveType={removeType}
            onAddMember={addMember}
            onRemoveMember={removeMember}
            onUpdateMemberColor={updateMemberColor}
            onAddPriority={addPriority}
            onRemovePriority={removePriority}
          />
        )}
      </main>

      <button
        onClick={() => setAddDialogOpen(true)}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground shadow-lg transition-all hover:scale-105 hover:shadow-xl active:scale-95"
      >
        <Plus size={20} />
        Nova Demanda
      </button>

      <AddDemandDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        onAdd={addDemand}
        clients={settings.clients}
        members={settings.members}
        typeLabels={typeLabels}
        priorityLabels={priorityLabels}
      />

      <EditDemandDialog
        demand={editingDemand}
        open={!!editingDemand}
        onOpenChange={(open) => { if (!open) setEditingDemand(null); }}
        onSave={updateDemand}
        members={settings.members}
        typeLabels={typeLabels}
        priorityLabels={priorityLabels}
      />
    </div>
  );
};

export default Index;
