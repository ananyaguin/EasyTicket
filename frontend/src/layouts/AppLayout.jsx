import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import Footer from '../components/Footer'
import LoadingState from '../components/LoadingState'
import Navbar from '../components/Navbar'
import useHashScroll from '../hooks/useHashScroll'

export default function AppLayout() {
  useHashScroll()

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-10"><LoadingState /></div>}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
