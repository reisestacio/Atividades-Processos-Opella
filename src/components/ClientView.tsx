import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, ChevronDown, ChevronRight, ChevronsDownUp, ChevronsUpDown } from 'lucide-react';
import { Demand, DemandStatus, STATUS_LABELS } from '@/types/demand';
import { DemandCard } from './DemandCard';
import { MemberWithColor } from '@/lib/memberColors';

interface ClientViewProps {
  demands: Demand[];
  onEditDemand: (demand: Demand) => void;
  onDropDemand: (id: string, status: DemandStatus) => void;
  onArchiveDemand?: (id: string) => void;
  typeLabels?: Record<string, string>;
  members?: MemberWithColor[];
}

const COLUMNS: DemandStatus[] = ['todo', 'in_progress', 'done'];

const columnAccent: Record<DemandStatus, string> = {
  todo: 'border-info',
  in_progress: 'border-warning',
  done: 'border-success',
};

const columnDot: Record<DemandStatus, string> = {
  todo: 'bg-info',
  in_progress: 'bg-warning',
  done: 'bg-success',
};

const columnDropBg: Record<DemandStatus, string> = {
  todo: 'bg-info/5',
  in_progress: 'bg-warning/5',
  done: 'bg-success/5',
};

export function ClientView({ demands, onEditDemand, onDropDemand, onArchiveDemand, typeLabels, members = [] }: ClientViewProps) {
  const [dragOverCell, setDragOverCell] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [collapsedClients, setCollapsedClients] = useState<Set<string>>(new Set());

  const clients = useMemo(() => {
    const clientMap = new Map<string, Demand[]>();
    demands.forEach((d) => {
      const list = clientMap.get(d.client) || [];
      list.push(d);
      clientMap.set(d.client, list);
    });
    return Array.from(clientMap.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [demands]);

  const toggleCollapse = (client: string) => {
    setCollapsedClients((prev) => {
      const next = new Set(prev);
      if (next.has(client)) next.delete(client);
      else next.add(client);
      return next;
    });
  };

  const handleDragOver = (e: React.DragEvent, cellKey: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverCell(cellKey);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDragOverCell(null);
    }
  };

  const handleDrop = (e: React.DragEvent, status: DemandStatus) => {
    e.preventDefault();
    setDragOverCell(null);
    const demandId = e.dataTransfer.getData('demandId');
    if (demandId) {
      onDropDemand(demandId, status);
    }
  };

  const allCollapsed = clients.length > 0 && clients.every(([c]) => collapsedClients.has(c));

  const toggleAll = () => {
    if (allCollapsed) {
      setCollapsedClients(new Set());
    } else {
      setCollapsedClients(new Set(clients.map(([c]) => c)));
    }
  };

  return (
    <div className="space-y-4">
      {/* Header row */}
      <div className="flex items-center gap-3">
        <div className="w-[220px] flex items-center">
          {clients.length > 0 && (
            <button
              onClick={toggleAll}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded-md hover:bg-secondary"
            >
              {allCollapsed ? <ChevronsUpDown size={14} /> : <ChevronsDownUp size={14} />}
              {allCollapsed ? 'Expandir todos' : 'Agrupar todos'}
            </button>
          )}
        </div>
        {COLUMNS.map((status) => (
          <div key={status} className="flex-1 flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary/60">
            <div className={`w-2 h-2 rounded-full ${columnDot[status]}`} />
            <span className="font-display font-semibold text-xs text-foreground uppercase tracking-wide">
              {STATUS_LABELS[status]}
            </span>
          </div>
        ))}
      </div>

      {/* Client rows */}
      {clients.map(([client, clientDemands]) => {
        const isCollapsed = collapsedClients.has(client);
        const countByStatus = COLUMNS.map((s) => clientDemands.filter((d) => d.status === s).length);

        return (
          <motion.div
            key={client}
            layout
            className="rounded-xl border border-border bg-card/50 overflow-hidden"
          >
            {/* Client header row */}
            <button
              onClick={() => toggleCollapse(client)}
              className="w-full grid grid-cols-[220px_1fr_1fr_1fr] gap-3 items-center px-1 py-3 hover:bg-muted/30 transition-colors"
            >
              <div className="flex items-center gap-3 px-3">
                <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                  <Briefcase size={16} className="text-accent" />
                </div>
                <div className="text-left min-w-0">
                  <span className="font-display font-semibold text-sm text-foreground block truncate">{client}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {clientDemands.length} demanda{clientDemands.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="ml-auto text-muted-foreground">
                  {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                </div>
              </div>
              {/* Mini counters when collapsed */}
              {COLUMNS.map((status, i) => (
                <div key={status} className="flex items-center justify-center">
                  {isCollapsed && (
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                      countByStatus[i] > 0 ? 'bg-secondary text-foreground' : 'text-muted-foreground'
                    }`}>
                      {countByStatus[i]}
                    </span>
                  )}
                </div>
              ))}
            </button>

            {/* Expandable content */}
            <AnimatePresence initial={false}>
              {!isCollapsed && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-[220px_1fr_1fr_1fr] gap-3 px-1 pb-3">
                    <div />
                    {COLUMNS.map((status) => {
                      const statusDemands = clientDemands.filter((d) => d.status === status);
                      const cellKey = `${client}-${status}`;
                      const isOver = dragOverCell === cellKey;
                      return (
                        <div
                          key={status}
                          className={`rounded-lg p-2 min-h-[80px] transition-all duration-200 ${
                            isOver
                              ? `${columnDropBg[status]} border-2 border-dashed ${columnAccent[status]}`
                              : 'border-2 border-transparent'
                          }`}
                          onDragOver={(e) => handleDragOver(e, cellKey)}
                          onDragLeave={handleDragLeave}
                          onDrop={(e) => handleDrop(e, status)}
                        >
                          <div className="space-y-2">
                            <AnimatePresence mode="popLayout">
                              {statusDemands.map((demand) => (
                                <motion.div
                                  key={demand.id}
                                  layout
                                  initial={{ opacity: 0, scale: 0.95 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.95 }}
                                  draggable
                                  onDragStart={(e: any) => {
                                    e.dataTransfer?.setData('demandId', demand.id);
                                    setDraggingId(demand.id);
                                  }}
                                  onDragEnd={() => setDraggingId(null)}
                                  className={`transition-all duration-200 cursor-grab active:cursor-grabbing ${
                                    draggingId === demand.id ? 'opacity-40 scale-95 rotate-1' : ''
                                  }`}
                                >
                                  <DemandCard
                                    demand={demand}
                                    onEdit={onEditDemand}
                                    onArchive={onArchiveDemand}
                                    members={members}
                                    typeLabels={typeLabels}
                                  />
                                </motion.div>
                              ))}
                            </AnimatePresence>
                            {statusDemands.length === 0 && isOver && (
                              <div className="text-[10px] text-muted-foreground text-center py-6 rounded-lg">
                                Soltar aqui
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}

      {clients.length === 0 && (
        <div className="text-center py-16 text-sm text-muted-foreground">
          <Briefcase size={32} className="mx-auto mb-3 opacity-30" />
          Nenhuma demanda encontrada
        </div>
      )}
    </div>
  );
}