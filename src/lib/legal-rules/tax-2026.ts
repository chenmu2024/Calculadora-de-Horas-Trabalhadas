/** Official 2026 tables: RFB monthly IRRF and Portaria MPS/MF 13/2026. */
export const MINIMUM_WAGE_2026 = 1621;
export const INSS_BRACKETS_2026 = [
  { limit: 1621, rate: 0.075 }, { limit: 2902.84, rate: 0.09 },
  { limit: 4354.27, rate: 0.12 }, { limit: 8475.55, rate: 0.14 }
];
export const INSS_CEILING_2026 = 8475.55;
export const DEDUCTION_PER_DEPENDENT = 189.59;
export const SIMPLIFIED_IRRF_DISCOUNT = 607.20;
export const IRRF_BRACKETS_2026 = [
  { limit: 2428.80, rate: 0, deduction: 0 },
  { limit: 2826.65, rate: 0.075, deduction: 182.16 },
  { limit: 3751.05, rate: 0.15, deduction: 394.16 },
  { limit: 4664.68, rate: 0.225, deduction: 675.49 },
  { limit: Infinity, rate: 0.275, deduction: 908.73 }
];

export const TAX_RULES_2026={year:2026,from:'2026-01-01',through:'2026-12-31',reviewed:'2026-12-15',sources:{inss:'https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal/',irrf:'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026'},irrfReduction:{fullLimit:5000,partialLimit:7350,fullReduction:312.89,intercept:978.62,slope:0.133145},insurance:{effectiveFrom:'2026-01-11',firstLimit:2222.17,secondLimit:3703.99,firstBase:1777.74,max:2518.65}} as const;
