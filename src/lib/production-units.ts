import { normalizeProduction } from "./production.ts";

export const PRODUCTION_UNITS = ["Brasilia", "Nova Suiça", "Polo Empresarial"] as const;
const teamKey = (team: string) =>
  normalizeProduction(team)
    .split("|")
    .map((part) => part.trim().replace(/\s+/g, " "))
    .join("|");
const teamsByUnit = {
  Brasilia: [
    "COMERCIAL",
    "Equipe BACKOFFICE",
    "EQUIPE GOIANIA",
    "EQUIPE SAMAMBAIA",
    "MAIS BRASIL GO",
    "PÓS VENDA",
    "Sem Equipe",
    "VALPARAISO",
    "Vendas",
    "EQUIPE CAROLINE",
    "EQUIPE PARCEIROS DF",
    "EQUIPE FLÁVIO",
    "EQUIPE VALPARAISO",
    "EQUIPE RAVILLA",
    "EQUIPE BIANCA",
    "EQUIPE WALISSON",
    "EQUIPE PAP ROBERT",
    "Equipe BACKOFFICE | EQUIPE BACKOFFICE | Sem Equipe",
    "EQUIPE ADM DF | Sem Equipe",
    "CEILANDIA",
    "EQUIPE PARCEIROS DF | Sem Equipe",
    "EQUIPE PAP JOSIMAR",
  ],
  "Nova Suiça": [
    "EQUIPE ANA FLAVIA",
    "EQUIPE ELIZEU",
    "EQUIPE JHENIFER",
    "EQUIPE KALLYTA",
    "EQUIPE KASSIA",
    "EQUIPE MAURO",
    "EQUIPE DIOGO OLIVEIRA",
    "EQUIPE LETICIA ZARPELON",
    "EQUIPE GEYSON",
    "EQUIPE NICOLAS",
    "Equipe BACKOFFICE | EQUIPE MAURO",
  ],
  "Polo Empresarial": [
    "Equipe Pós Venda | EQUIPE TALITA",
    "EQUIPE LUCIANA",
    "EQUIPE TALITA",
    "Equipe Michele",
    "Equipe BACKOFFICE | EQUIPE LUCIANA",
    "Equipe Pós Venda",
    "Equipe BACKOFFICE | EQUIPE LUCIANA | Equipe Pós Venda",
  ],
};
const unitByTeam = new Map(
  Object.entries(teamsByUnit).flatMap(([unit, teams]) =>
    teams.map((team) => [teamKey(team), unit] as const),
  ),
);
export const productionUnit = (team: string) => unitByTeam.get(teamKey(team)) ?? "Não mapeada";
