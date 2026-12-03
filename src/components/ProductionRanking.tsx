import { useMemo, useState } from "react";
import { Trophy } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  integer,
  money,
  rankProduction,
  type ProductionRow,
  type ProductionTower,
} from "@/lib/production";

const TOWERS: { id: ProductionTower; label: string }[] = [
  { id: "movel", label: "Móvel" },
  { id: "fixa", label: "Fixa" },
  { id: "migracao", label: "Migração" },
  { id: "aparelhos", label: "Aparelhos" },
  { id: "total", label: "Receita total" },
];

export function ProductionRanking({
  rows,
  tower,
  onTowerChange,
}: {
  rows: ProductionRow[];
  tower: ProductionTower;
  onTowerChange: (tower: ProductionTower) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const ranking = useMemo(() => rankProduction(rows, tower), [rows, tower]);
  const byRevenue = tower === "aparelhos" || tower === "total";
  const visible = showAll ? ranking : ranking.slice(0, 10);
  const max = Math.max(1, ...ranking.map((item) => (byRevenue ? item.revenue : item.quantity)));
  const totals = ranking.reduce(
    (sum, item) => ({
      quantity: sum.quantity + item.quantity,
      revenue: sum.revenue + item.revenue,
    }),
    { quantity: 0, revenue: 0 },
  );
  return (
    <section
      aria-labelledby="production-ranking-title"
      className="mt-6 overflow-hidden rounded-xl border border-border bg-card"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4 pt-5">
        <div>
          <h2 id="production-ranking-title" className="flex items-center gap-2 font-semibold">
            <Trophy className="size-4 text-primary" />
            Ranking dos consultores
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {integer(ranking.length)} consultores no recorte · Por{" "}
            {byRevenue ? "receita" : "quantidade"}, do maior para o menor
          </p>
        </div>
        {ranking.length > 10 && (
          <Button variant="outline" size="sm" onClick={() => setShowAll(!showAll)}>
            {showAll ? "Ver os 10 primeiros" : `Ver todos (${ranking.length})`}
          </Button>
        )}
      </header>
      <Tabs
        value={tower}
        onValueChange={(value) => {
          onTowerChange(value as ProductionTower);
          setShowAll(false);
        }}
      >
        <div className="overflow-x-auto border-b border-border px-5 pb-3">
          <TabsList
            aria-label="Torre de serviço do ranking"
            className="grid h-auto w-full grid-cols-3 gap-1 bg-muted p-1 sm:inline-flex sm:w-max"
          >
            {TOWERS.map((item) => (
              <TabsTrigger
                key={item.id}
                value={item.id}
                className="min-h-11 px-2 text-xs sm:min-h-10 sm:px-4 sm:text-sm"
              >
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent value={tower} className="mt-0">
          <div className="overflow-x-auto">
            <table className="w-full table-fixed text-xs sm:text-sm">
              <caption className="sr-only">
                Ranking {TOWERS.find((item) => item.id === tower)?.label} por{" "}
                {byRevenue ? "receita" : "quantidade"}
              </caption>
              <thead className="bg-muted text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="w-10 px-2 py-3 text-left sm:w-16 sm:px-5">
                    Pos.
                  </th>
                  <th scope="col" className="px-2 py-3 text-left sm:px-3">
                    Consultor
                  </th>
                  <th
                    scope="col"
                    aria-sort={byRevenue ? "none" : "descending"}
                    className="w-14 px-2 py-3 text-right sm:w-36 sm:px-4"
                  >
                    <span className="sm:hidden">Qtd.</span>
                    <span className="hidden sm:inline">Quantidade</span>
                    {!byRevenue ? " ↓" : ""}
                  </th>
                  <th
                    scope="col"
                    aria-sort={byRevenue ? "descending" : "none"}
                    className="w-28 px-2 py-3 text-right sm:w-48 sm:px-5"
                  >
                    Receita{byRevenue ? " ↓" : ""}
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((item, index) => (
                  <tr key={item.name} className="border-t border-border hover:bg-muted/50">
                    <td className="px-2 py-3 align-top font-semibold tabular-nums text-muted-foreground sm:px-5">
                      {String(index + 1).padStart(2, "0")}
                    </td>
                    <th scope="row" className="px-2 py-3 text-left font-medium sm:px-3">
                      <span className="block break-words">{item.name}</span>
                      <div aria-hidden="true" className="mt-2 h-1 max-w-80 rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary/65"
                          style={{
                            width: `${(Math.max(0, byRevenue ? item.revenue : item.quantity) / max) * 100}%`,
                          }}
                        />
                      </div>
                    </th>
                    <td className="px-2 py-3 text-right align-top tabular-nums sm:px-4">
                      {integer(item.quantity)}
                    </td>
                    <td className="px-2 py-3 text-right align-top font-medium tabular-nums sm:whitespace-nowrap sm:px-5">
                      {money(item.revenue)}
                    </td>
                  </tr>
                ))}
                {!ranking.length && (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-muted-foreground">
                      Nenhuma produção nesta torre com os filtros selecionados.
                    </td>
                  </tr>
                )}
              </tbody>
              {ranking.length > 0 && (
                <tfoot className="border-t-2 border-border bg-muted/40 font-semibold">
                  <tr>
                    <th colSpan={2} scope="row" className="px-2 py-3 text-left text-xs sm:px-5">
                      Total {tower === "total" ? "do recorte" : "da torre"} · todos os consultores
                    </th>
                    <td className="px-2 py-3 text-right tabular-nums sm:px-4">
                      {integer(totals.quantity)}
                    </td>
                    <td className="px-2 py-3 text-right tabular-nums sm:whitespace-nowrap sm:px-5">
                      {money(totals.revenue)}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
          {ranking.length > visible.length && (
            <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
              Exibindo os 10 primeiros de {integer(ranking.length)} consultores.
            </p>
          )}
        </TabsContent>
      </Tabs>
    </section>
  );
}
