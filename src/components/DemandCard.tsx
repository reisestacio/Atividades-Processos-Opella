import { motion } from 'framer-motion';
import { Calendar, Pencil, Archive, Paperclip } from 'lucide-react';
import { Demand, PRIORITY_LABELS } from '@/types/demand';
import { MemberWithColor } from '@/lib/memberColors';

interface DemandCardProps {
  demand: Demand;
  onEdit: (demand: Demand) => void;
  onArchive?: (id: string) => void;
  members?: MemberWithColor[];
  typeLabels?: Record<string, string>;
}

const priorityClasses: Record<string, string> = {
  high: 'bg-destructive/10 text-destructive',
  medium: 'bg-warning/10 text-warning',
  low: 'bg-success/10 text-success',
};

export function DemandCard({ demand, onEdit, onArchive, members = [], typeLabels }: DemandCardProps) {
  const memberColor = demand.assignee ? members.find((m) => m.name === demand.assignee)?.color : undefined;
  const resolvedTypeLabel = typeLabels?.[demand.type] || demand.type;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      onClick={() => onEdit(demand)}
      className="group bg-card rounded-xl p-4 shadow-sm border border-border hover:shadow-md transition-shadow cursor-pointer w-full max-w-[380px]"
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
          {resolvedTypeLabel}
        </span>
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(demand); }}
            className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-secondary"
          >
            <Pencil size={16} />
          </button>
          {onArchive && (
            <button
              onClick={(e) => { e.stopPropagation(); onArchive(demand.id); }}
              className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-secondary"
              title="Arquivar"
            >
              <Archive size={16} />
            </button>
          )}
        </div>
      </div>

      <h3 className="font-display font-semibold text-sm text-card-foreground mb-1 leading-tight">
        {demand.title}
      </h3>
      <p className="text-xs text-muted-foreground mb-3 line-clamp-1">
        {demand.description}
      </p>

      <div className="flex items-center justify-between">
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${priorityClasses[demand.priority]}`}>
          {PRIORITY_LABELS[demand.priority]}
        </span>
        <div className="flex items-center gap-2 text-muted-foreground">
          {demand.assignee && (
            <span className="flex items-center gap-1 text-[10px]">
              <span
                className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold shrink-0"
                style={{
                  backgroundColor: memberColor || 'hsl(var(--muted))',
                  color: memberColor ? '#fff' : 'hsl(var(--muted-foreground))',
                }}
              >
                {demand.assignee.charAt(0).toUpperCase()}
              </span>
              {demand.assignee}
            </span>
          )}
          <span className="flex items-center gap-1 text-[10px]">
            <Calendar size={10} />
            {new Date(demand.dueDate + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
          </span>
          {demand.estimatedMinutes != null && (
            <span className="flex items-center gap-1 text-[10px] text-info" title="Tempo esperado">
              ~{demand.estimatedMinutes}min
            </span>
          )}
          {demand.attachments && demand.attachments.length > 0 && (
            <span className="flex items-center gap-1 text-[10px] text-muted-foreground" title="Anexos">
              <Paperclip size={10} />
              {demand.attachments.length}
            </span>
          )}
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-border">
        <p className="text-[10px] font-medium text-muted-foreground">{demand.client}</p>
      </div>
    </motion.div>
  );
}
