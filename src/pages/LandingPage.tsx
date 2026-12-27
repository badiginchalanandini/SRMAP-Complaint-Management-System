import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { ShieldAlert, Wrench, Users, CheckCircle } from 'lucide-react';

// ============================================================================
// 🖼️ PASTE YOUR DIRECT IMAGE ADDRESS HERE
// Replace the URL inside the quotes below with your direct image link.
// For example: "https://example.com/my-image.jpg"
// ============================================================================
const BACKGROUND_IMAGE_URL = "https://contentstatic.techgig.com/photo/82698926/technology-business-incubator-of-srm-university-ap-launches-first-start-up-venture-cohort.jpg?3254395";

// ============================================================================
// 🖼️ PASTE YOUR DIRECT LOGO IMAGE ADDRESS HERE
// ============================================================================
const LOGO_IMAGE_URL = "https://upload.wikimedia.org/wikipedia/en/6/6e/SRM_University%2C_Andhra_Pradesh_logo.png";

export default function LandingPage() {
  const { token } = useAuthStore();

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Navbar */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={LOGO_IMAGE_URL} alt="SRMAP Logo" className="h-10 object-contain" />
            <span className="font-bold text-xl text-gray-900 tracking-tight">SRMAP CMS</span>
          </div>
          <div className="flex gap-4">
            <Link to="/login" className="bg-gray-900 hover:bg-black text-white font-medium px-5 py-2 rounded-lg shadow-sm transition-all">
              Login
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <div 
          className="relative overflow-hidden min-h-[calc(100vh-64px)] flex flex-col bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url("${BACKGROUND_IMAGE_URL}")` }}
        >
          <div className="relative w-full px-4 sm:px-6 md:px-8 py-24 lg:py-32 flex flex-col justify-center flex-1">
            <div className="max-w-2xl">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight mb-6 drop-shadow-lg" style={{ textShadow: '0 4px 12px rgba(0,0,0,0.6)' }}>
                Smart Complaint Management for a Better Campus
              </h1>
              <div className="flex flex-col sm:flex-row gap-4 mt-10">
                <Link to="/login" className="bg-white hover:bg-gray-100 text-gray-900 text-center font-semibold px-8 py-4 rounded-xl shadow-lg transition-all text-lg">
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">How SRMAP CMS Works</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">A streamlined workflow designed to resolve campus issues efficiently through smart routing and dedicated personnel.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-12">
              <div className="bg-gray-50 rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-14 h-14 bg-gray-200 text-gray-800 rounded-xl flex items-center justify-center mb-6">
                  <ShieldAlert size={28} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">1. Report an Issue</h3>
                <p className="text-gray-600 leading-relaxed">Easily submit complaints with detailed locations, categories, and media attachments. Option to submit anonymously for sensitive matters.</p>
              </div>

              <div className="bg-gray-50 rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-14 h-14 bg-gray-200 text-gray-800 rounded-xl flex items-center justify-center mb-6">
                  <Wrench size={28} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">2. Smart Routing</h3>
                <p className="text-gray-600 leading-relaxed">Our system automatically routes your complaint to the correct department (IKTM, CSO, DSA) and assigns the right technician.</p>
              </div>

              <div className="bg-gray-50 rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-14 h-14 bg-gray-200 text-gray-800 rounded-xl flex items-center justify-center mb-6">
                  <CheckCircle size={28} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">3. Track & Resolve</h3>
                <p className="text-gray-600 leading-relaxed">Monitor the status of your complaint in real-time. See technician details and provide feedback once the issue is resolved.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src={LOGO_IMAGE_URL} alt="SRMAP Logo" className="h-8 object-contain bg-white p-1 rounded" />
              <span className="font-bold text-lg text-white tracking-tight">SRMAP CMS</span>
            </div>
            <p className="text-sm">SRM University-AP, Andhra Pradesh.<br/>Neerukonda, Mangalagiri Mandal,<br/>Guntur District, AP - 522240</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/login" className="hover:text-white transition-colors">Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Contact Support</h4>
            <ul className="space-y-2 text-sm">
              <li>Email: support@srmap.edu.in</li>
              <li>Phone: +91-866-2429299</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-gray-800 text-sm text-center">
          &copy; {new Date().getFullYear()} SRMAP College Complaint Management System. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
