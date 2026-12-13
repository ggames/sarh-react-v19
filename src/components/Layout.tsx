import React from 'react';
import type { ReactNode } from 'react';
import ErrorBoundary from '@/components/ErrorBoundary';



import { Header } from "./Header";
import Main from "./Main";
// import Footer from "./Footer";
import Sidebar from "./Sidebar/Sidebar";



const Layout = ({ children }: { children?: ReactNode }) => {

  return (
    <ErrorBoundary><div className="flex min-h-screen">
      <Sidebar />
      <div className="w-full max-w-1200">
        <Header />
        <Main>{children}</Main>
      </div>


    </div>





  )</ErrorBoundary>);
}

export default React.memo(Layout);