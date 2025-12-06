export enum Urgency {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical'
}

export enum Status {
  PENDING = 'Pending',
  IN_PROGRESS = 'In Progress',
  RESOLVED = 'Resolved',
  REJECTED = 'Rejected'
}

export interface SDG {
  id: number;
  name: string;
  color: string;
}

export interface AnalysisResult {
  title: string;
  summary: string;
  department: string;
  urgency: Urgency;
  sdg_mapping: number[];
  suggested_action: string;
  sentiment_score: number; // 0 to 100
}

export interface LocationData {
  level: 'Block' | 'Panchayat' | 'Village';
  block: string;
  name: string;
}

export interface Case {
  id: string;
  date: string;
  type: 'text' | 'image' | 'video' | 'audio';
  originalInput: string; // Text content or File URL
  analysis: AnalysisResult;
  status: Status;
  location: LocationData;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}