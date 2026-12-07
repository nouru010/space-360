import { z } from 'zod'

export const createBookingSchema = z.object({
  spaceId: z.uuid({ error: 'Choose a space' }),
  date: z.iso.date({ error: 'Choose a date' }),
  email: z.email({
    error: 'Enter a valid email address, like you@example.com',
  }),
})

export type CreateBookingInput = z.infer<typeof createBookingSchema>
