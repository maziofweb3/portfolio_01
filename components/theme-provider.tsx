'use client'

import * as React from 'react'
import { usePathname } from 'next/navigation'
import {
  ThemeProvider as NextThemesProvider,
  type ThemeProviderProps,
} from 'next-themes'

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  const pathname = usePathname()
  const isCms = pathname === '/cms' || pathname?.startsWith('/cms/')

  return (
    <NextThemesProvider {...props} forcedTheme={isCms ? 'dark' : undefined}>
      {children}
    </NextThemesProvider>
  )
}
