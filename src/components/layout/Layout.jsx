import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

/**
 * Layout global contenedor para organizar las vistas dentro del navbar y el footer.
 */
export const Layout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-[#FFFDFD]">
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};
