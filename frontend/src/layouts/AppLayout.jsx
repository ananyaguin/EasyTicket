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
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#090A0E]">Skip to content</a>
      <Navbar />
      <main id="main" className="flex-1">
        <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-10"><LoadingState /></div>}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
