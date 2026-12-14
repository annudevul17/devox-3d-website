'use client'

import { ArrowUpRight } from 'lucide-react'
import { useActionState } from 'react'
import { type InquiryState, submitInquiry } from '@/app/actions/inquiry'
import { cn } from '@/lib/utils'

const initial: InquiryState = { status: 'idle', message: '' }
const BUDGETS = ['Under 10k', '10k to 30k', '30k to 75k', '75k+']

export function ContactSection() {
  const [state, action, pending] = useActionState(submitInquiry, initial)

  return (
    <section id="contact" aria-labelledby="contact-title" className="grid grid-cols-1 gap-14 bg-card px-5 py-28 md:px-10 md:py-36 lg:grid-cols-2">
      <div className="flex flex-col gap-6">
        <p className="font-sans text-xs uppercase tracking-[0.22em] text-muted-foreground">Project inquiry</p>
        <h2 id="contact-title" className="font-sans text-5xl leading-[1.02] font-medium tracking-tight text-balance md:text-7xl">
          Be the next <em className="font-serif font-normal italic">big</em> leap.
        </h2>
        <p className="max-w-md font-sans text-base leading-relaxed text-pretty text-muted-foreground">
          Tell us what you are building. We reply to every serious inquiry with next steps and a rough plan.
        </p>
      </div>

      <form action={action} noValidate className="flex flex-col gap-6">
        <Field label="Name" name="name" autoComplete="name" error={state.errors?.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" error={state.errors?.email} />

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 font-sans text-xs uppercase tracking-[0.22em] text-muted-foreground">Budget</legend>
          <div className="flex flex-wrap gap-2">
            {BUDGETS.map((b) => (
              <label key={b} className="cursor-pointer">
                <input type="radio" name="budget" value={b} className="peer sr-only" />
                <span className="block border border-border px-4 py-2 font-sans text-sm transition-colors peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring hover:border-foreground">
                  {b}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <label htmlFor="message" className="font-sans text-xs uppercase tracking-[0.22em] text-muted-foreground">
            Project
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            aria-invalid={Boolean(state.errors?.message)}
            aria-describedby={state.errors?.message ? 'message-error' : undefined}
            className="resize-none border-b border-border bg-transparent py-2 font-sans text-base leading-relaxed outline-none transition-colors focus:border-foreground aria-invalid:border-primary"
          />
          {state.errors?.message && (
            <p id="message-error" className="font-sans text-sm text-primary">
              {state.errors.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <button
            type="submit"
            disabled={pending}
            className="group flex w-fit items-center gap-4 bg-primary px-6 py-4 font-sans text-sm font-medium text-primary-foreground transition-colors hover:bg-secondary disabled:opacity-60"
          >
            {pending ? 'Checking…' : 'Send inquiry'}
            <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" aria-hidden="true" />
          </button>
          <p role="status" aria-live="polite" className={cn('max-w-xs font-sans text-sm leading-relaxed', state.status === 'invalid' ? 'text-primary' : 'text-muted-foreground')}>
            {state.message}
          </p>
        </div>
      </form>
    </section>
  )
}

type FieldProps = { label: string; name: string; type?: string; autoComplete?: string; error?: string }

function Field({ label, name, type = 'text', autoComplete, error }: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="font-sans text-xs uppercase tracking-[0.22em] text-muted-foreground">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className="border-b border-border bg-transparent py-2 font-sans text-base outline-none transition-colors focus:border-foreground aria-invalid:border-primary"
      />
      {error && (
        <p id={`${name}-error`} className="font-sans text-sm text-primary">
          {error}
        </p>
      )}
    </div>
  )
}
