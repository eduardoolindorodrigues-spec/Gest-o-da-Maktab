
import { UserRole } from './types';

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  [UserRole.PCA]: 'Presidente do Conselho de Administração',
  [UserRole.DIRECTOR_GERAL]: 'Director Geral Maktab Online',
  [UserRole.COORDENADOR]: 'Coordenação Académica',
  [UserRole.SECRETARIA]: 'Secretaria e Atendimento',
  [UserRole.DIRETOR]: 'Direção Estratégica',
  [UserRole.FINANCEIRO]: 'Gestão Financeira',
  [UserRole.TECNICO]: 'Área Técnica',
};

export const ACCESS_CODES: Record<string, string> = {
  [UserRole.TECNICO]: '2025',
  [UserRole.PCA]: '200520',
  [UserRole.DIRECTOR_GERAL]: '200520',
  'DEFAULT': '200920'
};
