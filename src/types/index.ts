export type AirdropCategory = 'DeFi' | 'L2' | 'NFT' | 'GameFi' | 'Infra';
export type ColumnId = 'researching' | 'active' | 'completed' | 'claimed';

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface AirdropProject {
  id: string;
  projectName: string;
  chain: string;
  category: AirdropCategory;
  estimatedValue: string;
  notes: string;
  checklist: ChecklistItem[];
  column: ColumnId;
  createdAt: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export const COLUMNS: { id: ColumnId; title: string }[] = [
  { id: 'researching', title: 'Researching' },
  { id: 'active', title: 'Active' },
  { id: 'completed', title: 'Completed' },
  { id: 'claimed', title: 'Claimed' },
];

export const CATEGORIES: AirdropCategory[] = ['DeFi', 'L2', 'NFT', 'GameFi', 'Infra'];
