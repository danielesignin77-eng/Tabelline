import { LevelConfig } from './types';

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: "Il Bosco dei Numeri",
    description: "Impariamo le tabelline del 2, 5 e 10!",
    tables: [2, 5, 10],
    targetScore: 100
  },
  {
    id: 2,
    name: "La Montagna Rocciosa",
    description: "Sfida sulle tabelline del 3 e 4.",
    tables: [3, 4],
    targetScore: 150
  },
  {
    id: 3,
    name: "Il Castello delle Nuvole",
    description: "Attenzione: Tabelline del 6, 7, 8 e 9!",
    tables: [6, 7, 8, 9],
    targetScore: 200
  },
  {
    id: 4,
    name: "L'Arena dei Campioni",
    description: "Tutte le tabelline miste!",
    tables: [2,3,4,5,6,7,8,9,10],
    targetScore: 300,
    isTimed: true
  }
];
