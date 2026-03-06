export type DemandStatus = 'todo' | 'in_progress' | 'done';
export type DemandPriority = 'high' | 'medium' | 'low';
export type DemandType = 'social_media' | 'design' | 'video' | 'copywriting' | 'strategy' | 'ads' | 'other';

export interface DemandComment {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

export interface DemandAttachment {
  id: string;
  name: string;
  path: string;
  url: string;
}

export interface Demand {
  id: string;
  title: string;
  description: string;
  client: string;
  status: DemandStatus;
  priority: DemandPriority;
  type: DemandType;
  dueDate: string;
  estimatedMinutes?: number;
  createdAt: string;
  assignee?: string;
  archived?: boolean;
  comments?: DemandComment[];
  attachments?: DemandAttachment[];
}

export const STATUS_LABELS: Record<DemandStatus, string> = {
  todo: 'A Fazer',
  in_progress: 'Em Progresso',
  done: 'Concluído',
};

export const PRIORITY_LABELS: Record<DemandPriority, string> = {
  high: 'Alta',
  medium: 'Média',
  low: 'Baixa',
};

export const TYPE_LABELS: Record<DemandType, string> = {
  social_media: 'Social Media',
  design: 'Design',
  video: 'Vídeo',
  copywriting: 'Copywriting',
  strategy: 'Estratégia',
  ads: 'Anúncios',
  other: 'Outro',
};
