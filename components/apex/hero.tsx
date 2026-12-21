'use client'

import { motion, useScroll, useTransform } from 'motion/react'
import { Globe, Mail, MapPin, Phone } from 'lucide-react'
import { profile } from '@/lib/resume'
import { easeOut } from './reveal'

const contacts = [
  { icon: Mail, label: profile.email, href: `mailto:${profile.email}` },
  { icon: Phone, label: profile.phone, href: `tel:${profile.phone.replace(/[^+\d]/g, '')}` },
  { icon: Globe, label: profile.linkedin, href: `https://${profile.linkedin}` },
  { icon: MapPin, label: profile.location },
]

export function Hero() {
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 600], [0, -120])
  const opacity = useTransform(scrollY, [0, 500], [1, 0])
  const words = profile.name.split(' ')

  return (
    <section id="home" className="relative flex min-h-svh flex-col justify-center pb-32 pt-32">
      <motion.div style={{ y, opacity }} className="flex flex-col gap-16">
        <div className="flex flex-col gap-4">
          <motion.p
            className="text-xl font-semibold uppercase tracking-tight text-primary md:text-2xl"
            initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.9, delay: 0.5, ease: easeOut }}
          >
            {profile.role}
          </motion.p>
          <h1 className="flex flex-wrap gap-x-[0.25em] text-6xl font-semibold leading-none tracking-tighter md:text-8xl">
            <span className="sr-only">{profile.name}</span>
            {words.map((word, wi) => (
              <span key={word} aria-hidden="true" className="inline-flex overflow-hidden pb-2">
                {word.split('').map((char, ci) => (
                  <motion.span
                    key={`${char}-${ci}`}
                    className="inline-block"
                    initial={{ y: '110%', rotate: 8 }}
                    animate={{ y: '0%', rotate: 0 }}
                    transition={{
                      duration: 1,
                      delay: 0.65 + wi * 0.18 + ci * 0.035,
                      ease: easeOut,
                    }}
                  >
                    {char}
                  </motion.span>
                ))}
              </span>
            ))}
          </h1>
        </div>

        <ul className="grid max-w-xl grid-cols-1 gap-x-10 gap-y-5 sm:grid-cols-2">
          {contacts.map(({ icon: Icon, label, href }, i) => (
            <motion.li
              key={label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.2 + i * 0.08, ease: easeOut }}
            >
              {href ? (
                <a
                  href={href}
                  className="group flex items-center gap-3 font-semibold transition-colors hover:text-primary"
                  {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
                >
                  <Icon className="size-5 shrink-0 text-primary transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" aria-hidden="true" />
                  {label}
                </a>
              ) : (
                <span className="flex items-center gap-3 font-semibold">
                  <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  {label}
                </span>
              )}
            </motion.li>
          ))}
        </ul>
      </motion.div>
    </section>
  )
}
