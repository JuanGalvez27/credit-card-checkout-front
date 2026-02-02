import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center">
            {/* Mobile-first container: max-w-md matching iPhone SE width roughly, but flexible */}
            <div className="w-full max-w-md bg-white min-h-screen shadow-xl flex flex-col">
                <header className="bg-blue-600 text-white p-4 shadow-md sticky top-0 z-10">
                    <div className="flex items-center justify-between">
                        <Link to="/" className="flex items-center gap-2 font-bold text-lg">
                            <ShoppingBag size={24} />
                            <span>Store</span>
                        </Link>
                    </div>
                </header>

                <main className="flex-1 p-4 overflow-y-auto">
                    {children}
                </main>

                <footer className="bg-gray-100 p-4 text-center text-xs text-gray-500">
                    &copy; 2026 Credit Card Checkout
                </footer>
            </div>
        </div>
    );
};

export default Layout;
