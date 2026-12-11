import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import { PrismaClient } from '../src/generated/prisma/client.js';

const BCRYPT_ROUNDS = 10;

const DEMO_USER = {
  name: 'John Doe',
  email: 'johndoe@teck.com',
  password: 'johndoe123',
};

const CATEGORIES = [
  { name: 'Salário', description: 'Salário e rendas extras' },
  { name: 'Moradia', description: 'Aluguel, condomínio e contas da casa' },
  { name: 'Mercado', description: 'Compras de supermercado' },
  {
    name: 'Transporte',
    description: 'Combustível e aplicativos de transporte',
  },
  { name: 'Lazer', description: 'Cinema, restaurantes e assinaturas' },
  { name: 'Saúde', description: 'Consultas, exames e farmácia' },
];

interface SeedTransaction {
  description: string;
  amount: string;
  type: 'INCOME' | 'EXPENSE';
  category: string;
  monthsAgo: 0 | 1;
  day: number;
}

const TRANSACTIONS: SeedTransaction[] = [
  {
    description: 'Salário',
    amount: '5200.00',
    type: 'INCOME',
    category: 'Salário',
    monthsAgo: 1,
    day: 1,
  },
  {
    description: 'Aluguel',
    amount: '1800.00',
    type: 'EXPENSE',
    category: 'Moradia',
    monthsAgo: 1,
    day: 5,
  },
  {
    description: 'Condomínio',
    amount: '415.00',
    type: 'EXPENSE',
    category: 'Moradia',
    monthsAgo: 1,
    day: 5,
  },
  {
    description: 'Compras do mês',
    amount: '398.20',
    type: 'EXPENSE',
    category: 'Mercado',
    monthsAgo: 1,
    day: 4,
  },
  {
    description: 'Feira e padaria',
    amount: '276.10',
    type: 'EXPENSE',
    category: 'Mercado',
    monthsAgo: 1,
    day: 16,
  },
  {
    description: 'Show',
    amount: '120.00',
    type: 'EXPENSE',
    category: 'Lazer',
    monthsAgo: 1,
    day: 9,
  },
  {
    description: 'Combustível',
    amount: '205.40',
    type: 'EXPENSE',
    category: 'Transporte',
    monthsAgo: 1,
    day: 7,
  },
  {
    description: 'Consulta médica',
    amount: '340.00',
    type: 'EXPENSE',
    category: 'Saúde',
    monthsAgo: 1,
    day: 12,
  },
  {
    description: 'Salário',
    amount: '5200.00',
    type: 'INCOME',
    category: 'Salário',
    monthsAgo: 0,
    day: 1,
  },
  {
    description: 'Projeto freelance',
    amount: '850.50',
    type: 'INCOME',
    category: 'Salário',
    monthsAgo: 0,
    day: 10,
  },
  {
    description: 'Aluguel',
    amount: '1800.00',
    type: 'EXPENSE',
    category: 'Moradia',
    monthsAgo: 0,
    day: 5,
  },
  {
    description: 'Condomínio',
    amount: '420.90',
    type: 'EXPENSE',
    category: 'Moradia',
    monthsAgo: 0,
    day: 5,
  },
  {
    description: 'Compras do mês',
    amount: '312.45',
    type: 'EXPENSE',
    category: 'Mercado',
    monthsAgo: 0,
    day: 3,
  },
  {
    description: 'Feira e padaria',
    amount: '187.30',
    type: 'EXPENSE',
    category: 'Mercado',
    monthsAgo: 0,
    day: 12,
  },
  {
    description: 'Compras de reposição',
    amount: '245.75',
    type: 'EXPENSE',
    category: 'Mercado',
    monthsAgo: 0,
    day: 18,
  },
  {
    description: 'Streaming',
    amount: '55.90',
    type: 'EXPENSE',
    category: 'Lazer',
    monthsAgo: 0,
    day: 2,
  },
  {
    description: 'Cinema',
    amount: '64.00',
    type: 'EXPENSE',
    category: 'Lazer',
    monthsAgo: 0,
    day: 8,
  },
  {
    description: 'Restaurante',
    amount: '138.40',
    type: 'EXPENSE',
    category: 'Lazer',
    monthsAgo: 0,
    day: 14,
  },
  {
    description: 'Combustível',
    amount: '190.00',
    type: 'EXPENSE',
    category: 'Transporte',
    monthsAgo: 0,
    day: 6,
  },
  {
    description: 'Aplicativo de transporte',
    amount: '47.80',
    type: 'EXPENSE',
    category: 'Transporte',
    monthsAgo: 0,
    day: 11,
  },
  {
    description: 'Farmácia',
    amount: '89.90',
    type: 'EXPENSE',
    category: 'Saúde',
    monthsAgo: 0,
    day: 9,
  },
];

function dateOf(monthsAgo: number, day: number): Date {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - monthsAgo, day),
  );
}

async function main(): Promise<void> {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env['DATABASE_URL'] }),
  });

  try {
    const existing = await prisma.user.findUnique({
      where: { email: DEMO_USER.email },
    });
    if (existing) {
      console.log(`Seed ignorado: ${DEMO_USER.email} já existe.`);
      return;
    }

    const passwordHash = await bcrypt.hash(DEMO_USER.password, BCRYPT_ROUNDS);

    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { name: DEMO_USER.name, email: DEMO_USER.email, passwordHash },
      });

      const categoryIds = new Map<string, string>();
      for (const category of CATEGORIES) {
        const created = await tx.category.create({
          data: { ...category, userId: user.id },
        });
        categoryIds.set(created.name, created.id);
      }

      await tx.transaction.createMany({
        data: TRANSACTIONS.map((item) => ({
          description: item.description,
          amount: item.amount,
          type: item.type,
          date: dateOf(item.monthsAgo, item.day),
          userId: user.id,
          categoryId: categoryIds.get(item.category) as string,
        })),
      });
    });

    console.log(
      `Seed criado: ${DEMO_USER.email} com ${CATEGORIES.length} categorias e ${TRANSACTIONS.length} transações.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
