import { calc } from './calc';

export type AppInfo = {
  name: string;
  packageName: string;
  className: string;
  updated: number;
  installed?: number; // first install time, for showing new apps
  system: boolean;
};

export type Hit =
  | { kind: 'app'; app: AppInfo; label: string }
  | { kind: 'sum'; label: string; detail: string }
  | { kind: 'person'; label: string; number: string };

type Ctx = {
  apps: AppInfo[];
  hidden: Set<string>;
  names: Record<string, string>;
  use: Record<string, number>;
};

export const nameOf = (a: AppInfo, names: Record<string, string>) =>
  names[a.packageName] ?? a.name.toLowerCase();

export const visible = ({ apps, hidden }: Ctx) => apps.filter(a => !hidden.has(a.packageName));

/** apps sorted by name, hidden left out */
export const allApps = (c: Ctx) =>
  visible(c).sort((x, y) => nameOf(x, c.names).localeCompare(nameOf(y, c.names)));

/** the apps opened most, four unless asked for more */
export const mostUsed = (c: Ctx, n = 4) =>
  visible(c)
    .filter(a => (c.use[a.packageName] ?? 0) > 0)
    .sort((x, y) => (c.use[y.packageName] ?? 0) - (c.use[x.packageName] ?? 0))
    .slice(0, n);

/**
 * how well a name answers what was typed, lower is better, -1 for not at all:
 * 0 the whole name, 1 its start, 2 the start of a later word ("store" in play store), 3 the first letters of its words
 * ("ps" for play store), 4 anywhere inside, 5 the letters in order with others between ("wtsp" for whatsapp)
 */
export function rank(name: string, q: string): number {
  if (!q) {
    return 4;
  }
  if (name === q) {
    return 0;
  }
  if (name.startsWith(q)) {
    return 1;
  }
  const words = name.split(/[^a-z0-9]+/).filter(Boolean);
  if (words.some(w => w.startsWith(q))) {
    return 2;
  }
  if (words.length > 1 && words.map(w => w[0]).join('').startsWith(q)) {
    return 3;
  }
  if (name.includes(q)) {
    return 4;
  }
  // letters in order: only from three letters on, and the first letter must be the name's first, or short queries match everything
  if (q.length >= 3 && name[0] === q[0]) {
    let i = 0;
    for (const ch of name) {
      if (ch === q[i]) {
        i++;
      }
    }
    if (i === q.length) {
      return 5;
    }
  }
  return -1;
}

/** best answers first: by how well the name fits, then by use, then by name */
export function search(q0: string, c: Ctx, people: { name: string; number: string }[] = []): Hit[] {
  const q = q0.toLowerCase().trim();
  const out: Hit[] = [];
  const v = calc(q);
  if (v !== null) {
    out.push({ kind: 'sum', label: '= ' + v, detail: q + ' = ' + v });
  }
  visible(c)
    .map(a => ({ a, n: nameOf(a, c.names), r: 0 }))
    .map(x => ({ ...x, r: rank(x.n, q) }))
    .filter(x => x.r >= 0)
    .sort((x, y) => x.r - y.r || (q ? (c.use[y.a.packageName] ?? 0) - (c.use[x.a.packageName] ?? 0) : 0) || x.n.localeCompare(y.n))
    .forEach(x => out.push({ kind: 'app', app: x.a, label: x.n }));
  if (q) {
    people.forEach(p => out.push({ kind: 'person', label: p.name.toLowerCase(), number: p.number }));
  }
  return out;
}
