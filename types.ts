
export enum UserRole {
  STUDENT = 'STUDENT',
  ADMIN = 'ADMIN'
}

export enum Course {
  IT = 'Information Technology',
  WOOD = 'Wood Technology',
  CLOTHING = 'Clothing Design Technology',
  ELECTRICAL = 'Electrical Maintenance and Installation'
}

export enum Level {
  NFC = 'NFC',
  NC = 'NC',
  ND = 'ND',
  HND = 'HND'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Application {
  id: string;
  studentId: string;
  studentName: string;
  email: string;
  course: Course;
  level: Level;
  experience: string;
  qualifications: string;
  documents: { name: string; type: string; size: number }[];
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  suitabilityScore?: number;
  aiFeedback?: string;
  timestamp: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
  role: UserRole;
}
