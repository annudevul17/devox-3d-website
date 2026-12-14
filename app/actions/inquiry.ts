'use server'

export type InquiryState = {
  status: 'idle' | 'invalid' | 'received'
  message: string
  errors?: Partial<Record<'name' | 'email' | 'message', string>>
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Validates inquiries on the server. Delivery (email or database) is not connected yet. */
export async function submitInquiry(_: InquiryState, form: FormData): Promise<InquiryState> {
  const name = String(form.get('name') ?? '').trim()
  const email = String(form.get('email') ?? '').trim()
  const message = String(form.get('message') ?? '').trim()

  const errors: InquiryState['errors'] = {}
  if (name.length < 2 || name.length > 120) errors.name = 'Please enter your name.'
  if (!EMAIL.test(email) || email.length > 200) errors.email = 'Please enter a valid email address.'
  if (message.length < 10 || message.length > 4000) errors.message = 'Tell us a little more (10 to 4000 characters).'

  if (Object.keys(errors).length) {
    return { status: 'invalid', message: 'Please check the highlighted fields.', errors }
  }

  return {
    status: 'received',
    message: 'Your inquiry passed validation. Delivery is not connected yet, so it has not been sent anywhere.',
  }
}
