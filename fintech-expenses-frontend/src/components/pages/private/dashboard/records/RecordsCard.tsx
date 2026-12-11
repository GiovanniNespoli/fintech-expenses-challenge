import { CategoriesTab } from '@/components/pages/private/category/CategoriesTab';
import {
  CATEGORIES,
  TRANSACTIONS,
} from '@/components/pages/private/dashboard/mock';
import { TransactionsTab } from '@/components/pages/private/transaction/TransactionsTab';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDashboardFilters } from '@/hooks/useDashboardFilters';

export function RecordsCard() {
  const { tab, setTab } = useDashboardFilters();

  return (
    <section
      id="registros"
      aria-label="Transações e categorias"
      className="scroll-mt-18 rise bg-card px-4 pt-2 pb-3 [--step:6] md:scroll-mt-24 md:px-6 md:pt-4"
    >
      <Tabs
        value={tab}
        onValueChange={(value) =>
          setTab(value === 'categorias' ? 'categorias' : 'transacoes')
        }
        className="gap-3.5 md:gap-5"
      >
        <TabsList className="max-md:gap-6">
          <TabsTrigger value="transacoes">
            Transações · {TRANSACTIONS.length}
          </TabsTrigger>
          <TabsTrigger value="categorias">
            Categorias · {CATEGORIES.length}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="transacoes">
          <TransactionsTab />
        </TabsContent>
        <TabsContent value="categorias">
          <CategoriesTab />
        </TabsContent>
      </Tabs>
    </section>
  );
}
