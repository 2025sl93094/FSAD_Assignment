import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from 'lucide-react';
import { register as registerApi, getProfile } from '../api/auth';
import { useAuthStore } from '../store/authStore';
import { ROLES } from '../types';
import Spinner from '../components/Spinner';

const schema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  roleId: z.string().min(1, 'Please select a role'),
  superiorEmail: z.string().email('Invalid email'),
});

type FormData = z.infer<typeof schema>;

export default function Register() {
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setApiError('');
    try {
      const { token } = await registerApi({ ...data, roleId: Number(data.roleId) });
      localStorage.setItem('token', token);
      const profile = await getProfile();
      setAuth(token, profile);
      navigate('/');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Registration failed. Please try again.';
      setApiError(msg);
    }
  };

  const field =
    'w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent';

  return (
    <div className="min-h-screen flex">
      {/* Branding panel */}
      <div className="hidden lg:flex lg:w-5/12 bg-slate-900 flex-col justify-center items-center p-12">
        <Box className="text-violet-400 w-14 h-14 mb-5" />
        <h1 className="text-white text-4xl font-bold mb-3">StatioX</h1>
        <p className="text-slate-400 text-center text-lg leading-relaxed max-w-xs">
          Create your account to start submitting stationery requests.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gray-50 overflow-y-auto">
        <div className="w-full max-w-sm py-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
            <div className="lg:hidden flex items-center gap-2 mb-6">
              <Box className="text-violet-600 w-6 h-6" />
              <span className="text-gray-900 font-bold text-xl">StatioX</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Create account</h2>
            <p className="text-gray-500 text-sm mb-7">Fill in your details to get started</p>

            {apiError && (
              <div className="mb-4 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                {apiError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full name</label>
                <input
                  {...register('fullName')}
                  placeholder="Jane Smith"
                  className={field}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-red-500">{errors.fullName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  {...register('email')}
                  type="email"
                  placeholder="you@example.com"
                  className={field}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  {...register('password')}
                  type="password"
                  placeholder="••••••••"
                  className={field}
                />
                {errors.password && (
                  <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select {...register('roleId')} className={field}>
                  <option value="">Select a role…</option>
                  {ROLES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
                {errors.roleId && (
                  <p className="mt-1 text-xs text-red-500">{errors.roleId.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Superior's email
                </label>
                <input
                  {...register('superiorEmail')}
                  type="email"
                  placeholder="manager@example.com"
                  className={field}
                />
                {errors.superiorEmail && (
                  <p className="mt-1 text-xs text-red-500">{errors.superiorEmail.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
              >
                {isSubmitting && <Spinner size="sm" />}
                {isSubmitting ? 'Creating account…' : 'Create account'}
              </button>
            </form>

            <p className="mt-6 text-center text-gray-500 text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-violet-600 font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
