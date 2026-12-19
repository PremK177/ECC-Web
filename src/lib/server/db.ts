import { getSecret } from 'astro:env/server';
import postgres from 'postgres';

let connection: ReturnType<typeof postgres> | undefined;

export function database() {
  const url = getSecret('DATABASE_URL');
  if (!url) throw new Error('Missing database configuration');
  return connection ??= postgres(url, {
    prepare: false,
    max: 2,
    connect_timeout: 5,
    idle_timeout: 10,
    ssl: ['localhost', '127.0.0.1'].includes(new URL(url).hostname) ? false : { ca: getSecret('DATABASE_CA'), rejectUnauthorized: true },
  });
}

export interface ClubEvent {
  slug: string;
  title: string;
  description: string;
  venue: string;
  starts_at: Date;
  ends_at: Date;
  registration_deadline: Date;
  registration_type: 'individual' | 'team' | 'mixed';
  capacity_unit: 'participants' | 'teams';
  min_team_size: number;
  max_team_size: number;
  remaining: number | null;
  state: 'open' | 'full' | 'closed' | 'cancelled';
  past: boolean;
}

export async function events(slug?: string) {
  const sql = database();
  return sql<ClubEvent[]> `
    select * from club.event_availability
    ${slug ? sql`where slug = ${slug}` : sql``}
    order by past, case when past then ends_at end desc, starts_at
  `;
}

const formatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short',
});

export function dateLabel(date: Date) {
  return formatter.format(date) + ' IST';
}
