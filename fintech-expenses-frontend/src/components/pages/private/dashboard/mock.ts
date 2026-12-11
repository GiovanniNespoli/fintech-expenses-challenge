import type { Paginated } from '@/interfaces/api';
import type { Category } from '@/interfaces/category';
import type {
  DashboardSummary,
  ExpenseCategory,
  MonthlySummary,
} from '@/interfaces/dashboard';
import type { Transaction, TransactionType } from '@/interfaces/transaction';

const TIMESTAMPS = {
  createdAt: '2026-12-01T12:00:00.000Z',
  updatedAt: '2026-12-01T12:00:00.000Z',
};

export const EXPENSES_BY_CATEGORY: ExpenseCategory[] = [
  { categoryId: 'moradia', name: 'Moradia', total: '2100.00' },
  { categoryId: 'alimentacao', name: 'Alimentação', total: '1380.00' },
  { categoryId: 'transporte', name: 'Transporte', total: '642.40' },
  { categoryId: 'fornecedor', name: 'Fornecedor', total: '380.00' },
  { categoryId: 'assinaturas', name: 'Assinaturas', total: '217.25' },
];

export const SUMMARY: DashboardSummary = {
  period: { startDate: '2026-12-01', endDate: '2026-12-31' },
  balance: '12480.35',
  income: '8200.00',
  expense: '4719.65',
  topExpenseCategories: EXPENSES_BY_CATEGORY.slice(0, 3),
};

export const MONTHLY: MonthlySummary[] = [
  { month: '2026-07', income: '7100.00', expense: '5200.00', isCurrent: false },
  { month: '2026-08', income: '6400.00', expense: '5900.00', isCurrent: false },
  { month: '2026-09', income: '7800.00', expense: '4900.00', isCurrent: false },
  { month: '2026-10', income: '6900.00', expense: '6300.00', isCurrent: false },
  { month: '2026-11', income: '7500.00', expense: '5100.00', isCurrent: false },
  { month: '2026-12', income: '8200.00', expense: '4719.65', isCurrent: true },
];

export const MISSING_IN_API: {
  transactionCount: Record<TransactionType, number>;
  topShareTotal: number;
  topShares: Record<string, number>;
  categoryTransactionCount: Record<string, number>;
} = {
  transactionCount: { INCOME: 3, EXPENSE: 27 },
  topShareTotal: 87,
  topShares: { moradia: 44, alimentacao: 29, transporte: 14 },
  categoryTransactionCount: {
    alimentacao: 18,
    moradia: 6,
    transporte: 14,
    fornecedor: 9,
    receita: 11,
    reembolsos: 5,
    assinaturas: 7,
    impostos: 4,
  },
};

export const CATEGORIES: Category[] = [
  {
    id: 'alimentacao',
    name: 'Alimentação',
    description: 'Mercado, refeições e almoços com clientes',
    ...TIMESTAMPS,
  },
  {
    id: 'moradia',
    name: 'Moradia',
    description: 'Aluguel, condomínio e contas do escritório',
    ...TIMESTAMPS,
  },
  {
    id: 'transporte',
    name: 'Transporte',
    description: 'Aplicativos, combustível e estacionamento',
    ...TIMESTAMPS,
  },
  {
    id: 'fornecedor',
    name: 'Fornecedor',
    description: 'Serviços e materiais de terceiros',
    ...TIMESTAMPS,
  },
  {
    id: 'receita',
    name: 'Receita de cliente',
    description: 'Pagamentos de projetos e consultorias',
    ...TIMESTAMPS,
  },
  {
    id: 'reembolsos',
    name: 'Reembolsos',
    description: 'Despesas devolvidas pela empresa',
    ...TIMESTAMPS,
  },
  {
    id: 'assinaturas',
    name: 'Assinaturas',
    description: 'Softwares e ferramentas',
    ...TIMESTAMPS,
  },
  { id: 'impostos', name: 'Impostos', description: null, ...TIMESTAMPS },
];

type TransactionRow = [
  date: string,
  description: string,
  amount: string,
  type: TransactionType,
  categoryId: string,
];

