import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signIn = async (apartmentId, password) => {
    try {
      // Fetch apartment from database to verify credentials
      const { data: apartment, error: fetchError } = await supabase
        .from('apartments')
        .select('*')
        .eq('apartment_id', apartmentId)
        .single()

      if (fetchError || !apartment) {
        throw new Error('Apartamento no encontrado')
      }

      // Verify password
      if (apartment.password !== password) {
        throw new Error('Contraseña incorrecta')
      }

      // Create a session using Supabase Auth
      // We'll use the apartment_id as email (Supabase requires email format)
      const email = `${apartmentId.replace(/\s/g, '_')}@padel.local`
      
      // Sign in with a custom JWT approach or use Supabase's signInWithPassword
      // For simplicity, we'll store user data in localStorage and use it
      const userData = {
        apartment_id: apartment.apartment_id,
        role: apartment.role,
        id: apartment.id
      }

      // Store in localStorage for persistence
      localStorage.setItem('padel_user', JSON.stringify(userData))
      setUser(userData)

      return { user: userData, error: null }
    } catch (error) {
      return { user: null, error: error.message }
    }
  }

  const signOut = async () => {
    localStorage.removeItem('padel_user')
    setUser(null)
  }

  useEffect(() => {
    // Load user from localStorage on mount
    const storedUser = localStorage.getItem('padel_user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  const value = {
    user,
    loading,
    signIn,
    signOut,
    isAdmin: user?.role === 'admin'
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
