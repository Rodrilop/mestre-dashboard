import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Mestre — Gestão de Obra',
  description: 'Controle financeiro inteligente para obras',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
