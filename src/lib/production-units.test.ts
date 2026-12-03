import assert from "node:assert/strict";
import { test } from "node:test";
import { productionUnit } from "./production-units.ts";

test("unit mapping preserves complete team combinations and distinguishes post-sales labels", () => {
  assert.equal(productionUnit("Equipe BACKOFFICE"), "Brasilia");
  assert.equal(productionUnit("Equipe BACKOFFICE | EQUIPE LUCIANA"), "Polo Empresarial");
  assert.equal(productionUnit("Equipe BACKOFFICE | EQUIPE MAURO"), "Nova Suiça");
  assert.equal(productionUnit("Equipe BACKOFFICE | EQUIPE BACKOFFICE | Sem Equipe"), "Brasilia");
  assert.equal(
    productionUnit("Equipe BACKOFFICE | EQUIPE LUCIANA | Equipe Pós Venda"),
    "Polo Empresarial",
  );
  assert.equal(productionUnit("PÓS VENDA"), "Brasilia");
  assert.equal(productionUnit("Equipe Pós Venda"), "Polo Empresarial");
  assert.equal(
    productionUnit("  equipe   backoffice |  equipe luciana | EQUIPE POS VENDA  "),
    "Polo Empresarial",
  );
  assert.equal(productionUnit("EQUIPE NOVA"), "Não mapeada");
  assert.equal(productionUnit(""), "Não mapeada");
  assert.equal(productionUnit("EQUIPE MAURO | EQUIPE LUCIANA"), "Não mapeada");
});