const TRANSACTION_ROWS: TransactionRow[] = [
  ['2026-12-11', 'Projeto Atlas, parcela 2', '4200.00', 'INCOME', 'receita'],
  ['2026-12-10', 'Mercado Pão de Açúcar', '389.90', 'EXPENSE', 'alimentacao'],
  ['2026-12-09', 'Aluguel do escritório', '2100.00', 'EXPENSE', 'moradia'],
  [
    '2026-12-08',
    'Reembolso viagem a São Paulo',
    '640.00',
    'INCOME',
    'reembolsos',
  ],
  [
    '2026-12-07',
    'Uber para reunião com cliente',
    '42.50',
    'EXPENSE',
    'transporte',
  ],
  [
    '2026-12-06',
    'Gráfica Alfa (material de evento)',
    '780.00',
    'EXPENSE',
    'fornecedor',
  ],
  ['2026-12-05', 'Consultoria Beta', '3360.00', 'INCOME', 'receita'],
  ['2026-12-04', 'Almoço com cliente', '89.90', 'EXPENSE', 'alimentacao'],
  ['2026-12-04', 'Combustível', '210.00', 'EXPENSE', 'transporte'],
  ['2026-12-04', 'Café para o escritório', '64.80', 'EXPENSE', 'alimentacao'],
  ['2026-12-04', 'Figma, plano mensal', '75.00', 'EXPENSE', 'assinaturas'],
  ['2026-12-03', 'Estacionamento no centro', '35.00', 'EXPENSE', 'transporte'],
  [
    '2026-12-03',
    'Padaria, reunião da manhã',
    '48.30',
    'EXPENSE',
    'alimentacao',
  ],
  ['2026-12-03', 'Táxi para o aeroporto', '96.40', 'EXPENSE', 'transporte'],
  ['2026-12-03', 'Jantar com a equipe', '286.50', 'EXPENSE', 'alimentacao'],
  ['2026-12-03', 'Google Workspace', '62.25', 'EXPENSE', 'assinaturas'],
  ['2026-12-02', 'Feira da semana', '118.70', 'EXPENSE', 'alimentacao'],
  [
    '2026-12-02',
    'Uber, visita ao fornecedor',
    '31.90',
    'EXPENSE',
    'transporte',
  ],
  ['2026-12-02', 'Pedágio', '27.60', 'EXPENSE', 'transporte'],
  [
    '2026-12-02',
    'Restaurante, almoço de projeto',
    '134.20',
    'EXPENSE',
    'alimentacao',
  ],
  ['2026-12-02', 'Taxa municipal', '58.00', 'EXPENSE', 'impostos'],
  ['2026-12-02', 'Lavagem do carro', '70.00', 'EXPENSE', 'transporte'],
  ['2026-12-01', 'Hortifruti', '92.60', 'EXPENSE', 'alimentacao'],
  ['2026-12-01', 'Hospedagem do site', '49.90', 'EXPENSE', 'assinaturas'],
  ['2026-12-01', 'Passagem de ônibus', '18.00', 'EXPENSE', 'transporte'],
  ['2026-12-01', 'Lanche da reunião', '41.10', 'EXPENSE', 'alimentacao'],
  ['2026-12-01', 'Manutenção do carro', '111.00', 'EXPENSE', 'transporte'],
  ['2026-12-01', 'Água e bebidas', '54.00', 'EXPENSE', 'alimentacao'],
  ['2026-12-01', 'Antivírus', '30.10', 'EXPENSE', 'assinaturas'],
  ['2026-12-01', 'Marmitas da semana', '60.00', 'EXPENSE', 'alimentacao'],
];

export const TRANSACTIONS: Transaction[] = TRANSACTION_ROWS.map(
  ([date, description, amount, type, categoryId], index) => ({
    id: `transaction-${index + 1}`,
    description,
    amount,
    type,
    date,
    category: {
      id: categoryId,
      name: CATEGORIES.find(({ id }) => id === categoryId)?.name ?? '',
    },
    ...TIMESTAMPS,
  }),
);

function matches(text: string, search: string) {
  return text
    .toLocaleLowerCase('pt-BR')
    .includes(search.trim().toLocaleLowerCase('pt-BR'));
}

function paginate<T>(items: T[], page: number, limit: number): Paginated<T> {
  const total = items.length;
  const totalPages = Math.ceil(total / limit);
  const current = Math.min(page, Math.max(totalPages, 1));
  const start = (current - 1) * limit;

  return {
    data: items.slice(start, start + limit),
    meta: { page: current, limit, total, totalPages },
  };
}

interface PageQuery {
  search: string;
  page: number;
  limit: number;
}

interface TransactionQuery extends PageQuery {
  type?: TransactionType;
  categoryIds: string[];
}

export function listTransactions({
  search,
  type,
  categoryIds,
  page,
  limit,
}: TransactionQuery) {
  const items = TRANSACTIONS.filter(
    (transaction) =>
      (!type || transaction.type === type) &&
      (categoryIds.length === 0 ||
        categoryIds.includes(transaction.category.id)) &&
      matches(transaction.description, search),
  );
  return paginate(items, page, limit);
}

export function listCategories({ search, page, limit }: PageQuery) {
  return paginate(
    CATEGORIES.filter(({ name }) => matches(name, search)),
    page,
    limit,
  );
}
