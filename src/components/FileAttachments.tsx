import { useState, useRef } from 'react';
import { Paperclip, X, FileText, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { DemandAttachment } from '@/types/demand';
import { toast } from '@/hooks/use-toast';

interface FileAttachmentsProps {
  attachments: DemandAttachment[];
  onChange: (attachments: DemandAttachment[]) => void;
  demandId?: string;
}

export function FileAttachments({ attachments, onChange, demandId }: FileAttachmentsProps) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const newAttachments: DemandAttachment[] = [];

    for (const file of Array.from(files)) {
      const fileId = crypto.randomUUID();
      const ext = file.name.split('.').pop();
      const path = `${demandId || 'new'}/${fileId}.${ext}`;

      const { error } = await supabase.storage
        .from('demand-attachments')
        .upload(path, file);

      if (error) {
        toast({ title: 'Erro ao enviar arquivo', description: error.message, variant: 'destructive' });
        continue;
      }

      const { data: urlData } = supabase.storage
        .from('demand-attachments')
        .getPublicUrl(path);

      newAttachments.push({
        id: fileId,
        name: file.name,
        path,
        url: urlData.publicUrl,
      });
    }

    onChange([...attachments, ...newAttachments]);
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemove = async (attachment: DemandAttachment) => {
    await supabase.storage.from('demand-attachments').remove([attachment.path]);
    onChange(attachments.filter((a) => a.id !== attachment.id));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Paperclip size={16} className="text-muted-foreground" />
        <Label className="text-sm font-semibold">Anexos</Label>
      </div>

      {attachments.length > 0 && (
        <div className="space-y-1.5">
          {attachments.map((att) => (
            <div key={att.id} className="flex items-center gap-2 bg-secondary rounded-lg px-3 py-2 text-xs">
              <FileText size={14} className="text-muted-foreground shrink-0" />
              <span className="truncate flex-1 text-foreground">{att.name}</span>
              <a
                href={att.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <Download size={14} />
              </a>
              <button
                type="button"
                onClick={() => handleRemove(att)}
                className="text-muted-foreground hover:text-destructive transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleUpload}
        className="hidden"
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={uploading}
        onClick={() => fileInputRef.current?.click()}
        className="text-xs"
      >
        <Paperclip size={14} className="mr-1" />
        {uploading ? 'Enviando...' : 'Anexar arquivo'}
      </Button>
    </div>
  );
}
