import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'

export default function Layout() {
  return (
    <>
      <Navbar />
      <main className="container py-4 py-md-5">
        <Outlet />
      </main>
    </>
  )
}
