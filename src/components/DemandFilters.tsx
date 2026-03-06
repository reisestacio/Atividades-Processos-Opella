import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, ArrowUpDown } from 'lucide-react';
import { DemandPriority, DemandType } from '@/types/demand';

export type SortOption = 'none' | 'due_asc' | 'due_desc' | 'priority_desc' | 'priority_asc' | 'title_asc';

export interface FilterState {
  client: string;
  priority: string;
  type: string;
  assignee: string;
  dueDateFrom: string;
  dueDateTo: string;
}

interface DemandFiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  clients: string[];
  members: string[];
  sort?: SortOption;
  onSortChange?: (sort: SortOption) => void;
  typeLabels?: Record<string, string>;
  priorityLabels?: Record<string, string>;
}

const EMPTY = '__all__';

const SORT_LABELS: Record<SortOption, string> = {
  none: 'Sem ordenação',
  due_asc: 'Entrega ↑ (próxima)',
  due_desc: 'Entrega ↓ (distante)',
  priority_desc: 'Prioridade ↓ (alta)',
  priority_asc: 'Prioridade ↑ (baixa)',
  title_asc: 'Título A-Z',
};

export function DemandFilters({ filters, onFiltersChange, clients, members, sort, onSortChange, typeLabels = {}, priorityLabels = {} }: DemandFiltersProps) {
  const hasFilters = filters.client || filters.priority || filters.type || filters.assignee || filters.dueDateFrom || filters.dueDateTo;

  const update = (key: keyof FilterState, value: string) => {
    onFiltersChange({ ...filters, [key]: value === EMPTY ? '' : value });
  };

  const clearAll = () => {
    onFiltersChange({ client: '', priority: '', type: '', assignee: '', dueDateFrom: '', dueDateTo: '' });
    if (onSortChange) onSortChange('none');
  };

  return (
    <div className="flex items-center gap-3 mb-6 flex-wrap">
      <Select value={filters.client || EMPTY} onValueChange={(v) => update('client', v)}>
        <SelectTrigger className="w-[160px] h-9 text-xs">
          <SelectValue placeholder="Cliente" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={EMPTY}>Todos os clientes</SelectItem>
          {clients.map((c) => (
            <SelectItem key={c} value={c}>{c}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filters.priority || EMPTY} onValueChange={(v) => update('priority', v)}>
        <SelectTrigger className="w-[140px] h-9 text-xs">
          <SelectValue placeholder="Prioridade" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={EMPTY}>Todas prioridades</SelectItem>
          {Object.entries(priorityLabels).map(([key, label]) => (
            <SelectItem key={key} value={key}>{label}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filters.type || EMPTY} onValueChange={(v) => update('type', v)}>
        <SelectTrigger className="w-[140px] h-9 text-xs">
          <SelectValue placeholder="Tipo" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={EMPTY}>Todos os tipos</SelectItem>
          {Object.entries(typeLabels).map(([key, label]) => (
            <SelectItem key={key} value={key}>{label}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filters.assignee || EMPTY} onValueChange={(v) => update('assignee', v)}>
        <SelectTrigger className="w-[150px] h-9 text-xs">
          <SelectValue placeholder="Responsável" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={EMPTY}>Todas pessoas</SelectItem>
          {members.map((m) => (
            <SelectItem key={m} value={m}>{m}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex items-center gap-1.5">
        <div className="relative">
          <Input
            type="date"
            value={filters.dueDateFrom}
            onChange={(e) => update('dueDateFrom', e.target.value)}
            className="w-[140px] h-9 text-xs"
            title="Entrega a partir de"
          />
          {!filters.dueDateFrom && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">A partir de</span>
          )}
        </div>
        <span className="text-xs text-muted-foreground">–</span>
        <div className="relative">
          <Input
            type="date"
            value={filters.dueDateTo}
            onChange={(e) => update('dueDateTo', e.target.value)}
            className="w-[140px] h-9 text-xs"
            title="Entrega até"
          />
          {!filters.dueDateTo && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">Até</span>
          )}
        </div>
      </div>

      {onSortChange && (
        <Select value={sort || 'none'} onValueChange={(v) => onSortChange(v as SortOption)}>
          <SelectTrigger className="w-[170px] h-9 text-xs">
            <div className="flex items-center gap-1.5">
              <ArrowUpDown size={12} />
              <SelectValue placeholder="Ordenar" />
            </div>
          </SelectTrigger>
          <SelectContent>
            {Object.entries(SORT_LABELS).map(([key, label]) => (
              <SelectItem key={key} value={key}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={clearAll} className="h-9 text-xs text-muted-foreground">
          <X size={14} className="mr-1" />
          Limpar
        </Button>
      )}
    </div>
  );
}
