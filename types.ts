import React from 'react';

export enum UserRole {
  PCA = 'PCA', // Pessoa Comando Administrativo
  COORDENADOR = 'COORDENADOR',
  SECRETARIA = 'SECRETARIA',
  DIRETOR = 'DIRETOR',
  FINANCEIRO = 'FINANCEIRO'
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
  // Campos detalhados
  city: string;
  phone: string;
  age: number;
  gender: 'Masculino' | 'Feminino' | 'Outro';
  difficulties: string;
  photoUrl?: string;
  documentUrl?: string;
  paidTuitionCount: number;
}

export interface Candidate {
  id: string;
  name: string;
  grade: string;
  city: string;
  phone: string;
  paymentType: 'Inscricao' | 'Inscricao_Mensalidade';
  proofUrl: string; // URL do comprovante
  uniqueCode: string; // Código gerado após submissão
  status: 'Pendente' | 'Aprovado';
  submissionDate: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'Receita' | 'Despesa';
  date: string;
  status: 'Confirmado' | 'Pendente';
}

export interface SheetRow {
  id: string;
  [key: string]: string | number;
}

export interface SheetColumn {
  key: string;
  label: string;
  width?: number;
}

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}