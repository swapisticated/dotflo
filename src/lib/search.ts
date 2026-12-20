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

/** the four apps opened most */
export const mostUsed = (c: Ctx) =>
  visible(c)
    .filter(a => (c.use[a.packageName] ?? 0) > 0)
    .sort((x, y) => (c.use[y.packageName] ?? 0) - (c.use[x.packageName] ?? 0))
    .slice(0, 4);

/** names that start with the query first, then by use, then by name */
export function search(q0: string, c: Ctx, people: { name: string; number: string }[] = []): Hit[] {
  const q = q0.toLowerCase().trim();
  const out: Hit[] = [];
  const v = calc(q);
  if (v !== null) {
    out.push({ kind: 'sum', label: '= ' + v, detail: q + ' = ' + v });
  }
  visible(c)
    .filter(a => nameOf(a, c.names).includes(q))
    .sort((x, y) => {
      const nx = nameOf(x, c.names);
      const ny = nameOf(y, c.names);
      return (
        Number(ny.startsWith(q)) - Number(nx.startsWith(q)) ||
        (q ? (c.use[y.packageName] ?? 0) - (c.use[x.packageName] ?? 0) : 0) ||
        nx.localeCompare(ny)
      );
    })
    .forEach(a => out.push({ kind: 'app', app: a, label: nameOf(a, c.names) }));
  if (q) {
    people.forEach(p => out.push({ kind: 'person', label: p.name.toLowerCase(), number: p.number }));
  }
  return out;
}
