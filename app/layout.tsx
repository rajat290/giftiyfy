import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '../src/context/AuthContext'
import { CartProvider } from '../src/context/CartContext'
import Header from '../src/components/layout/Header'
import Footer from '../src/components/layout/Footer'
import { WishlistProvider } from '../src/context/WishlistContext'
import { RecentlyViewedProvider } from '../src/context/RecentlyViewedContext'
const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Giftify - Beautiful Gifts, Cakes & Flowers',
  description: 'Your one-stop destination for beautiful gifts, cakes, and flowers. Making every occasion special.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
    <body className={inter.className}>
  <AuthProvider>
    <CartProvider>
      <WishlistProvider>
        <RecentlyViewedProvider>
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
        </RecentlyViewedProvider>
      </WishlistProvider>
    </CartProvider>
  </AuthProvider>
</body>
    </html>
  )
}