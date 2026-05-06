import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiCheckCircle, FiXCircle, FiMail } from 'react-icons/fi';
import api from '../../services/api';

export default function VerifyEmailPage() {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying');

  useEffect(() => {
    if (!token) { setStatus('error'); return; }
    api.get(`/auth/verify-email/${token}`)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
      <div className="w-full max-w-md text-center space-y-6">
        {status === 'verifying' && (
          <>
            <div className="w-20 h-20 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center mx-auto">
              <FiMail size={36} className="text-primary-600" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Verifying your email...</h1>
              <p className="text-gray-500 mt-2 text-sm">Please wait a moment</p>
            </div>
            <div className="flex justify-center">
              <span className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
            </div>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto">
              <FiCheckCircle size={36} className="text-green-500" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Email Verified!</h1>
              <p className="text-gray-500 mt-2 text-sm">Your email address has been verified successfully. You can now access all features.</p>
            </div>
            <Link to="/" className="inline-block w-full py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors">
              Go to Homepage
            </Link>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="w-20 h-20 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto">
              <FiXCircle size={36} className="text-red-500" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Verification Failed</h1>
              <p className="text-gray-500 mt-2 text-sm">The verification link is invalid or has expired. Request a new verification email from your profile settings.</p>
            </div>
            <div className="flex gap-3">
              <Link to="/login" className="flex-1 py-3 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">Login</Link>
              <Link to="/profile" className="flex-1 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors text-sm">Go to Profile</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
