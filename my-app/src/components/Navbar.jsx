import React from 'react'
import { Link } from 'react-router-dom'

export default function Navbar({ user, onLogout }) {
  return (
    <nav className="fixed top-0 left-0 w-full z-50 flex justify-between items-center bg-white/80 backdrop-blur-md shadow-md px-6 py-3">
      {/* Logo */}
      <h1 className="text-2xl font-extrabold text-blue-600 tracking-tight">
        Pitch Craft App
      </h1>

      {/* Links */}
      <div className="flex flex-wrap items-center gap-5 text-gray-700 font-medium">
     

        {user ? (
          <>
            <Link
              to="/dashboard"
              className="hover:text-blue-600 transition duration-200"
            >
              Dashboard
            </Link>
            <button
              onClick={onLogout}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-1.5 rounded-full transition-all duration-200 shadow-sm"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="hover:text-blue-600 transition duration-200"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-full transition-all duration-200 shadow-sm"
            >
              Signup
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}
