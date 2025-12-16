import { GoogleGenAI } from "@google/genai";
import { Student, Transaction } from "../types";

const getSystemInstruction = () => `
Você é um consultor educacional e financeiro experiente analisando dados de uma escola chamada "EduGestão".
Seu objetivo é fornecer um resumo executivo curto, direto e motivador para a diretoria.
Foque em:
1. Saúde financeira (baseado nas transações).
2. Retenção e status dos alunos.
3. Sugestões de ação rápida.
Use formatação Markdown simples. Não use JSON.
`;

export const getSchoolInsights = async (students: Student[], transactions: Transaction[]): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      return "Chave de API não configurada. Não é possível gerar insights no momento.";
    }

    const ai = new GoogleGenAI({ apiKey });
    
    // Prepare simple data summary for the prompt
    const activeStudents = students.filter(s => s.status === 'Ativo').length;
    const pendingPayments = students.filter(s => s.tuitionStatus === 'Pendente' || s.tuitionStatus === 'Atrasado').length;
    const revenue = transactions.filter(t => t.type === 'Receita').reduce((acc, curr) => acc + curr.amount, 0);
    const expenses = transactions.filter(t => t.type === 'Despesa').reduce((acc, curr) => acc + curr.amount, 0);

    const prompt = `
    Dados da Escola:
    - Total Alunos: ${students.length}
    - Alunos Ativos: ${activeStudents}
    - Alunos com Pendências Financeiras: ${pendingPayments}
    - Receita Total (Mês): R$ ${revenue}
    - Despesas Totais (Mês): R$ ${expenses}
    
    Analise esses dados e forneça um relatório estratégico de 1 parágrafo e 3 bullet points de ação.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: getSystemInstruction(),
        temperature: 0.7,
      }
    });

    return response.text || "Não foi possível gerar uma análise no momento.";
  } catch (error) {
    console.error("Erro ao chamar Gemini API:", error);
    return "Erro ao conectar com a IA para gerar insights. Verifique sua conexão ou chave de API.";
  }
};