import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import api from '../lib/api';
import { Loader2, GraduationCap, BookOpen, Briefcase, Wrench } from 'lucide-react';

export default function LoginPage() {
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await api.post('/auth/login', { registrationNumber, password });
      login(response.data.user, response.data.token);
      
      if (response.data.user.isDefaultPassword) {
        navigate('/change-password');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to login. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen flex flex-col bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: 'linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url("https://images.shiksha.com/mediadata/images/1539754369phpsr75fV.jpeg")' }}
    >
      {/* Top Header */}
      <header className="w-full px-6 py-6 sm:px-10 lg:px-12">
        <div className="flex items-center gap-4">
          <Link to="/" className="inline-block">
            <img 
              src="https://upload.wikimedia.org/wikipedia/en/6/6e/SRM_University%2C_Andhra_Pradesh_logo.png" 
              alt="SRMAP Logo" 
              className="h-16 object-contain bg-white p-2 rounded-xl shadow-md border border-gray-100"
            />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">SRM University AP</h1>
            <p className="text-base sm:text-lg text-gray-200 mt-1">Complaint Management System</p>
          </div>
        </div>
      </header>

      {/* Main Content Split */}
      <div className="flex-1 flex flex-col lg:flex-row items-center justify-center px-4 sm:px-6 lg:px-12 max-w-[1400px] mx-auto w-full gap-8 lg:gap-16 py-8">
        
        {/* Left Side: Information Panel (60%) */}
        <div className="w-full lg:w-3/5 bg-white/10 backdrop-blur-md rounded-2xl p-8 sm:p-10 border border-white/20 shadow-2xl text-white">
          <h2 className="text-3xl font-bold mb-8 border-b border-white/20 pb-4">
            Welcome to Complaint Management System
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
            <div>
              <h3 className="text-xl font-semibold mb-3 text-indigo-200 flex items-center gap-3">
                <div className="bg-indigo-500/20 p-2 rounded-lg">
                  <GraduationCap size={24} />
                </div>
                Students
              </h3>
              <ul className="list-disc list-inside space-y-2 text-gray-100 ml-2 text-lg">
                <li>Raise complaints</li>
                <li>Track status</li>
                <li>Provide feedback</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-3 text-indigo-200 flex items-center gap-3">
                <div className="bg-indigo-500/20 p-2 rounded-lg">
                  <BookOpen size={24} />
                </div>
                Faculty
              </h3>
              <ul className="list-disc list-inside space-y-2 text-gray-100 ml-2 text-lg">
                <li>Raise infrastructure complaints</li>
                <li>View complaint status</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-3 text-indigo-200 flex items-center gap-3">
                <div className="bg-indigo-500/20 p-2 rounded-lg">
                  <Briefcase size={24} />
                </div>
                HOD
              </h3>
              <ul className="list-disc list-inside space-y-2 text-gray-100 ml-2 text-lg">
                <li>View anonymous feedback</li>
                <li>Monitor complaints</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-3 text-indigo-200 flex items-center gap-3">
                <div className="bg-indigo-500/20 p-2 rounded-lg">
                  <Wrench size={24} />
                </div>
                Technician
              </h3>
              <ul className="list-disc list-inside space-y-2 text-gray-100 ml-2 text-lg">
                <li>View assigned complaints</li>
                <li>Update status</li>
                <li>Mark resolved</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right Side: Login Form (40%) */}
        <div className="w-full lg:w-2/5 max-w-md lg:max-w-none">
          <div className="bg-white/95 backdrop-blur-sm py-10 px-8 shadow-2xl rounded-2xl border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
              Sign in to your account
            </h2>
            
            <form className="space-y-6" onSubmit={handleSubmit}>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Registration Number</label>
                <div className="mt-1">
                  <input
                    type="text"
                    required
                    value={registrationNumber}
                    onChange={(e) => setRegistrationNumber(e.target.value)}
                    className="appearance-none block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all"
                    placeholder="AP24110011999"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <div className="mt-1">
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="appearance-none block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                >
                  {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Sign in'}
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
