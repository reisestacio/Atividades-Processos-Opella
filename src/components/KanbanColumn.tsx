import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Demand, DemandStatus, STATUS_LABELS } from '@/types/demand';
import { DemandCard } from './DemandCard';
import { MemberWithColor } from '@/lib/memberColors';

interface KanbanColumnProps {
  status: DemandStatus;
  demands: Demand[];
  onDeleteDemand: (id: string) => void;
  onDropDemand: (id: string, status: DemandStatus) => void;
  onEditDemand: (demand: Demand) => void;
  onArchiveDemand?: (id: string) => void;
  members?: MemberWithColor[];
  typeLabels?: Record<string, string>;
}

const columnAccent: Record<DemandStatus, string> = {
  todo: 'bg-info',
  in_progress: 'bg-warning',
  done: 'bg-success',
};

const columnDropBorder: Record<DemandStatus, string> = {
  todo: 'border-info/40',
  in_progress: 'border-warning/40',
  done: 'border-success/40',
};

const columnDropBg: Record<DemandStatus, string> = {
  todo: 'bg-info/5',
  in_progress: 'bg-warning/5',
  done: 'bg-success/5',
};

export function KanbanColumn({ status, demands, onDeleteDemand, onDropDemand, onEditDemand, onArchiveDemand, members = [], typeLabels }: KanbanColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    // Only leave if we're actually leaving the column, not entering a child
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const demandId = e.dataTransfer.getData('demandId');
    if (demandId) {
      onDropDemand(demandId, status);
    }
  };

  return (
    <div
      className={`flex-1 min-w-[300px] max-w-[400px] rounded-xl p-3 transition-all duration-200 border-2 border-dashed ${
        isDragOver
          ? `${columnDropBorder[status]} ${columnDropBg[status]} scale-[1.01]`
          : 'border-transparent'
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="flex items-center gap-2 mb-4">
        <div className={`w-2 h-2 rounded-full ${columnAccent[status]} ${isDragOver ? 'animate-pulse' : ''}`} />
        <h2 className="font-display font-semibold text-sm text-foreground">
          {STATUS_LABELS[status]}
        </h2>
        <span className="ml-auto text-xs font-medium text-muted-foreground bg-secondary rounded-full px-2 py-0.5">
          {demands.length}
        </span>
      </div>

      <div className="space-y-3 min-h-[60px]">
        <AnimatePresence mode="popLayout">
          {demands.map((demand) => (
            <motion.div
              key={demand.id}
              layout
              draggable
              onDragStart={(e: any) => {
                e.dataTransfer?.setData('demandId', demand.id);
                setDraggingId(demand.id);
                // Add a slight delay so the ghost image captures current state
                setTimeout(() => {
                  e.target?.classList?.add('opacity-40', 'scale-95', 'rotate-1');
                }, 0);
              }}
              onDragEnd={(e: any) => {
                setDraggingId(null);
                e.target?.classList?.remove('opacity-40', 'scale-95', 'rotate-1');
              }}
              className={`transition-all duration-200 cursor-grab active:cursor-grabbing ${
                draggingId === demand.id ? 'opacity-40 scale-95 rotate-1' : ''
              }`}
            >
              <DemandCard demand={demand} onEdit={onEditDemand} onArchive={onArchiveDemand} members={members} typeLabels={typeLabels} />
            </motion.div>
          ))}
        </AnimatePresence>

        {isDragOver && demands.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xs text-muted-foreground text-center py-6 border border-dashed border-border rounded-lg"
          >
            Soltar aqui
          </motion.div>
        )}
      </div>
    </div>
  );
}
