import assert from 'node:assert/strict';
import postgres from 'postgres';

const url = new URL(process.env.TEST_DATABASE_URL);
assert.ok(['localhost', '127.0.0.1'].includes(url.hostname));
const sql = postgres(url.href, { max: 4 });
const key = crypto.randomUUID();
const slug = 'test-' + key;
const person = email => ({ fullName: 'Example Student', email });
const roster = [person('one@example.test'), person('two@example.test')];

async function register(people, id = crypto.randomUUID()) {
  await sql.begin(async tx => {
    await tx`set local role ecc_api`;
    await tx`select club.register(${slug}, ${id}, ${people.length > 1 ? 'Team' : null}, ${sql.json(people)})`;
  });
}

try {
  await sql`insert into club.events
    (slug,title,description,venue,starts_at,ends_at,registration_deadline,registration_type,capacity,status)
    values (${slug},'Test','Test','Test',now()+interval '1 day',now()+interval '2 days',
      now()+interval '1 hour','mixed',3,'published')`;
  await register(roster,key);
  await register(roster,key);
  await assert.rejects(register([person('ONE@example.test')]), { code: '23505' });
  const results = await Promise.allSettled(['a','b'].map(name => register([person(name+'@example.test')])));
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 1);
  assert.equal(results.find(result => result.status === 'rejected').reason.code, 'P0001');
  await sql`update club.registrations set status='cancelled' where submission_key=${key}`;
  await assert.rejects(register([roster[0],roster[0]]), { code: '23505' });
  await register(roster);
  await sql`update club.events set capacity_unit='teams', capacity=3 where slug=${slug}`;
  await register([person('third@example.test'),person('fourth@example.test')]);
  await assert.rejects(register([person('last@example.test')]), { code: 'P0001' });
  await sql`update club.events set capacity=null,registration_deadline=now() where slug=${slug}`;
  await assert.rejects(register(roster), { code: 'P0001' });
  await sql`update club.events set status='draft' where slug=${slug}`;
  assert.equal((await sql`select * from club.event_availability where slug=${slug}`).length,0);
  await assert.rejects(register(roster), { code: 'P0001' });
  console.log('Registration checks passed');
} finally {
  await sql`delete from club.registrations where event_id in (select id from club.events where slug=${slug})`;
  await sql`delete from club.events where slug=${slug}`;
  await sql.end();
}
