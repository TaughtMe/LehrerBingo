import { BingoItem } from './types';

export const DEFAULT_BINGO_TERMS: string[] = [
  "Können Sie mich hören?",
  "Sie sind noch gemutet",
  "Der Beamer geht nicht",
  "Jemand kommt zu spät",
  "Diskussion über Lüften",
  "Kaffeekasse wird erwähnt",
  "Frage, die per Mail geklärt wäre",
  "Handy klingelt laut",
  "Pädagogischer Tag",
  "Digitalisierung wird beklagt",
  "Jemand korrigiert nebenbei",
  "Terminkalender wird gesucht",
  "Schüler XY wird besprochen",
  "Pause wird überzogen",
  "Technik streikt komplett",
  "Jemand schläft fast ein",
  "Es gibt Kekse!",
  "Fenster auf/zu Diskussion",
  "Stundenplan-Probleme",
  "Schulleitung seufzt",
  "Kollege tippt laut am Laptop",
  "Ein Video wird gezeigt",
  "Jemand hat keinen Stift",
  "Protokollführer gesucht",
  "Das haben wir immer so gemacht",
  "Datenschutzbedenken",
  "Maskenpflicht Rückblick",
  "Der Kopierer ist kaputt",
  "Elternbeschwerde wird zitiert",
  "Jemand verlässt den Raum",
  "Schlüssel vergessen",
  "Nächster Termin unklar",
  "Mehrarbeit wird erwähnt",
  "Jemand isst ein Pausenbrot",
  "Ruhe im Raum (peinlich)",
  "Witz über Schüler",
  "Witz über Lehrer",
  "Whiteboard Stift leer",
  "HDMI Adapter fehlt",
  "Internet ist weg"
];

export const generateId = (): string => Math.random().toString(36).substring(2, 9);

export const getRandomItems = (count: number, source: string[] = DEFAULT_BINGO_TERMS): BingoItem[] => {
  const shuffled = [...source].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count).map(text => ({ id: generateId(), text }));
};
