import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export default function useHashScroll() {
  const location = useLocation()

  useEffect(() => {
    if (!location.hash) return
    document.querySelector(location.hash)?.scrollIntoView()
  }, [location.hash, location.pathname])
}
