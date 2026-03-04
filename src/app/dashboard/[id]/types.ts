export interface User {
  id: string;
  username: string;
  name: string | null;
  role?: string;
}

export interface Board {
  id: string;
  name: string;
  description: string | null;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: string | null;
  order: number;
  createdAt: string;
  completedAt: string | null;
  boardId: string;
  assigneeId: string | null;
  creatorId: string;
  board?: Board;
  assignee?: User | null;
  creator?: User;
  _count?: {
    comments: number;
  };
}
