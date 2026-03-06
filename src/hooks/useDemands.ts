import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Demand, DemandStatus, DemandComment, DemandAttachment } from '@/types/demand';
import { toast } from '@/hooks/use-toast';

interface DbDemand {
  id: string;
  title: string;
  description: string;
  client: string;
  status: string;
  priority: string;
  type: string;
  due_date: string;
  estimated_minutes: number | null;
  assignee: string | null;
  archived: boolean;
  comments: DemandComment[];
  attachments: DemandAttachment[];
  created_at: string;
}

function dbToDemand(d: DbDemand): Demand {
  return {
    id: d.id,
    title: d.title,
    description: d.description,
    client: d.client,
    status: d.status as Demand['status'],
    priority: d.priority as Demand['priority'],
    type: d.type as Demand['type'],
    dueDate: d.due_date,
    estimatedMinutes: d.estimated_minutes ?? undefined,
    assignee: d.assignee || undefined,
    archived: d.archived,
    comments: (d.comments as DemandComment[]) || [],
    attachments: (d.attachments as DemandAttachment[]) || [],
    createdAt: d.created_at?.split('T')[0] || '',
  };
}

export function useDemands() {
  const [demands, setDemands] = useState<Demand[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDemands = useCallback(async () => {
    const { data, error } = await supabase
      .from('demands')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      toast({ title: 'Erro ao carregar demandas', description: error.message, variant: 'destructive' });
      return;
    }
    setDemands((data as unknown as DbDemand[]).map(dbToDemand));
    setLoading(false);
  }, []);

  useEffect(() => { fetchDemands(); }, [fetchDemands]);

  const addDemand = useCallback(async (demand: Omit<Demand, 'id' | 'createdAt'>) => {
    const { error } = await supabase.from('demands').insert({
      title: demand.title,
      description: demand.description,
      client: demand.client,
      status: demand.status,
      priority: demand.priority,
      type: demand.type,
      due_date: demand.dueDate,
      estimated_minutes: demand.estimatedMinutes ?? null,
      assignee: demand.assignee || null,
      comments: (demand.comments || []) as any,
      attachments: (demand.attachments || []) as any,
    });
    if (error) {
      toast({ title: 'Erro ao criar demanda', description: error.message, variant: 'destructive' });
      return;
    }
    fetchDemands();
  }, [fetchDemands]);

  const updateDemandStatus = useCallback(async (id: string, status: DemandStatus) => {
    const { error } = await supabase.from('demands').update({ status }).eq('id', id);
    if (error) {
      toast({ title: 'Erro ao atualizar status', description: error.message, variant: 'destructive' });
      return;
    }
    setDemands((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)));
  }, []);

  const deleteDemand = useCallback(async (id: string) => {
    const { error } = await supabase.from('demands').delete().eq('id', id);
    if (error) {
      toast({ title: 'Erro ao deletar demanda', description: error.message, variant: 'destructive' });
      return;
    }
    setDemands((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const updateDemand = useCallback(async (updated: Demand) => {
    const { error } = await supabase.from('demands').update({
      title: updated.title,
      description: updated.description,
      client: updated.client,
      status: updated.status,
      priority: updated.priority,
      type: updated.type,
      due_date: updated.dueDate,
      estimated_minutes: updated.estimatedMinutes ?? null,
      assignee: updated.assignee || null,
      comments: (updated.comments || []) as any,
      attachments: (updated.attachments || []) as any,
    }).eq('id', updated.id);
    if (error) {
      toast({ title: 'Erro ao atualizar demanda', description: error.message, variant: 'destructive' });
      return;
    }
    setDemands((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
  }, []);

  const archiveDemand = useCallback(async (id: string) => {
    const { error } = await supabase.from('demands').update({ archived: true }).eq('id', id);
    if (error) {
      toast({ title: 'Erro ao arquivar demanda', description: error.message, variant: 'destructive' });
      return;
    }
    setDemands((prev) => prev.map((d) => (d.id === id ? { ...d, archived: true } : d)));
  }, []);

  const unarchiveDemand = useCallback(async (id: string) => {
    const { error } = await supabase.from('demands').update({ archived: false }).eq('id', id);
    if (error) {
      toast({ title: 'Erro ao desarquivar demanda', description: error.message, variant: 'destructive' });
      return;
    }
    setDemands((prev) => prev.map((d) => (d.id === id ? { ...d, archived: false } : d)));
  }, []);

  return { demands, loading, addDemand, updateDemandStatus, deleteDemand, updateDemand, archiveDemand, unarchiveDemand };
}
