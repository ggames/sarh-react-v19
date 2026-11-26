import type { ReactNode } from "react"
import { Outlet } from "react-router-dom"

const Main = ({ children }: { children?: ReactNode }) => {
  return (
    <main className="flex-1 p-4" >

      {children ?? <Outlet />}

    </main>
  )
}

export default Main
