import React, { useState } from 'react'
import { supabase } from '../supabaseClient'
import { useNavigate } from 'react-router-dom'

export default function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSignup = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // ✅ Sign up with metadata (includes name)
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
      },
    })

    if (error) {
      setError(error.message)
    } else {
      alert('Signup successful! Please verify your email before logging in.')
      navigate('/login')
    }

    setLoading(false)
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-green-50 to-green-100">
      <form
        onSubmit={handleSignup}
        className="w-96 bg-white shadow-lg p-8 rounded-2xl border border-green-100"
      >
        <h2 className="text-center text-3xl font-extrabold mb-6 text-green-600">
          Create Account
        </h2>

        <div className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Full Name"
            className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="email"
            placeholder="Email"
            className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            disabled={loading}
            className="bg-green-600 text-white font-semibold py-3 rounded-lg hover:bg-green-700 transition-all duration-200 shadow-md"
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>

          {error && (
            <p className="text-red-500 text-sm text-center mt-2">{error}</p>
          )}
        </div>

        <p className="text-sm text-gray-600 text-center mt-5">
          Already have an account?{' '}
          <span
            onClick={() => navigate('/login')}
            className="text-green-600 font-semibold cursor-pointer hover:underline"
          >
            Log in
          </span>
        </p>
      </form>
    </div>
  )
}
