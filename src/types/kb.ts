export type KnowledgeSpace = {
  id: string;
  name: string;
  description?: string;
  documentCount?: number;
  ownerName?: string;
  status?: 'ENABLED' | 'DISABLED';
};
