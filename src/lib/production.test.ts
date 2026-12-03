import assert from "node:assert/strict";
import { test } from "node:test";
import {
  exportProductionCsv,
  orderCount,
  parseProductionCsv,
  productionNumber,
  productionCategory,
  isMobileActivation,
  isMigration,
  isFtth,
  isRenewal,
  isServiceRevenue,
  revenue,
  sumProduction,
  rankProduction,
  type ProductionRow,
} from "./production.ts";

test("ranking aggregates both measures, uses approved towers and sorts deterministically", () => {
  const row = (name: string, GRUPO: string, units: string, price: string): ProductionRow => ({
    "PROPRIETÁRIO DO PEDIDO": name,
    GRUPO,
    QUANTIDADE: units,
    "VALOR UNIT": price,
  });
  const rows = [
    row("Ana", "Móvel Altas Totais", "2", "100"),
    row("Ana", "Móvel Altas Totais", "3", "10"),
    row("Bia", "Móvel Altas Totais", "4", "1000"),
    row("Ana", "Móvel - Migração", "1", "20"),
    row("Bia", "Móvel - Migração PP", "100", "100"),
    row("Ana", "Móvel - Aparelhos", "1", "200"),
    row("Ana", "Móvel - Trocas", "2", "50"),
    row("Bia", "Equipamento", "10", "1000"),
    row("Bia", "Fixa Básica Ativação Total - Voz | Dados | SVA", "2", "80"),
    row("Ana", "Fixa Básica PF Ativação Total - Voz | Dados | SVA", "10", "80"),
  ];
  assert.deepEqual(rankProduction(rows, "movel"), [
    { name: "Ana", quantity: 5, revenue: 110 },
    { name: "Bia", quantity: 4, revenue: 1000 },
  ]);
  assert.deepEqual(rankProduction(rows, "migracao"), [{ name: "Ana", quantity: 1, revenue: 20 }]);
  assert.deepEqual(rankProduction(rows, "aparelhos"), [{ name: "Ana", quantity: 3, revenue: 250 }]);
  assert.deepEqual(rankProduction(rows, "fixa"), [{ name: "Bia", quantity: 2, revenue: 80 }]);
  const total = rankProduction(rows, "total");
  assert.equal(total[0].name, "Bia");
  assert.equal(
    total.reduce((sum, item) => sum + item.revenue, 0),
    sumProduction(rows.filter((row) => isServiceRevenue(row) && !isRenewal(row))),
  );
  assert.equal(
    total.reduce((sum, item) => sum + item.revenue, 0),
    2370,
  );
  assert.deepEqual(
    rankProduction([row("Só aparelhos", "Móvel - Aparelhos", "2", "999")], "total"),
    [],
  );
  const filtered = rows.filter((row) => row["PROPRIETÁRIO DO PEDIDO"] === "Ana");
  assert.equal(rankProduction(filtered, "total").length, 1);
  assert.deepEqual(rankProduction(filtered, "fixa"), []);
  assert.deepEqual(rankProduction([], "total"), []);
  assert.deepEqual(
    rankProduction(
      [row("Zé", "Móvel Altas Totais", "1", "10"), row("Ana", "Móvel Altas Totais", "1", "10")],
      "movel",
    ).map((row) => row.name),
    ["Ana", "Zé"],
  );
});

test("total revenue ranking excludes renewals, migrations and devices while preserving their towers", () => {
  const rows = [
    {
      "PROPRIETÁRIO DO PEDIDO": "Ana",
      GRUPO: "Móvel Altas Totais",
      QUANTIDADE: "2",
      "VALOR UNIT": "100",
    },
    {
      "PROPRIETÁRIO DO PEDIDO": "Ana",
      GRUPO: "Fixa Renovação",
      QUANTIDADE: "3",
      "VALOR UNIT": "900",
    },
    {
      "PROPRIETÁRIO DO PEDIDO": "Bia",
      GRUPO: "Móvel - Migração",
      QUANTIDADE: "4",
      "VALOR UNIT": "800",
    },
    {
      "PROPRIETÁRIO DO PEDIDO": "Bia",
      GRUPO: "Móvel - Aparelhos",
      QUANTIDADE: "1",
      "VALOR UNIT": "2000",
    },
  ];
  assert.deepEqual(rankProduction(rows, "total"), [{ name: "Ana", quantity: 2, revenue: 100 }]);
  assert.deepEqual(rankProduction(rows, "migracao"), [{ name: "Bia", quantity: 4, revenue: 800 }]);
  assert.deepEqual(rankProduction(rows, "aparelhos"), [
    { name: "Bia", quantity: 1, revenue: 2000 },
  ]);
});

