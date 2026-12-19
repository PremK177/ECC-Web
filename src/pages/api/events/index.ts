import type { APIRoute } from 'astro';
import { events } from '../../../lib/server/db';
import { reply, unavailable } from '../../../lib/server/api';

export const prerender = false;
export const GET: APIRoute = async ({ params }) => {
  try {
    const rows = await events(params.slug);
    if (!params.slug) return reply(rows);
    return rows.length ? reply(rows[0]) : reply({ message: 'Event unavailable.' }, 404);
  } catch {
    return unavailable();
  }
};
