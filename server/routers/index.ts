/**
 * Root API router. Every request to /api/... arrives here.
 *
 * Each domain gets its own router file beside this one and is mounted below.
 * Input schemas (Zod) live in server/validation/<domain>.ts.
 */

import { sql } from 'drizzle-orm'
import { Hono } from 'hono'
import { db } from '@/server/db'
import { bookingsRouter } from './bookings'
import { spacesRouter } from './spaces'

export const app = new Hono()
  .basePath('/api')
  .get('/health', async (c) => {
    try {
      await db.execute(sql`select 1`)
      return c.json({ ok: true, database: 'up' }, 200)
    } catch (error) {
      console.error('health check: database unreachable', error)
      return c.json({ ok: false, database: 'down' }, 503)
    }
  })
  .route('/bookings', bookingsRouter)
  .route('/spaces', spacesRouter)
  .notFound((c) => c.json({ error: 'NOT_FOUND' }, 404))

export type AppType = typeof app
