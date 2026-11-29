
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  'https://paw-some-pet.onrender.com'
).replace(/\/+$/, '');

const API_URL = `${API_BASE}/api/pets`;

const INPUT_CLASS =
  'w-full rounded-xl border border-[#DCE5E3] bg-white px-4 py-3.5 text-sm text-[#082F40] placeholder:text-[#91A2A5] outline-none transition-all focus:border-[#0C514E] focus:ring-4 focus:ring-[#0C514E]/10';

const LABEL_CLASS =
  'mb-2 block text-xs font-bold uppercase tracking-[0.12em] text-[#49616A]';

function AddPetListing() {
  const navigate = useNavigate();

  const user = JSON.parse(
    sessionStorage.getItem('authUser') || 'null'
  );

  const [formData, setFormData] = useState({
    name: '',
    type: 'Dog',
    breed: '',
    age: '',
    gender: 'Unknown',
    size: 'Medium',
    description: '',
    listingType: 'Adoption'
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const allowedRoles = ['owner', 'rescuer', 'shelter'];
  const hasAccess = user && allowedRoles.includes(user.role);

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const selectOption = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5 MB.');
      e.target.value = '';
      return;
    }

    setError('');
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    const token = sessionStorage.getItem('authToken');

    if (!token) {
      navigate('/login');
      return;
    }

    if (!image) {
      setError('Please upload a pet image.');
      return;
    }

    try {
      setLoading(true);

      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      data.append('image', image);

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: data
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Failed to submit listing.'
        );
      }

      setSuccess(
        result.message ||
        'Your pet listing has been submitted successfully.'
      );

      setTimeout(() => {
        navigate('/my-listings');
      }, 1500);
    } catch (err) {
      setError(
        err.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const optionClass = (active) =>
    `rounded-xl border px-3 py-3.5 text-sm font-semibold transition-all duration-200 ${
      active
        ? 'border-[#0C514E] bg-[#0C514E] text-white shadow-md shadow-[#0C514E]/10'
        : 'border-[#DCE5E3] bg-white text-[#49616A] hover:border-[#0C514E] hover:bg-[#F1F7F2]'
    }`;

  if (!hasAccess) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FFF8EA] px-5 py-16">
        <div className="w-full max-w-md rounded-3xl border border-[#E9DFCE] bg-white p-9 text-center shadow-xl shadow-[#082F40]/5">

          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF1DE] text-2xl font-bold text-[#F39200]">
            !
          </div>

          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#F39200]">
            Access restricted
          </p>

          <h1 className="text-2xl font-bold text-[#082F40]">
            A space for pet caregivers
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#718388]">
            Registered pet owners, rescuers and shelters can
            create pet listings on PawsomeAdapt.
          </p>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-7 w-full rounded-xl bg-[#082F40] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#0C514E]"
          >
            Return Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF8EA] px-4 py-8 text-[#082F40] sm:px-6 sm:py-12">

      <div className="mx-auto max-w-5xl">

        {/* TOP NAVIGATION */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#587078] transition hover:text-[#0C514E]"
          >
            <span aria-hidden="true">←</span>
            Back
          </button>

          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[#D9E6DF] bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-[#0C514E]">
              PawsomeAdapt
            </span>

            <span className="rounded-full bg-[#EAF1ED] px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-[#527068]">
              {user.role}
            </span>
          </div>
        </div>

        {/* HERO SECTION */}
        <section className="relative mb-8 overflow-hidden rounded-[28px] bg-[#082F40] px-6 py-10 text-white sm:px-10 sm:py-14">

          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-white/10" />

          <div className="pointer-events-none absolute -right-5 -top-12 h-44 w-44 rounded-full border border-white/10" />

          <div className="pointer-events-none absolute -bottom-24 right-36 h-52 w-52 rounded-full bg-[#0C514E]/40 blur-3xl" />

          <div className="relative z-10 max-w-2xl">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F6B45B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F39200]" />
              Give a life a new beginning
            </div>

            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              Every life deserves
              <span className="block text-[#F6B45B]">
                a loving home.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
              Behind every pet is a story waiting for a happy
              ending. Share their story and help them find the
              care, safety and love they deserve.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-5 text-xs font-medium text-white/65">
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F39200]" />
                Create a profile
              </span>

              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F39200]" />
                Get reviewed
              </span>

              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F39200]" />
                Find a loving home
              </span>
            </div>
          </div>
        </section>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-[26px] border border-[#E9DFCE] bg-white shadow-xl shadow-[#082F40]/5"
        >

          <div className="space-y-9 p-5 sm:p-9">

            {/* SECTION 01 - PHOTO */}
            <section>

              <div className="mb-5 flex items-center gap-3">

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF3EE] text-sm font-bold text-[#0C514E]">
                  01
                </span>

                <div>
                  <h2 className="text-base font-bold text-[#082F40]">
                    A face to remember
                  </h2>

                  <p className="mt-0.5 text-xs text-[#87979A]">
                    Upload a clear photograph of the pet
                  </p>
                </div>
              </div>

              <label className="group relative flex min-h-[230px] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-[#C9D9D2] bg-[#F7FAF7] transition hover:border-[#0C514E] hover:bg-[#F0F7F2]">

                {preview ? (
                  <>
                    <img
                      src={preview}
                      alt="Selected pet preview"
                      className="h-[280px] w-full object-cover"
                    />

                    <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-[#082F40]/70 via-transparent to-transparent p-5 transition sm:opacity-0 sm:group-hover:opacity-100">
                      <span className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#0C514E] shadow-lg">
                        Change photograph
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="px-5 py-12 text-center">

                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F0E9] text-2xl font-semibold text-[#0C514E]">
                      +
                    </div>

                    <p className="text-sm font-bold text-[#082F40]">
                      Choose a pet photograph
                    </p>

                    <p className="mt-2 text-xs text-[#87979A]">
                      Click here to browse your device
                    </p>

                    <span className="mt-4 inline-block rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#718388]">
                      JPG · PNG · WEBP · Max 5 MB
                    </span>
                  </div>
                )}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="sr-only"
                />
              </label>
            </section>

            <div className="border-t border-[#EAEDE7]" />

            {/* SECTION 02 - BASIC DETAILS */}
            <section className="space-y-5">

              <div className="mb-5 flex items-center gap-3">

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF3EE] text-sm font-bold text-[#0C514E]">
                  02
                </span>

                <div>
                  <h2 className="text-base font-bold text-[#082F40]">
                    Meet your companion
                  </h2>

                  <p className="mt-0.5 text-xs text-[#87979A]">
                    Tell us their basic details
                  </p>
                </div>
              </div>

              {/* NAME */}
              <div>
                <label className={LABEL_CLASS}>
                  Pet name *
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Bruno, Simba, Bella"
                  required
                  maxLength={50}
                  className={INPUT_CLASS}
                />
              </div>

              {/* SPECIES AND BREED */}
              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <label className={LABEL_CLASS}>
                    Species *
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    {['Dog', 'Cat'].map((item) => (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={formData.type === item}
                        onClick={() => selectOption('type', item)}
                        className={optionClass(formData.type === item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>
                    Breed *
                  </label>

                  <input
                    type="text"
                    name="breed"
                    value={formData.breed}
                    onChange={handleChange}
                    placeholder="e.g. Indie, Labrador"
                    required
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              {/* AGE AND GENDER */}
              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <label className={LABEL_CLASS}>
                    Age in years *
                  </label>

                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    min="0"
                    step="0.1"
                    placeholder="e.g. 2 or 0.5"
                    required
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>
                    Gender *
                  </label>

                  <div className="grid grid-cols-3 gap-2">
                    {['Male', 'Female', 'Unknown'].map((item) => (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={formData.gender === item}
                        onClick={() => selectOption('gender', item)}
                        className={optionClass(formData.gender === item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* SIZE */}
              <div>
                <label className={LABEL_CLASS}>
                  Size *
                </label>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {['Small', 'Medium', 'Large', 'Unknown'].map((item) => (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={formData.size === item}
                      onClick={() => selectOption('size', item)}
                      className={optionClass(formData.size === item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <div className="border-t border-[#EAEDE7]" />

            {/* SECTION 03 - LISTING TYPE AND STORY */}
            <section className="space-y-5">

              <div className="mb-5 flex items-center gap-3">

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF1DE] text-sm font-bold text-[#C87917]">
                  03
                </span>

                <div>
                  <h2 className="text-base font-bold text-[#082F40]">
                    Their story matters
                  </h2>

                  <p className="mt-0.5 text-xs text-[#87979A]">
                    Help people understand their needs
                  </p>
                </div>
              </div>

              {/* LISTING TYPE */}
              <div>
                <label className={LABEL_CLASS}>
                  Listing type *
                </label>

                <div className="grid gap-3 sm:grid-cols-2">

                  {/* ADOPTION */}
                  <button
                    type="button"
                    aria-pressed={formData.listingType === 'Adoption'}
                    onClick={() => selectOption('listingType', 'Adoption')}
                    className={`rounded-2xl border p-5 text-left transition-all ${
                      formData.listingType === 'Adoption'
                        ? 'border-[#0C514E] bg-[#EFF7F2] ring-2 ring-[#0C514E]/10'
                        : 'border-[#DCE5E3] bg-white hover:border-[#0C514E]'
                    }`}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm font-bold text-[#082F40]">
                        Adoption
                      </span>

                      <span className={`flex h-5 w-5 items-center justify-center rounded-full border text-xs ${
                        formData.listingType === 'Adoption'
                          ? 'border-[#0C514E] bg-[#0C514E] text-white'
                          : 'border-[#C7D5D0] text-transparent'
                      }`}>
                        ✓
                      </span>
                    </div>

                    <p className="text-xs leading-5 text-[#718388]">
                      Help a pet find a loving forever home.
                      Suitable for pets looking for a new family
                      through the adoption process.
                    </p>

                    <span className="mt-4 inline-block rounded-full bg-[#E2F0E8] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0C514E]">
                      Find a forever home
                    </span>
                  </button>

                  {/* REHOMING */}
                  <button
                    type="button"
                    aria-pressed={formData.listingType === 'Rehoming'}
                    onClick={() => selectOption('listingType', 'Rehoming')}
                    className={`rounded-2xl border p-5 text-left transition-all ${
                      formData.listingType === 'Rehoming'
                        ? 'border-[#F39200] bg-[#FFF8EC] ring-2 ring-[#F39200]/10'
                        : 'border-[#DCE5E3] bg-white hover:border-[#F39200]'
                    }`}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm font-bold text-[#082F40]">
                        Rehoming
                      </span>

                      <span className={`flex h-5 w-5 items-center justify-center rounded-full border text-xs ${
                        formData.listingType === 'Rehoming'
                          ? 'border-[#F39200] bg-[#F39200] text-white'
                          : 'border-[#C7D5D0] text-transparent'
                      }`}>
                        ✓
                      </span>
                    </div>

                    <p className="text-xs leading-5 text-[#718388]">
                      Help a pet currently in someone's care
                      transition safely into a suitable new home.
                    </p>

                    <span className="mt-4 inline-block rounded-full bg-[#FFF0D9] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#B76A12]">
                      A caring new beginning
                    </span>
                  </button>

                </div>
              </div>

              {/* DESCRIPTION */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">

                  <label className={LABEL_CLASS}>
                    Description and temperament *
                  </label>

                  <span className="text-[11px] tabular-nums text-[#87979A]">
                    {formData.description.length} characters
                  </span>
                </div>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Tell us about their personality, vaccination status, energy level, habits and the kind of family they would thrive with..."
                  rows={5}
                  required
                  className={`${INPUT_CLASS} resize-y leading-6`}
                />

                <p className="mt-2 text-xs leading-5 text-[#87979A]">
                  Honest details help people understand the pet
                  and make responsible adoption decisions.
                </p>
              </div>
            </section>

            {/* ERROR AND SUCCESS */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="rounded-xl border border-green-200 bg-green-50 px-4 py-3.5 text-sm text-green-800"
              >
                {success}
              </div>
            )}
          </div>

          {/* SUBMISSION FOOTER */}
          <div className="border-t border-[#EAEDE7] bg-[#FFFDF8] px-5 py-6 sm:px-9">

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

              <div className="max-w-sm">
                <p className="text-sm font-bold text-[#082F40]">
                  One profile. A chance at a new life.
                </p>

                <p className="mt-1 text-xs leading-5 text-[#87979A]">
                  Your listing will be reviewed by our team
                  before becoming publicly visible.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-3 rounded-xl bg-[#0C514E] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-[#0C514E]/15 transition-all hover:-translate-y-0.5 hover:bg-[#082F40] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {loading ? 'Submitting listing...' : 'Submit Pet Listing'}

                {!loading && (
                  <span aria-hidden="true">→</span>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* FOOTER */}
        <p className="mt-6 text-center text-xs text-[#91A09B]">
          PawsomeAdapt · Every companion deserves a place to belong.
        </p>

      </div>
    </main>
  );
}

export default AddPetListing;
