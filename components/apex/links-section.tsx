'use client'

import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { profile } from '@/lib/resume'
import { Reveal, easeOut } from './reveal'

const links = [
  { label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
  { label: 'Phone', value: profile.phone, href: `tel:${profile.phone.replace(/[^+\d]/g, '')}` },
  { label: 'LinkedIn', value: profile.linkedin, href: `https://${profile.linkedin}` },
]

export function LinksSection() {
  return (
    <section id="links" className="flex min-h-[80svh] scroll-mt-24 flex-col gap-10 pb-48 pt-24">
      <Reveal>
        <h2 className="text-5xl font-semibold tracking-tight text-primary">Links</h2>
      </Reveal>
      <ul className="flex flex-col">
        {links.map((link, i) => (
          <motion.li
            key={link.label}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: i * 0.08, ease: easeOut }}
          >
              <a
                href={link.href}
                className="group flex items-center justify-between gap-4 border-b border-border py-6"
                {...(link.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
              >
                <span className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground">{link.label}</span>
                  <span className="text-xl font-semibold transition-colors duration-300 group-hover:text-primary md:text-2xl">
                    {link.value}
                  </span>
                </span>
                <ArrowUpRight
                  className="size-6 shrink-0 text-muted-foreground transition-all duration-500 group-hover:rotate-45 group-hover:text-primary"
                  aria-hidden="true"
                />
              </a>
          </motion.li>
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">
        {'© '}
        {new Date().getFullYear()} {profile.name}
      </p>
    </section>
  )
}
