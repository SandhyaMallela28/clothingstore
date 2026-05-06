import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerThunk } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';

const schema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^\+?[1-9]\d{9,14}$/, 'Invalid phone number').optional().or(z.literal('')),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/, 'Password must contain uppercase, lowercase, number and special character'),
  confirmPassword: z.string(),
  role: z.enum(['customer', 'vendor']),
}).refine((d) => d.password === d.confirmPassword, { message: "Passwords don't match", path: ['confirmPassword'] });

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loading } = useSelector((s) => s.auth);
  const [showPass, setShowPass] = useState(false);
  const defaultRole = searchParams.get('role') === 'vendor' ? 'vendor' : 'customer';

  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: defaultRole },
  });

  const role = watch('role');

  async function onSubmit(data) {
    const { confirmPassword, ...payload } = data;
    const result = await dispatch(registerThunk(payload));
    if (registerThunk.fulfilled.match(result)) {
      toast.success('Account created! Please verify your email.');
      navigate(`/verify-email?email=${encodeURIComponent(data.email)}`);
    } else {
      toast.error(result.payload || 'Registration failed');
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">Create account</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Join ClothingStore today</p>

      {/* Role selector */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {[['customer', '🛍️ Shop Products'], ['vendor', '🏪 Sell Products']].map(([val, label]) => (
          <label key={val} className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition-all text-sm font-medium ${role === val ? 'border-brand bg-brand/5 text-brand' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300'}`}>
            <input {...register('role')} type="radio" value={val} className="sr-only" />
            {label}
          </label>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <input {...register('firstName')} placeholder="First name" className="input-field" />
            {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName.message}</p>}
          </div>
          <div>
            <input {...register('lastName')} placeholder="Last name" className="input-field" />
            {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName.message}</p>}
          </div>
        </div>

        <div>
          <input {...register('email')} type="email" placeholder="Email address" className="input-field" />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <input {...register('phone')} type="tel" placeholder="Phone (optional)" className="input-field" />
          {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
        </div>

        <div className="relative">
          <input {...register('password')} type={showPass ? 'text' : 'password'} placeholder="Password" className="input-field pr-10" />
          <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
            {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
          </button>
          {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
        </div>

        <div>
          <input {...register('confirmPassword')} type="password" placeholder="Confirm password" className="input-field" />
          {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>}
        </div>

        <p className="text-xs text-gray-500 dark:text-gray-400">
          By creating an account, you agree to our{' '}
          <Link to="/terms" className="text-brand hover:underline">Terms of Service</Link> and{' '}
          <Link to="/privacy" className="text-brand hover:underline">Privacy Policy</Link>.
        </p>

        <button type="submit" disabled={loading} className="btn-primary w-full py-3 rounded-xl text-base">
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-brand font-medium hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
