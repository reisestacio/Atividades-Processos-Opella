import { useState } from 'react';
import { Plus, X, Users, Tag, UserCircle, Flag } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { SettingsData } from '@/hooks/useSettings';
import { MEMBER_COLORS } from '@/lib/memberColors';

interface SettingsViewProps {
  settings: SettingsData;
  onAddClient: (name: string) => void;
  onRemoveClient: (name: string) => void;
  onAddType: (key: string, label: string) => void;
  onRemoveType: (key: string) => void;
  onAddMember: (name: string) => void;
  onRemoveMember: (name: string) => void;
  onUpdateMemberColor: (name: string, color: string) => void;
  onAddPriority: (key: string, label: string) => void;
  onRemovePriority: (key: string) => void;
}

interface SettingSectionProps {
  title: string;
  icon: React.ReactNode;
  items: { key: string; label: string; color?: string }[];
  onAdd: (value: string) => void;
  onRemove: (key: string) => void;
  placeholder: string;
}

function SettingSection({ title, icon, items, onAdd, onRemove, placeholder }: SettingSectionProps) {
  const [newValue, setNewValue] = useState('');

  const handleAdd = () => {
    const trimmed = newValue.trim();
    if (!trimmed) return;
    if (items.some((i) => i.label.toLowerCase() === trimmed.toLowerCase())) return;
    onAdd(trimmed);
    setNewValue('');
  };

  return (
    <div className="bg-card rounded-xl border border-border p-6">
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h3 className="font-display font-semibold text-foreground">{title}</h3>
        <span className="ml-auto text-xs font-medium text-muted-foreground bg-secondary rounded-full px-2 py-0.5">
          {items.length}
        </span>
      </div>

      <div className="flex gap-2 mb-4">
        <Input
          value={newValue}
          onChange={(e) => setNewValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder={placeholder}
          className="flex-1"
        />
        <Button onClick={handleAdd} size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90 shrink-0">
          <Plus size={16} />
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <div
            key={item.key}
            className="flex items-center gap-1.5 bg-secondary text-secondary-foreground rounded-lg px-3 py-1.5 text-sm group"
          >
            {item.color && (
              <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
            )}
            <span>{item.label}</span>
            <button
              onClick={() => onRemove(item.key)}
              className="text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
            >
              <X size={14} />
            </button>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-sm text-muted-foreground">Nenhum item cadastrado</p>
        )}
      </div>
    </div>
  );
}

function MemberColorPicker({ name, color, onColorChange }: { name: string; color: string; onColorChange: (color: string) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className="w-5 h-5 rounded-full shrink-0 ring-2 ring-transparent hover:ring-foreground/20 transition-all cursor-pointer"
          style={{ backgroundColor: color }}
          title="Escolher cor"
        />
      </PopoverTrigger>
      <PopoverContent className="w-auto p-3" align="start">
        <p className="text-xs font-medium text-muted-foreground mb-2">Cor de {name}</p>
        <div className="grid grid-cols-5 gap-2">
          {MEMBER_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => { onColorChange(c); setOpen(false); }}
              className={`w-7 h-7 rounded-full transition-all hover:scale-110 ${c === color ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background' : ''}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function MembersSection({
  members,
  onAdd,
  onRemove,
  onUpdateColor,
}: {
  members: { name: string; color: string }[];
  onAdd: (name: string) => void;
  onRemove: (name: string) => void;
  onUpdateColor: (name: string, color: string) => void;
}) {
  const [newValue, setNewValue] = useState('');

  const handleAdd = () => {
    const trimmed = newValue.trim();
    if (!trimmed) return;
    if (members.some((m) => m.name.toLowerCase() === trimmed.toLowerCase())) return;
    onAdd(trimmed);
    setNewValue('');
  };

  return (
    <div className="bg-card rounded-xl border border-border p-6">
      <div className="flex items-center gap-2 mb-4">
        <UserCircle size={18} className="text-accent" />
        <h3 className="font-display font-semibold text-foreground">Membros da Equipe</h3>
        <span className="ml-auto text-xs font-medium text-muted-foreground bg-secondary rounded-full px-2 py-0.5">
          {members.length}
        </span>
      </div>

      <div className="flex gap-2 mb-4">
        <Input
          value={newValue}
          onChange={(e) => setNewValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="Adicionar membro..."
          className="flex-1"
        />
        <Button onClick={handleAdd} size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90 shrink-0">
          <Plus size={16} />
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {members.map((m) => (
          <div
            key={m.name}
            className="flex items-center gap-2 bg-secondary text-secondary-foreground rounded-lg px-3 py-1.5 text-sm group"
          >
            <MemberColorPicker name={m.name} color={m.color} onColorChange={(c) => onUpdateColor(m.name, c)} />
            <span>{m.name}</span>
            <button
              onClick={() => onRemove(m.name)}
              className="text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
            >
              <X size={14} />
            </button>
          </div>
        ))}
        {members.length === 0 && (
          <p className="text-sm text-muted-foreground">Nenhum item cadastrado</p>
        )}
      </div>
    </div>
  );
}

export function SettingsView({
  settings,
  onAddClient, onRemoveClient,
  onAddType, onRemoveType,
  onAddMember, onRemoveMember, onUpdateMemberColor,
  onAddPriority, onRemovePriority,
}: SettingsViewProps) {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="font-display text-xl font-bold text-foreground mb-1">Configurações</h2>
        <p className="text-sm text-muted-foreground">Gerencie os dados base da sua agência</p>
      </div>

      <SettingSection
        title="Clientes"
        icon={<Users size={18} className="text-accent" />}
        items={settings.clients.map((c) => ({ key: c, label: c }))}
        onAdd={onAddClient}
        onRemove={onRemoveClient}
        placeholder="Adicionar cliente..."
      />

      <SettingSection
        title="Tipos de Demanda"
        icon={<Tag size={18} className="text-accent" />}
        items={settings.types}
        onAdd={(label) => onAddType(label.toLowerCase().replace(/\s+/g, '_'), label)}
        onRemove={onRemoveType}
        placeholder="Adicionar tipo..."
      />

      <MembersSection
        members={settings.members}
        onAdd={onAddMember}
        onRemove={onRemoveMember}
        onUpdateColor={onUpdateMemberColor}
      />

      <SettingSection
        title="Prioridades"
        icon={<Flag size={18} className="text-accent" />}
        items={settings.priorities}
        onAdd={(label) => onAddPriority(label.toLowerCase().replace(/\s+/g, '_'), label)}
        onRemove={onRemovePriority}
        placeholder="Adicionar prioridade..."
      />
    </div>
  );
}
