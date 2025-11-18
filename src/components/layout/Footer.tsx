import React from 'react'
import Link from 'next/link'

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="col-span-1">
            <Link href="/" className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">G</span>
              </div>
              <span className="text-xl font-bold">Giftify</span>
            </Link>
            <p className="text-gray-400 mb-4">
              Your one-stop destination for beautiful gifts, cakes, and flowers. Making every occasion special.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-gray-400 hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/products" className="text-gray-400 hover:text-white transition-colors">All Products</Link></li>
              <li><Link href="/categories" className="text-gray-400 hover:text-white transition-colors">Categories</Link></li>
              <li><Link href="/about" className="text-gray-400 hover:text-white transition-colors">About Us</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Categories</h3>
            <ul className="space-y-2">
              <li><Link href="/category/cakes" className="text-gray-400 hover:text-white transition-colors">Cakes</Link></li>
              <li><Link href="/category/flowers" className="text-gray-400 hover:text-white transition-colors">Flowers</Link></li>
              <li><Link href="/category/personalized-gifts" className="text-gray-400 hover:text-white transition-colors">Personalized Gifts</Link></li>
              <li><Link href="/category/plants" className="text-gray-400 hover:text-white transition-colors">Plants</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-2 text-gray-400">
              <li>📞 +1 (555) 123-4567</li>
              <li>✉️ support@giftify.com</li>
              <li>📍 123 Gift Street, City, State 12345</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} Giftify. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer