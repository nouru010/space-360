import { z } from 'zod'

export const createBookingSchema = z.object({
  spaceId: z.uuid({ error: 'spaceId must be a valid space id (uuid)' }),
  date: z.iso.date({ error: 'date must be a calendar day: YYYY-MM-DD' }),
  email: z.email({ error: 'email must be a valid email address' }),
})

export type CreateBookingInput = z.infer<typeof createBookingSchema>
