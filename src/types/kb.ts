export type KnowledgeSpace = {
  id: string;
  name: string;
  description?: string;
  documentCount?: number;
  chunkCount?: number;
  ownerId?: string;
  ownerName?: string;
  status?: 'ENABLED' | 'DISABLED';
  updatedAt?: string;
  createdAt?: string;
};

export type KnowledgeSpaceStatus = 'ENABLED' | 'DISABLED';

export type KnowledgeSpaceQuery = {
  keyword?: string;
  status?: KnowledgeSpaceStatus | '';
  ownerName?: string;
  page: number;
  pageSize: number;
};

export type KnowledgeSpacePayload = {
  name: string;
  description?: string;
  ownerId?: string;
};
