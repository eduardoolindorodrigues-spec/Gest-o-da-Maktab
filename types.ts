
export enum UserRole {
  PCA = 'PCA',
  DIRECTOR_GERAL = 'DIRECTOR_GERAL',
  COORDENADOR = 'COORDENADOR',
  SECRETARIA = 'SECRETARIA',
  DIRETOR = 'DIRETOR',
  FINANCEIRO = 'FINANCEIRO',
  TECNICO = 'TECNICO'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Student {
  id: string;
  name: string;
  grade: string;
  status: 'Ativo' | 'Inativo';
  tuitionStatus: 'Em dia' | 'Pendente' | 'Atrasado';
  enrollmentDate: string;
  city: string;
  phone: string;
  age: number;
  gender: 'Masculino' | 'Feminino' | 'Outro';
  difficulties: string;
  photoUrl?: string;
  documentUrl?: string;
  paidTuitionCount: number;
  hasPaidEnrollment: boolean;
}

export interface Candidate {
  id: string;
  name: string;
  grade: string;
  city: string;
  phone: string;
  paymentType: 'Inscricao' | 'Inscricao_Mensalidade';
  proofUrl: string;
  uniqueCode: string;
  status: 'Pendente' | 'Aprovado';
  submissionDate: string;
  secretariatNote?: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'Receita' | 'Despesa';
  category: 'Mensalidade' | 'Matricula' | 'Outros' | 'Salario';
  date: string;
  status: 'Confirmado' | 'Pendente';
  traceCode: string;
  receiptUrl?: string;
  recordedBy: string;
  linkedInflowCode?: string;
}

export interface FixedExpense {
  id: string;
  name: string;
  value: number;
  isMonthly: boolean;
  category: 'Salario' | 'Operacional' | 'Outros';
  lastPaidMonth?: string;
}

export interface CalendarTask {
  id: string;
  date: string;
  title: string;
  description: string;
  department: string;
  priority: 'baixa' | 'media' | 'alta';
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  content: string;
  type: 'text' | 'image' | 'audio' | 'video';
  mediaUrl?: string;
  timestamp: string;
}

export interface SystemConfig {
  disabledRoles: UserRole[];
}

export interface SheetRow {
  id: string;
  [key: string]: string | number;
}
