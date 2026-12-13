import { test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'

test('PostgreSQL RLS permits own rows and isolates authenticated accounts', async () => {
  // Only auth.uid() and auth.users are stand-ins. SQL grants and policies run in real WASM Postgres.
  const db = new PGlite()
  const a = 'd808fb9a-d9a8-4857-96f9-675b18914bc4'
  const b = '0a4574e4-3773-4123-844c-5b33db689f2c'
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create table auth.users (id uuid primary key);
      insert into auth.users values ('${a}'),('${b}');
      create function auth.uid() returns uuid language sql stable as
        $$select current_setting('request.jwt.claim.sub', true)::uuid$$;
      grant usage on schema auth to authenticated;
    `)
    const sql = readFileSync('supabase/schema.sql', 'utf8')
    await db.exec(sql)
    await db.exec(sql)
    await db.exec('set role anon')
    await expect(db.query('select * from public.atelier_profiles')).rejects.toThrow(
      /permission denied/i,
    )
    await db.exec(`reset role; set role authenticated; set request.jwt.claim.sub='${a}'`)
    const insert = (id: string) =>
      db.query(`insert into public.atelier_profiles values($1,1,gen_random_uuid(),'{"v":1}')`, [id])
    await expect(insert(b)).rejects.toThrow(/security policy/i)
    await insert(a)
    const read = async () => (await db.query('select user_id from public.atelier_profiles')).rows
    expect(await read()).toEqual([{ user_id: a }])
    await expect(db.query('update public.atelier_profiles set user_id=$1', [b])).rejects.toThrow(
      /security policy/i,
    )
    await db.exec(`set request.jwt.claim.sub='${b}'`)
    expect(await read()).toEqual([])
    expect(
      (await db.query('update public.atelier_profiles set revision=9 returning *')).rows,
    ).toEqual([])
    await insert(b)
    expect(await read()).toEqual([{ user_id: b }])
    expect(
      (await db.query('update public.atelier_profiles set revision=2 returning revision::int'))
        .rows,
    ).toEqual([{ revision: 2 }])
    await expect(db.query('delete from public.atelier_profiles')).rejects.toThrow(
      /permission denied/i,
    )
    await db.exec('reset role')
    expect(
      (await db.query('select revision::int from public.atelier_profiles order by revision')).rows,
    ).toEqual([{ revision: 1 }, { revision: 2 }])
  } finally {
    await db.close()
  }
}, 30000)
