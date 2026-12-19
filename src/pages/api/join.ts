import { getSecret } from 'astro:env/server';
import type { APIRoute } from 'astro';
import { z } from 'zod';
import { person, submit } from '../../lib/server/api';
import { database } from '../../lib/server/db';

export const prerender = false;
const application = person.extend({
  studyYear: z.enum(['1', '2', '3', '4', 'other']),
  interests: z.string().trim().max(600).optional(),
});

export const POST: APIRoute = context => submit(context, application, async (data, key) => {
  const cycle = getSecret('RECRUITMENT_CYCLE')?.trim();
  if (!cycle) throw new Error('Missing recruitment cycle');
  const sql = database();
  await sql`insert into club.membership_applications
    (full_name,email,study_year,interests,recruitment_cycle,submission_key)
    values (${data.fullName},${data.email},${data.studyYear},${data.interests || null},${cycle},${key})
    on conflict do nothing`;
  return 'Thank you. Only the first application per email is recorded each cycle.';
});
