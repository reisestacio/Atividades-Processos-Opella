import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { MemberWithColor, getNextColor } from '@/lib/memberColors';

export interface SettingsData {
  clients: string[];
  types: { key: string; label: string }[];
  members: MemberWithColor[];
  priorities: { key: string; label: string }[];
}

const EMPTY_SETTINGS: SettingsData = {
  clients: [],
  types: [],
  members: [],
  priorities: [],
};

function normalizeMembersFromDb(raw: any): MemberWithColor[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((m: any, i: number) => {
    if (typeof m === 'string') {
      return { name: m, color: getNextColor(raw.slice(0, i).filter((x: any) => typeof x !== 'string').map((x: any) => x.color)) };
    }
    return { name: m.name, color: m.color };
  });
}

export function useSettings() {
  const [settings, setSettings] = useState<SettingsData>(EMPTY_SETTINGS);

  const fetchSettings = useCallback(async () => {
    const { data, error } = await supabase.from('settings').select('key, value');
    if (error) {
      toast({ title: 'Erro ao carregar configurações', description: error.message, variant: 'destructive' });
      return;
    }
    const map: Record<string, any> = {};
    (data as { key: string; value: any }[]).forEach((row) => { map[row.key] = row.value; });
    setSettings({
      clients: map.clients || [],
      types: map.types || [],
      members: normalizeMembersFromDb(map.members),
      priorities: map.priorities || [],
    });
  }, []);

  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  const updateSettingKey = useCallback(async (key: string, value: any) => {
    const { error } = await supabase.from('settings').update({ value }).eq('key', key);
    if (error) {
      toast({ title: 'Erro ao salvar configuração', description: error.message, variant: 'destructive' });
    }
  }, []);

  const addClient = useCallback((name: string) => {
    setSettings((prev) => {
      const updated = [...prev.clients, name].sort();
      updateSettingKey('clients', updated);
      return { ...prev, clients: updated };
    });
  }, [updateSettingKey]);

  const removeClient = useCallback((name: string) => {
    setSettings((prev) => {
      const updated = prev.clients.filter((c) => c !== name);
      updateSettingKey('clients', updated);
      return { ...prev, clients: updated };
    });
  }, [updateSettingKey]);

  const addType = useCallback((key: string, label: string) => {
    setSettings((prev) => {
      const updated = [...prev.types, { key, label }];
      updateSettingKey('types', updated);
      return { ...prev, types: updated };
    });
  }, [updateSettingKey]);

  const removeType = useCallback((key: string) => {
    setSettings((prev) => {
      const updated = prev.types.filter((t) => t.key !== key);
      updateSettingKey('types', updated);
      return { ...prev, types: updated };
    });
  }, [updateSettingKey]);

  const addMember = useCallback((name: string) => {
    setSettings((prev) => {
      const usedColors = prev.members.map((m) => m.color);
      const color = getNextColor(usedColors);
      const updated = [...prev.members, { name, color }].sort((a, b) => a.name.localeCompare(b.name));
      updateSettingKey('members', updated);
      return { ...prev, members: updated };
    });
  }, [updateSettingKey]);

  const removeMember = useCallback((name: string) => {
    setSettings((prev) => {
      const updated = prev.members.filter((m) => m.name !== name);
      updateSettingKey('members', updated);
      return { ...prev, members: updated };
    });
  }, [updateSettingKey]);

  const updateMemberColor = useCallback((name: string, color: string) => {
    setSettings((prev) => {
      const updated = prev.members.map((m) => m.name === name ? { ...m, color } : m);
      updateSettingKey('members', updated);
      return { ...prev, members: updated };
    });
  }, [updateSettingKey]);

  const addPriority = useCallback((key: string, label: string) => {
    setSettings((prev) => {
      const updated = [...prev.priorities, { key, label }];
      updateSettingKey('priorities', updated);
      return { ...prev, priorities: updated };
    });
  }, [updateSettingKey]);

  const removePriority = useCallback((key: string) => {
    setSettings((prev) => {
      const updated = prev.priorities.filter((p) => p.key !== key);
      updateSettingKey('priorities', updated);
      return { ...prev, priorities: updated };
    });
  }, [updateSettingKey]);

  return {
    settings,
    addClient, removeClient,
    addType, removeType,
    addMember, removeMember, updateMemberColor,
    addPriority, removePriority,
  };
}
