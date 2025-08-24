import React from 'react'
import chefLogo from "../assets/logo.png"

const Nav = () => {
  return (
    <header className="flex items-center justify-center gap-2 sm:gap-3 h-16 sm:h-20 bg-white shadow-lg border-b border-gray-200 relative overflow-hidden px-4">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-r from-gray-50 to-gray-100"></div>
      <div className="absolute top-0 left-0 w-full h-full opacity-30">
        <div className="absolute top-1 sm:top-2 left-4 sm:left-10 w-6 h-6 sm:w-8 sm:h-8 bg-gray-200/50 rounded-full blur-sm"></div>
        <div className="absolute top-2 sm:top-4 right-8 sm:right-20 w-8 h-8 sm:w-12 sm:h-12 bg-gray-300/40 rounded-full blur-md"></div>
      </div>
      
      {/* Content */}
      <div className="relative flex items-center gap-2 sm:gap-3">
        <img src={chefLogo} alt="Chef Logo" className="h-8 w-auto sm:h-10 md:h-12 drop-shadow-md" />
        <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 drop-shadow-sm">
          AI Recipe Generator
        </h1>
      </div>
    </header>
  )
}

export default Nav