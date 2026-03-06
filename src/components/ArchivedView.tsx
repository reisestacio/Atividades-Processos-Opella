import { AnimatePresence, motion } from 'framer-motion';
import { ArchiveRestore, Calendar, User, Trash2 } from 'lucide-react';
import { Demand, PRIORITY_LABELS, STATUS_LABELS } from '@/types/demand';

interface ArchivedViewProps {
  demands: Demand[];
  onUnarchive: (id: string) => void;
  onDelete: (id: string) => void;
  typeLabels?: Record<string, string>;
}

const priorityClasses: Record<string, string> = {
  high: 'bg-destructive/10 text-destructive',
  medium: 'bg-warning/10 text-warning',
  low: 'bg-success/10 text-success',
};

export function ArchivedView({ demands, onUnarchive, onDelete, typeLabels }: ArchivedViewProps) {
  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h2 className="font-display text-xl font-bold text-foreground mb-1">Arquivadas</h2>
        <p className="text-sm text-muted-foreground">{demands.length} demanda{demands.length !== 1 ? 's' : ''} arquivada{demands.length !== 1 ? 's' : ''}</p>
      </div>

      {demands.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-12 text-center">
          <p className="text-sm text-muted-foreground">Nenhuma demanda arquivada</p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {demands.map((demand) => (
              <motion.div
                key={demand.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="group bg-card rounded-xl p-4 border border-border flex items-center gap-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                      {typeLabels?.[demand.type] || demand.type}
                    </span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${priorityClasses[demand.priority]}`}>
                      {PRIORITY_LABELS[demand.priority]}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{STATUS_LABELS[demand.status]}</span>
                  </div>
                  <h4 className="font-display font-semibold text-sm text-foreground truncate">{demand.title}</h4>
                  <div className="flex items-center gap-3 mt-1 text-muted-foreground">
                    <span className="text-xs">{demand.client}</span>
                    {demand.assignee && (
                      <span className="flex items-center gap-1 text-xs">
                        <User size={10} />
                        {demand.assignee}
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-xs">
                      <Calendar size={10} />
                      {new Date(demand.dueDate + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onUnarchive(demand.id)}
                    className="flex items-center gap-1 text-xs font-medium text-accent hover:text-accent/80 transition-colors px-2 py-1 rounded-md bg-accent/10"
                    title="Desarquivar"
                  >
                    <ArchiveRestore size={14} />
                    Restaurar
                  </button>
                  <button
                    onClick={() => onDelete(demand.id)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                    title="Excluir permanentemente"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