test("commercial groups use exact approved names, excluding similar groups", () => {
  assert.equal(productionCategory({ GRUPO: "Móvel Altas Totais" }), "Móvel");
  assert.equal(productionCategory({ GRUPO: "Móvel - Migração" }), "Migração");
  assert.equal(
    productionCategory({ GRUPO: "Fixa Básica Ativação Total - Voz | Dados | SVA" }),
    "Fixa Básica",
  );
  for (const GRUPO of [
    "Móvel Altas - Modem",
    "Alta Dados",
    "Vivo Travel",
    "Móvel - Migração PP",
    "Fixa Básica PF Ativação Total - Voz | Dados | SVA",
  ]) {
    const row = { GRUPO };
    assert.equal(isMobileActivation(row), false);
    assert.equal(isMigration(row), false);
    assert.equal(isFtth(row), false);
    assert.equal(productionCategory(row), "Outros");
    assert.equal(isRenewal(row), false);
  }
});

test("devices include only Aparelhos and Trocas and aggregate both groups", () => {
  const rows = [
    { GRUPO: "Móvel - Aparelhos", "NUMERO ATIVIDADE": "S1", "VALOR UNIT": "1000", QUANTIDADE: "2" },
    { GRUPO: "Móvel - Trocas", "NUMERO ATIVIDADE": "S1", "VALOR UNIT": "500", QUANTIDADE: "3" },
    { GRUPO: "Equipamento", "NUMERO ATIVIDADE": "S2", "VALOR UNIT": "9000", QUANTIDADE: "1" },
    {
      GRUPO: "Móvel - Aparelhos Extra",
      "NUMERO ATIVIDADE": "S3",
      "VALOR UNIT": "9000",
      QUANTIDADE: "1",
    },
  ];
  const devices = rows.filter((row) => productionCategory(row) === "Aparelhos");
  assert.equal(devices.length, 2);
  assert.equal(sumProduction(devices), 1500);
  assert.equal(orderCount(devices), 1);
});

test("CSV preserves quoted text, multiline fields, empty cells and escaped quotes", () => {
  assert.deepEqual(
    parseProductionCsv('\uFEFFa,b,c\r\n"cliente, filial","texto\ncom ""aspas""",\r\n'),
    [
      ["a", "b", "c"],
      ["cliente, filial", 'texto\ncom "aspas"', ""],
    ],
  );
  assert.throws(() => parseProductionCsv('a\n"incompleto'));
});
test("revenue sums source amounts once regardless of quantity and preserves distinct orders", () => {
  const rows: ProductionRow[] = [
    { "NUMERO ATIVIDADE": "S1", "VALOR UNIT": "12.50", QUANTIDADE: "3" },
    { "NUMERO ATIVIDADE": "S1", "VALOR UNIT": "10", QUANTIDADE: "2" },
    { "NUMERO ATIVIDADE": "S2", "VALOR UNIT": "0", QUANTIDADE: "1" },
  ];
  assert.equal(revenue(rows[0]), 12.5);
  assert.equal(sumProduction(rows), 22.5);
  assert.equal(revenue({ "VALOR UNIT": "42", QUANTIDADE: "0" }), 42);
  assert.equal(revenue({ "VALOR UNIT": "-10", QUANTIDADE: "5" }), -10);
  assert.equal(orderCount(rows), 2);
  assert.throws(() => productionNumber("1.234,56"));
  assert.throws(() => productionNumber("NaN"));
});
test("export preserves identifiers and neutralizes spreadsheet formulas", () => {
  const result = parseProductionCsv(
    exportProductionCsv([{ id: "00123", name: '=HYPERLINK("x")' }], ["id", "name"]),
  );
  assert.equal(result[1][0], "00123");
  assert.equal(result[1][1], '\'=HYPERLINK("x")');
});
