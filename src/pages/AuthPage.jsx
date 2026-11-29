
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  'https://paw-some-pet.onrender.com'
).replace(/\/+$/, '');

const API_URL = `${API_BASE}/api/auth`;

const inputClass =
  'w-full rounded-xl border border-[#DCE5E3] bg-white px-4 py-3 text-sm text-[#082F40] outline-none transition focus:border-[#0C514E] focus:ring-2 focus:ring-[#0C514E]/10 placeholder:text-slate-400';

const labelClass =
  'mb-2 block text-sm font-semibold text-[#082F40]';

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
    <div className="flex min-h-screen items-center justify-center bg-[#FFF8EA] px-4 py-10">

      <div className="w-full max-w-md">

       
{/* BRAND */}


{/* BRAND */}

<div className="mb-5 flex flex-col items-center text-center">

  <img
    src="https://res.cloudinary.com/dyxijlh28/image/upload/v1795949402/PawsomeAdapt_Pet_Rescue_Logo_gm3io5.png"
    alt="PawsomeAdapt Pet Rescue Logo"
    className="h-24 w-72 object-contain"
  />

  <h1
    className="mt-1 text-3xl font-black tracking-tight text-[#082F40]"
    style={{ fontFamily: "'Playfair Display', serif" }}
  >
    PawsomeAdapt
  </h1>

  <p className="mt-1 text-sm text-slate-500">
    Every paw deserves a loving home.
  </p>

</div>



        {/* AUTH CARD */}

        <div className="overflow-hidden rounded-3xl border border-[#E9DFCE] bg-white shadow-[0_18px_60px_rgba(8,47,64,0.09)]">

          {/* CARD HEADER */}

          <div className="bg-[#082F40] px-7 py-7 text-center">

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F39200]">
              Welcome to our community
            </p>

            <h2 className="mt-3 text-2xl font-bold text-white">
              {isLogin ? 'Welcome back.' : 'Join the community.'}
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-300">
              {isLogin
                ? 'Sign in to continue making a difference.'
                : 'Create an account and help animals find the care they deserve.'}
            </p>

          </div>

          <div className="p-6 md:p-8">

            {/* LOGIN / REGISTER SWITCH */}

            <div className="mb-7 grid grid-cols-2 gap-1 rounded-xl bg-[#F3F5F2] p-1">

              <button
                type="button"
                onClick={() => switchMode(true)}
                className={`rounded-lg py-3 text-sm font-bold transition ${
                  isLogin
                    ? 'bg-white text-[#0C514E] shadow-sm'
                    : 'text-slate-500 hover:text-[#082F40]'
                }`}
              >
                Login
              </button>

              <button
                type="button"
                onClick={() => switchMode(false)}
                className={`rounded-lg py-3 text-sm font-bold transition ${
                  !isLogin
                    ? 'bg-white text-[#0C514E] shadow-sm'
                    : 'text-slate-500 hover:text-[#082F40]'
                }`}
              >
                Register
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

                    <p className="mt-2 text-xs leading-5 text-slate-500">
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
                  <p className="mt-2 text-xs text-slate-500">
                    Password must contain at least 8 characters.
                  </p>
                )}
              </div>

              {/* FEEDBACK */}

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                  {error}
                </div>
              )}

              {success && (
                <div className="rounded-xl border border-[#0C514E]/20 bg-[#0C514E]/5 px-4 py-3 text-sm font-medium text-[#0C514E]">
                  {success}
                </div>
              )}

              {/* SUBMIT */}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#F39200] px-5 py-4 text-sm font-black text-[#082F40] shadow-sm transition hover:bg-[#E58400] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? 'Please wait...'
                  : isLogin
                    ? 'Sign In'
                    : 'Create Account'}
              </button>

            </form>

            {/* BOTTOM TEXT */}

            <div className="mt-7 border-t border-[#E9DFCE] pt-5 text-center">

              <p className="text-xs leading-6 text-slate-500">
                By continuing, you become part of a community working
                towards safer, happier lives for animals.
              </p>

              <p className="mt-3 text-xs font-semibold text-[#0C514E]">
                Care. Rescue. Rehome. Repeat.
              </p>

            </div>

          </div>

        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          PawsomeAdapt · A better future for every paw.
        </p>

      </div>

    </div>
  );
}

export default AuthPage;
