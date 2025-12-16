import { SheetRow, Student, Transaction, UserRole, Candidate } from './types';

export const INITIAL_STUDENTS: Student[] = [
  { 
    id: '1', 
    name: 'Ana Silva', 
    grade: '3º Ano EM', 
    status: 'Ativo', 
    tuitionStatus: 'Em dia', 
    enrollmentDate: '2023-01-15',
    city: 'São Paulo - SP',
    phone: '(11) 99999-1234',
    age: 17,
    gender: 'Feminino',
    difficulties: 'Nenhuma dificuldade relatada. Aluna com ótimo desempenho em exatas.',
    paidTuitionCount: 10,
    photoUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    documentUrl: 'https://via.placeholder.com/400x250?text=Foto+Documento+RG'
  },
  { 
    id: '2', 
    name: 'Carlos Oliveira', 
    grade: '1º Ano EM', 
    status: 'Ativo', 
    tuitionStatus: 'Pendente', 
    enrollmentDate: '2023-02-10',
    city: 'Campinas - SP',
    phone: '(19) 98888-5678',
    age: 15,
    gender: 'Masculino',
    difficulties: 'Dificuldade de concentração em aulas longas. Necessita sentar nas primeiras fileiras.',
    paidTuitionCount: 8,
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    documentUrl: 'https://via.placeholder.com/400x250?text=Foto+Documento+CPF'
  },
  { 
    id: '3', 
    name: 'Beatriz Costa', 
    grade: '9º Ano EF', 
    status: 'Ativo', 
    tuitionStatus: 'Atrasado', 
    enrollmentDate: '2023-01-20',
    city: 'São Paulo - SP',
    phone: '(11) 97777-4321',
    age: 14,
    gender: 'Feminino',
    difficulties: 'Dislexia leve diagnosticada. Acompanhamento psicopedagógico recomendado.',
    paidTuitionCount: 7,
    photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    documentUrl: 'https://via.placeholder.com/400x250?text=Foto+Documento+Certidao'
  },
  { 
    id: '4', 
    name: 'João Santos', 
    grade: '2º Ano EM', 
    status: 'Inativo', 
    tuitionStatus: 'Em dia', 
    enrollmentDate: '2022-11-05',
    city: 'Osasco - SP',
    phone: '(11) 96666-8765',
    age: 16,
    gender: 'Masculino',
    difficulties: 'Transferido para outra instituição.',
    paidTuitionCount: 12,
    documentUrl: 'https://via.placeholder.com/400x250?text=Foto+Documento+RG'
  },
  { 
    id: '5', 
    name: 'Fernanda Lima', 
    grade: '3º Ano EM', 
    status: 'Ativo', 
    tuitionStatus: 'Em dia', 
    enrollmentDate: '2023-03-01',
    city: 'São Paulo - SP',
    phone: '(11) 95555-0987',
    age: 17,
    gender: 'Feminino',
    difficulties: 'Nenhuma.',
    paidTuitionCount: 9,
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    documentUrl: 'https://via.placeholder.com/400x250?text=Foto+Documento+RG'
  },
];

export const INITIAL_CANDIDATES: Candidate[] = [
  {
    id: 'c1',
    name: 'Lucas Pereira',
    grade: '1º Ano EM',
    city: 'Guarulhos - SP',
    phone: '(11) 91111-2222',
    paymentType: 'Inscricao',
    proofUrl: 'https://via.placeholder.com/400x250?text=Comprovante+Pix',
    uniqueCode: 'REQ-2024-X92B',
    status: 'Pendente',
    submissionDate: '2024-03-10'
  },
  {
    id: 'c2',
    name: 'Mariana Souza',
    grade: '2º Ano EM',
    city: 'São Paulo - SP',
    phone: '(11) 93333-4444',
    paymentType: 'Inscricao_Mensalidade',
    proofUrl: 'https://via.placeholder.com/400x250?text=Comprovante+Boleto',
    uniqueCode: 'REQ-2024-L8K1',
    status: 'Pendente',
    submissionDate: '2024-03-12'
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 't1', description: 'Mensalidade - Ana Silva', amount: 1200, type: 'Receita', date: '2023-10-05', status: 'Confirmado' },
  { id: 't2', description: 'Compra Material Escritório', amount: 350, type: 'Despesa', date: '2023-10-06', status: 'Confirmado' },
  { id: 't3', description: 'Mensalidade - Carlos Oliveira', amount: 1200, type: 'Receita', date: '2023-10-07', status: 'Pendente' },
  { id: 't4', description: 'Manutenção Ar Condicionado', amount: 800, type: 'Despesa', date: '2023-10-08', status: 'Confirmado' },
  { id: 't5', description: 'Mensalidade - Fernanda Lima', amount: 1200, type: 'Receita', date: '2023-10-09', status: 'Confirmado' },
];

export const INITIAL_SHEET_DATA: SheetRow[] = [
  { id: 'r1', col1: 'Planejamento 2024', col2: 'Diretoria', col3: 'Em Andamento', col4: '15/12/2023', col5: 'Prioridade Alta' },
  { id: 'r2', col1: 'Reforma Quadra', col2: 'Manutenção', col3: 'Orçamento', col4: '01/11/2023', col5: 'Aguardando Aprovação' },
  { id: 'r3', col1: 'Feira de Ciências', col2: 'Coordenação', col3: 'Planejado', col4: '20/11/2023', col5: 'Confirmado' },
  { id: 'r4', col1: 'Compra Livros', col2: 'Pedagógico', col3: 'Concluído', col4: '10/10/2023', col5: 'Entregue' },
];

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  [UserRole.PCA]: 'Acesso Total (Admin)',
  [UserRole.COORDENADOR]: 'Gestão Acadêmica',
  [UserRole.SECRETARIA]: 'Secretaria e Cadastros',
  [UserRole.DIRETOR]: 'Estratégico e Visualização',
  [UserRole.FINANCEIRO]: 'Gestão de Receitas e Despesas',
};