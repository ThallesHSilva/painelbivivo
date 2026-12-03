import { useEffect, useMemo, useRef, useState } from "react";
import { Maximize, Minimize, Trophy } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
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
  const containerRef = useRef<HTMLElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState("");
  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  useEffect(() => {
    if (!fullscreen) return;
    const timer = window.setInterval(() => {
      const index = TOWERS.findIndex((item) => item.id === tower);
      onTowerChange(TOWERS[(index + 1) % TOWERS.length].id);
      setShowAll(false);
    }, 15_000);
    return () => window.clearInterval(timer);
  }, [fullscreen, tower, onTowerChange]);
  const toggleFullscreen = async () => {
    setFullscreenError("");
    try {
      if (document.fullscreenElement === containerRef.current) await document.exitFullscreen();
      else if (containerRef.current?.requestFullscreen)
        await containerRef.current.requestFullscreen();
      else setFullscreenError("Tela cheia indisponível neste navegador.");
    } catch {
      setFullscreenError("Não foi possível abrir a tela cheia. Tente novamente.");
    }
  };
  const ranking = useMemo(() => rankProduction(rows, tower), [rows, tower]);
  const byRevenue = tower === "aparelhos" || tower === "total";
  const visible = showAll ? ranking : ranking.slice(0, 10);
  const totals = ranking.reduce(
    (sum, item) => ({
      quantity: sum.quantity + item.quantity,
      revenue: sum.revenue + item.revenue,
    }),
    { quantity: 0, revenue: 0 },
  );
  const productionTotal = byRevenue ? totals.revenue : totals.quantity;
  const podium = [
    "border-amber-500/50 bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
    "border-slate-400/60 bg-slate-100 text-slate-600 dark:bg-slate-400/15 dark:text-slate-300",
    "border-orange-700/40 bg-orange-100 text-orange-800 dark:bg-orange-700/20 dark:text-orange-300",
  ];
  return (
    <section
      ref={containerRef}
      aria-labelledby="production-ranking-title"
      className={cn(
        "mt-6 overflow-hidden rounded-xl border border-border bg-card",
        fullscreen && "!m-0 h-screen w-screen overflow-y-auto rounded-none p-2 sm:p-6",
      )}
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
            {" · Barras e percentuais sobre o total filtrado"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {fullscreen && (
            <span role="status" className="text-xs text-muted-foreground">
              Alternância a cada 15 s · Esc para sair
            </span>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => void toggleFullscreen()}
            aria-label={
              fullscreen ? "Sair da tela cheia do ranking" : "Abrir ranking em tela cheia"
            }
          >
            {fullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
            {fullscreen ? "Sair da tela cheia" : "Tela cheia"}
          </Button>
          {ranking.length > 10 && (
            <Button variant="outline" size="sm" onClick={() => setShowAll(!showAll)}>
              {showAll ? "Ver os 10 primeiros" : `Ver todos (${ranking.length})`}
            </Button>
          )}
        </div>
      </header>
      {fullscreenError && (
        <p role="alert" className="px-5 pb-3 text-sm text-destructive">
          {fullscreenError}
        </p>
      )}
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
                {visible.map((item, index) => {
                  const share =
                    productionTotal > 0
                      ? ((byRevenue ? item.revenue : item.quantity) / productionTotal) * 100
                      : 0;
                  const percent = `${share.toLocaleString("pt-BR", { maximumFractionDigits: 1, minimumFractionDigits: 1 })}%`;
                  return (
                    <tr key={item.name} className="border-t border-border hover:bg-muted/50">
                      <td className="px-2 py-3 align-top font-semibold tabular-nums text-muted-foreground sm:px-5">
                        <span
                          aria-label={`${index + 1}º lugar${index < 3 ? [" · Ouro", " · Prata", " · Bronze"][index] : ""}`}
                          className={cn(
                            "inline-flex size-7 items-center justify-center rounded-full border text-xs sm:size-8",
                            index < 3 ? podium[index] : "border-transparent",
                          )}
                        >
                          {index + 1}º
                        </span>
                      </td>
                      <th scope="row" className="px-2 py-3 text-left font-medium sm:px-3">
                        <span className="block break-words">{item.name}</span>
                        <div className="mt-2 flex max-w-80 items-center gap-2">
                          <div
                            aria-hidden="true"
                            className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-muted"
                          >
                            <div
                              className="h-full rounded-full bg-primary/65"
                              style={{ width: `${Math.min(100, Math.max(0, share))}%` }}
                            />
                          </div>
                          <span
                            aria-label={`${percent} do total ${byRevenue ? "de receita" : "de quantidade"} filtrado`}
                            className="shrink-0 text-[11px] font-medium tabular-nums text-muted-foreground"
                          >
                            {percent}
                          </span>
                        </div>
                      </th>
                      <td className="px-2 py-3 text-right align-top tabular-nums sm:px-4">
                        {integer(item.quantity)}
                      </td>
                      <td className="px-2 py-3 text-right align-top font-medium tabular-nums sm:whitespace-nowrap sm:px-5">
                        {money(item.revenue)}
                      </td>
                    </tr>
                  );
                })}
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
