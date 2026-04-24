import type { LobbyGroup } from "./types";

export function buildLobbies(): LobbyGroup[] {
  return [
    { id: "big_oil", name: "Big Oil", favor: 0, money: 0 },
    { id: "big_tech", name: "Big Tech", favor: 0, money: 0 },
    { id: "big_pharma", name: "Big Pharma", favor: 0, money: 0 },
    { id: "wall_street", name: "Wall Street", favor: 0, money: 0 },
    { id: "unions", name: "Unions", favor: 0, money: 0 },
    { id: "defense", name: "Defense Contractors", favor: 0, money: 0 },
    { id: "agri", name: "Agribusiness", favor: 0, money: 0 },
  ];
}
