import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Send, MessageSquare } from 'lucide-react';
import { Demand, DemandComment, DemandAttachment, DemandPriority, DemandStatus, STATUS_LABELS } from '@/types/demand';
import { MemberWithColor } from '@/lib/memberColors';
import { FileAttachments } from '@/components/FileAttachments';

interface EditDemandDialogProps {
  demand: Demand | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (demand: Demand) => void;
  members: MemberWithColor[];
  typeLabels?: Record<string, string>;
  priorityLabels?: Record<string, string>;
}

export function EditDemandDialog({ demand, open, onOpenChange, onSave, members = [], typeLabels = {}, priorityLabels = {} }: EditDemandDialogProps) {
  const typeEntries = Object.entries(typeLabels);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [client, setClient] = useState('');
  const [priority, setPriority] = useState<DemandPriority>('medium');
  const [type, setType] = useState('');
  const [status, setStatus] = useState<DemandStatus>('todo');
  const [dueDate, setDueDate] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState('');
  const [assignee, setAssignee] = useState('');
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<DemandComment[]>([]);
  const [attachments, setAttachments] = useState<DemandAttachment[]>([]);

  useEffect(() => {
    if (demand) {
      setTitle(demand.title);
      setDescription(demand.description);
      setClient(demand.client);
      setPriority(demand.priority);
      setType(demand.type);
      setStatus(demand.status);
      setDueDate(demand.dueDate);
      setEstimatedMinutes(demand.estimatedMinutes != null ? String(demand.estimatedMinutes) : '');
      setAssignee(demand.assignee || '');
      setComments(demand.comments || []);
      setAttachments(demand.attachments || []);
    }
  }, [demand]);

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    const newComment: DemandComment = {
      id: Date.now().toString(),
      text: commentText.trim(),
      author: 'Você',
      createdAt: new Date().toISOString(),
    };
    setComments((prev) => [...prev, newComment]);
    setCommentText('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!demand || !title || !client || !dueDate) return;
    onSave({ ...demand, title, description, client, priority, type: type as any, status, dueDate, estimatedMinutes: estimatedMinutes ? Number(estimatedMinutes) : undefined, assignee: assignee || undefined, comments, attachments });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">Editar Demanda</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="edit-title">Título *</Label>
            <Input id="edit-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-description">Descrição</Label>
            <Textarea id="edit-description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-client">Cliente *</Label>
              <Input id="edit-client" value={client} onChange={(e) => setClient(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Responsável</Label>
              <Select value={assignee} onValueChange={setAssignee}>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {members.map((m) => (
                    <SelectItem key={m.name} value={m.name}>
                      <span className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full inline-block shrink-0" style={{ backgroundColor: m.color }} />
                        {m.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Tipo</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {typeEntries.map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Prioridade</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as DemandPriority)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(priorityLabels).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as DemandStatus)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(STATUS_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-dueDate">Prazo *</Label>
              <Input id="edit-dueDate" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-estimatedMinutes">Tempo Esperado (min)</Label>
              <Input id="edit-estimatedMinutes" type="number" min="0" step="5" placeholder="Ex: 120" value={estimatedMinutes} onChange={(e) => setEstimatedMinutes(e.target.value)} />
            </div>
          </div>

          <Separator />

          <FileAttachments attachments={attachments} onChange={setAttachments} demandId={demand?.id} />

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare size={16} className="text-muted-foreground" />
              <Label className="text-sm font-semibold">Comentários</Label>
            </div>

            <div className="max-h-40 overflow-y-auto space-y-2">
              {comments.length === 0 && (
                <p className="text-xs text-muted-foreground italic">Nenhum comentário ainda.</p>
              )}
              {comments.map((c) => (
                <div key={c.id} className="bg-secondary rounded-lg p-2.5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-foreground">{c.author}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(c.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{c.text}</p>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Input
                placeholder="Adicionar comentário..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddComment(); } }}
                className="text-sm"
              />
              <Button type="button" size="icon" variant="outline" onClick={handleAddComment}>
                <Send size={14} />
              </Button>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90">
              Salvar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
