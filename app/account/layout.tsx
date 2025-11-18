import React from 'react'
import AccountSidebar from '../../src/components/account/AccountSidebar'

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="container-custom py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        <AccountSidebar />
        <div className="flex-1">
          {children}
        </div>
      </div>
    </div>
  )
}