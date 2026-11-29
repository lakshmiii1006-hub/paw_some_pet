
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  'https://paw-some-pet.onrender.com'
).replace(/\/+$/, '');

const API_URL = `${API_BASE}/api/auth`;

const inputClass =
  'w-full rounded-xl border border-[#D9E2D8] bg-[#FCFCF9] px-4 py-3.5 text-sm text-[#263B32] outline-none transition duration-200 focus:border-[#36594A] focus:bg-white focus:ring-4 focus:ring-[#36594A]/10 placeholder:text-[#9AA69B]';

const labelClass =
  'mb-2 block text-sm font-semibold text-[#263B32]';

function AuthPage() {
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'adopter'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const switchMode = (loginMode) => {
    setIsLogin(loginMode);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const endpoint = isLogin ? '/login' : '/register';

      const body = isLogin
        ? {
            email: formData.email,
            password: formData.password
          }
        : formData;

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      if (isLogin) {
        sessionStorage.setItem('authToken', data.token);
        sessionStorage.setItem('authUser', JSON.stringify(data.user));

        window.dispatchEvent(new Event('auth-change'));

        if (data.user.role === 'admin') {
          sessionStorage.setItem('adminToken', data.token);
          navigate('/admin');
        } else {
          navigate('/');
        }
      } else {
        setSuccess('Registration successful! Please log in.');
        setIsLogin(true);

        setFormData((previous) => ({
          ...previous,
          name: '',
          password: ''
        }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7F5EF] px-4 py-10 sm:px-6">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#DCE6DC]/70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-36 -right-24 h-96 w-96 rounded-full bg-[#F0E2D8]/70 blur-3xl" />

      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-[#E3E6DD] bg-white shadow-[0_25px_80px_rgba(38,59,50,0.10)] lg:grid-cols-[1.1fr_0.9fr]">

        {/* LEFT BRAND PANEL */}
        <div className="relative hidden min-h-[700px] flex-col justify-between overflow-hidden bg-[#263B32] p-10 text-white lg:flex xl:p-12">

          <div className="absolute -right-28 top-24 h-80 w-80 rounded-full border border-white/10" />
          <div className="absolute -right-16 top-36 h-56 w-56 rounded-full border border-white/10" />
          <div className="absolute -bottom-28 -left-24 h-80 w-80 rounded-full bg-[#36594A]/60 blur-2xl" />

          <div className="relative z-10">
            <img
              src="https://res.cloudinary.com/dyxijlh28/image/upload/v1795966580/PawsomeAdapt_Pet_Rescue_Logo_2_yj1uoj.png"
              alt="PawsomeAdapt logo"
              className="w-[420px] h-auto max-w-none object-contain object-left"
            />

            <p className="mt-5 text-xs font-bold uppercase tracking-[0.25em] text-[#D5B49A]">
              Care. Rescue. Rehome.
            </p>
          </div>

          <div className="relative z-10 max-w-sm">
            <div className="mb-6 h-1 w-14 rounded-full bg-[#C77D59]" />

            <h1
              className="text-4xl font-semibold leading-[1.2] tracking-tight xl:text-5xl"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              A little love can change a life.
            </h1>

            <p className="mt-6 text-sm leading-7 text-[#D4DED5]">
              Every animal deserves kindness, safety, and a place to call home.
              Be part of a community making that possible.
            </p>

            <div className="mt-10 flex items-center gap-4 border-t border-white/15 pt-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-lg">
                P
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Every paw matters.
                </p>
                <p className="mt-1 text-xs text-[#B9C9BB]">
                  Together, we make a difference.
                </p>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-xs tracking-wide text-[#AEBFB1]">
            PAWSOMEADAPT · A BETTER FUTURE FOR EVERY PAW
          </p>
        </div>

        {/* RIGHT AUTH PANEL */}
        <div className="flex flex-col justify-center px-6 py-9 sm:px-10 lg:px-12 xl:px-16">

          {/* Mobile branding */}
          <div className="mb-7 flex flex-col items-center text-center lg:hidden">
            <img
              src="https://res.cloudinary.com/dyxijlh28/image/upload/v1795949402/PawsomeAdapt_Pet_Rescue_Logo_gm3io5.png"
              alt="PawsomeAdapt logo"
              className="h-20 w-64 object-contain"
            />
            <p className="mt-1 text-sm text-[#718075]">
              Every paw deserves a loving home.
            </p>
          </div>

          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B87350]">
              {isLogin ? 'Welcome back' : 'Become a part of us'}
            </p>

            <h2
              className="mt-3 text-3xl font-semibold tracking-tight text-[#263B32] sm:text-4xl"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {isLogin ? 'Good to see you.' : 'Join our community.'}
            </h2>

            <p className="mt-3 max-w-md text-sm leading-6 text-[#7B887D]">
              {isLogin
                ? 'Sign in to continue your journey of making a difference.'
                : 'Create an account and help animals find the care they deserve.'}
            </p>
          </div>

          {/* LOGIN / REGISTER SWITCH */}
          <div className="mb-7 grid grid-cols-2 gap-1 rounded-xl bg-[#F0F3ED] p-1.5">
            <button
              type="button"
              onClick={() => switchMode(true)}
              className={`rounded-lg py-3 text-sm font-semibold transition-all duration-200 ${
                isLogin
                  ? 'bg-white text-[#36594A] shadow-sm'
                  : 'text-[#839087] hover:text-[#263B32]'
              }`}
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => switchMode(false)}
              className={`rounded-lg py-3 text-sm font-semibold transition-all duration-200 ${
                !isLogin
                  ? 'bg-white text-[#36594A] shadow-sm'
                  : 'text-[#839087] hover:text-[#263B32]'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {!isLogin && (
              <>
                <div>
                  <label className={labelClass}>
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    maxLength={100}
                    autoComplete="name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Register As
                  </label>

                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="adopter">Pet Adopter</option>
                    <option value="owner">Pet Owner</option>
                    <option value="rescuer">Rescuer</option>
                    <option value="shelter">Animal Shelter</option>
                  </select>

                  <p className="mt-2 text-xs leading-5 text-[#89958A]">
                    Choose the role that best describes how you want to
                    participate in PawsomeAdapt.
                  </p>
                </div>
              </>
            )}

            <div>
              <label className={labelClass}>
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email address"
                required
                autoComplete="email"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Password
              </label>

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                minLength={8}
                required
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                className={inputClass}
              />

              {!isLogin && (
                <p className="mt-2 text-xs text-[#89958A]">
                  Password must contain at least 8 characters.
                </p>
              )}
            </div>

            {/* FEEDBACK */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="rounded-xl border border-[#36594A]/20 bg-[#E8EEE5] px-4 py-3 text-sm font-medium text-[#36594A]"
              >
                {success}
              </div>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#36594A] px-5 py-4 text-sm font-bold text-white shadow-[0_8px_20px_rgba(54,89,74,0.18)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#263B32] hover:shadow-[0_12px_25px_rgba(54,89,74,0.23)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading
                ? 'Please wait...'
                : isLogin
                  ? 'Sign In'
                  : 'Create Account'}

              {!loading && (
                <span className="text-lg transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              )}
            </button>
          </form>

          {/* FOOTER */}
          <div className="mt-8 border-t border-[#E9EDE6] pt-6 text-center">
            <p className="text-xs leading-6 text-[#89958A]">
              By continuing, you become part of a community working towards
              safer, happier lives for animals.
            </p>

            <p className="mt-3 text-xs font-semibold tracking-wide text-[#B87350]">
              Care. Rescue. Rehome. Repeat.
            </p>
          </div>

          <p className="mt-7 text-center text-[11px] tracking-wide text-[#A0AAA0]">
            PawsomeAdapt · A better future for every paw.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;
