'use client'

import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Briefcase, FileText, Link2, User, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

const items = [
  { id: 'home', label: 'Home', icon: User },
  { id: 'summary', label: 'Summary', icon: Briefcase },
  { id: 'experience', label: 'Experience', icon: FileText },
  { id: 'skills', label: 'Skills', icon: Zap },
  { id: 'links', label: 'Links', icon: Link2 },
]

export function DockNav() {
  const [active, setActive] = useState('home')

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id)
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    for (const item of items) {
      const el = document.getElementById(item.id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [])

  return (
    <motion.nav
      aria-label="Sections"
      className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
      initial={{ y: 120, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 160, damping: 22, delay: 1.4 }}
    >
      <ul className="flex items-center gap-1 rounded-full border border-border bg-card/50 p-1 shadow-2xl backdrop-blur-xl">
        {items.map(({ id, label, icon: Icon }) => {
          const isActive = active === id
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={() => setActive(id)}
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'relative flex items-center gap-2 rounded-full px-3.5 py-3 text-sm font-semibold transition-colors duration-300 md:px-8',
                  isActive ? 'text-primary-foreground' : 'text-foreground/80 hover:text-foreground',
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="dock-pill"
                    className="absolute inset-0 rounded-full bg-foreground"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon className="relative size-5 md:size-4" aria-hidden="true" />
                <span className="relative hidden md:inline">{label}</span>
                <span className="sr-only md:hidden">{label}</span>
              </a>
            </li>
          )
        })}
      </ul>
    </motion.nav>
  )
}
