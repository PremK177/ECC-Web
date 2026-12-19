import { getSecret } from 'astro:env/server';
import type { APIContext } from 'astro';
import { z } from 'zod';
import { database } from './db';

export function reply(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

export function unavailable() {
  console.error('Club service unavailable');
  return reply({ message: 'Service temporarily unavailable. Please try again.' }, 503);
}

export const person = z.object({
  fullName: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
});

const submission = z.object({
  token: z.string().min(1).max(2048),
  key: z.uuid(),
});

export async function submit<T>(
  context: APIContext,
  schema: z.ZodType<T>,
  save: (data: T, key: string) => Promise<string>,
) {
  const { request, url } = context;
  const invalid = () => reply({ message: 'Check the form fields and complete the verification.' }, 400);
  if (request.headers.get('origin') !== url.origin) return reply({ message: 'Invalid origin.' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return invalid();
  if (Number(request.headers.get('content-length')) > 32768) return invalid();
  try {
    const raw = await request.text();
    if (raw.length > 32768) return invalid();
    const body = JSON.parse(raw);
    const meta = submission.safeParse(body);
    const input = schema.safeParse(body);
    if (!meta.success || !input.success) return invalid();

    const secret = getSecret('TURNSTILE_SECRET_KEY');
    if (!secret || (!import.meta.env.DEV && secret.startsWith('1x000000'))) return unavailable();
    const sql = database();
    const [limit] = await sql`select club.allow_request(${context.clientAddress}) as allowed`;
    if (!limit.allowed) return reply({ message: 'Too many requests. Try again in a minute.' }, 429);

    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: meta.data.token }),
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return unavailable();
    const check = await response.json();
    if (!check.success || (!import.meta.env.DEV && check.hostname !== url.hostname)) return invalid();

    const message = await save(input.data, meta.data.key);
    return reply({ message });
  } catch (error) {
    if (error instanceof SyntaxError) return invalid();
    if (error instanceof Error && 'code' in error) {
      if (error.code === '23505') return reply({ message: 'A duplicate entry prevented submission.' }, 409);
      if (error.code === 'P0001') return reply({ message: 'Registration unavailable. Check team size, deadline and remaining places.' }, 409);
    }
    return unavailable();
  }
}
