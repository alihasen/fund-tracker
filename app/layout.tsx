import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Fund Tracker',
  description: 'Track monthly fund collections',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
