import type { APIRoute } from 'astro';
import { z } from 'zod';
import { person, submit } from '../../../../lib/server/api';
import { database } from '../../../../lib/server/db';

export const prerender = false;
const registration = z.object({
  teamName: z.string().trim().min(1).max(100).optional(),
  participants: z.array(person).min(1).max(50),
  consent: z.literal(true),
});

export const POST: APIRoute = context => submit(context, registration, async (data, key) => {
  const sql = database();
  await sql`select club.register(${context.params.slug!}, ${key}, ${data.teamName ?? null},
    ${sql.json(data.participants)})`;
  return 'Registration confirmed. Keep a copy of the event details.';
});
