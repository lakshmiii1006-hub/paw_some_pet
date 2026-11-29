
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  'https://paw-some-pet.onrender.com'
).replace(/\/+$/, '');

const API_URL = `${API_BASE}/api/pets`;

const INPUT_CLASS =
  'w-full rounded-xl border border-[#DCE4D8] bg-[#FDFCF8] px-4 py-3.5 text-sm text-[#263B32] placeholder:text-[#9AA397] outline-none transition-all focus:border-[#36594A] focus:ring-4 focus:ring-[#36594A]/10';

const LABEL_CLASS =
  'mb-2.5 block text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#526B58]';

function readAuthUser() {
  try {
    return JSON.parse(sessionStorage.getItem('authUser') || 'null');
  } catch {
    return null;
  }
}

function SectionTitle({ number, title, description, accent = 'green' }) {
  const numberStyle =
    accent === 'terracotta'
      ? 'bg-[#F3E5DC] text-[#A9684F]'
      : 'bg-[#E8EEE5] text-[#36594A]';

  return (
    <div className="mb-6 flex items-center gap-4">
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold ${numberStyle}`}
      >
        {number}
      </span>

      <div>
        <h2 className="text-lg font-bold tracking-tight text-[#263B32]">
          {title}
        </h2>
        <p className="mt-1 text-xs leading-5 text-[#899389]">
          {description}
        </p>
      </div>
    </div>
  );
}

function ChoiceButton({ active, children, onClick, accent = 'green' }) {
  const activeStyle =
    accent === 'terracotta'
      ? 'border-[#B87350] bg-[#F3E5DC] text-[#8F563F] shadow-sm'
      : 'border-[#36594A] bg-[#36594A] text-white shadow-md shadow-[#36594A]/10';

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-xl border px-3 py-3.5 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#B87350]/40 ${
        active
          ? activeStyle
          : 'border-[#DCE4D8] bg-white text-[#617065] hover:border-[#8DA28D] hover:bg-[#F4F6F0]'
      }`}
    >
      {children}
    </button>
  );
}

function AddPetListing() {
  const navigate = useNavigate();
  const user = readAuthUser();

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

  if (!hasAccess) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F5EF] px-5 py-16">
        <div className="w-full max-w-md rounded-[28px] border border-[#E5E8DF] bg-white p-8 text-center shadow-[0_15px_45px_rgba(38,59,50,0.07)] sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F3E5DC] text-2xl font-bold text-[#A9684F]">
            !
          </div>

          <p className="mb-2 mt-6 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#B87350]">
            Access restricted
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[#263B32]">
            A space for pet caregivers
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#7B877D]">
            Registered pet owners, rescuers and shelters can
            create pet listings on PawsomeAdapt.
          </p>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-7 w-full rounded-xl bg-[#36594A] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#263B32] focus:outline-none focus:ring-2 focus:ring-[#B87350] focus:ring-offset-2"
          >
            Return Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-4 py-7 text-[#263B32] sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Top navigation */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="group inline-flex items-center gap-2 text-sm font-semibold text-[#718071] transition hover:text-[#36594A]"
          >
            <span className="transition group-hover:-translate-x-1">←</span>
            Back
          </button>

          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[#DCE4D8] bg-white px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#36594A]">
              PawsomeAdapt
            </span>

            <span className="rounded-full bg-[#E8EEE5] px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#526B58]">
              {user.role}
            </span>
          </div>
        </div>

        {/* Hero */}
        <section className="relative mb-8 overflow-hidden rounded-[28px] bg-[#263B32] px-6 py-10 text-white sm:px-10 sm:py-12 lg:px-12">
          <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border-[45px] border-white/[0.035]" />
          <div className="pointer-events-none absolute -bottom-32 right-[20%] h-72 w-72 rounded-full bg-[#36594A]/70 blur-3xl" />
          <div className="pointer-events-none absolute right-12 top-10 hidden h-36 w-36 rounded-full border border-[#D9A17F]/20 lg:block" />

          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D9A17F]" />
              <span className="text-[10px] font-extrabold uppercase tracking-[0.19em] text-[#E6C8B2]">
                Give a life a new beginning
              </span>
            </div>

            <h1 className="mt-6 text-3xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl">
              Every life deserves
              <span className="mt-1 block text-[#D9A17F]">
                a loving home.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-[#D5DED5] sm:text-base">
              Behind every pet is a story waiting for a happy
              ending. Share their story and help them find the
              care, safety and love they deserve.
            </p>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-[#D5DED5]">
              {[
                'Create a profile',
                'Get reviewed',
                'Find a loving home'
              ].map((item) => (
                <span key={item} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D9A17F]" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-[26px] border border-[#E5E8DF] bg-white shadow-[0_10px_35px_rgba(38,59,50,0.045)]"
        >
          <div className="space-y-9 p-5 sm:p-8 lg:p-10">

            {/* Section 01 - Photo */}
            <section>
              <SectionTitle
                number="01"
                title="A face to remember"
                description="Upload a clear photograph of the pet."
              />

              <label className="group relative flex min-h-[240px] cursor-pointer items-center justify-center overflow-hidden rounded-[22px] border-2 border-dashed border-[#C9D5C7] bg-[#F6F8F3] transition duration-300 hover:border-[#78947A] hover:bg-[#F0F4ED]">
                {preview ? (
                  <>
                    <img
                      src={preview}
                      alt="Selected pet preview"
                      className="h-[280px] w-full object-cover"
                    />

                    <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-[#17271F]/75 via-transparent to-transparent p-5 transition sm:opacity-0 sm:group-hover:opacity-100">
                      <span className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#36594A] shadow-lg">
                        Change photograph
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="px-5 py-12 text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8EEE5] text-3xl font-medium text-[#36594A]">
                      +
                    </div>

                    <p className="text-sm font-bold text-[#263B32]">
                      Choose a pet photograph
                    </p>

                    <p className="mt-2 text-xs text-[#899389]">
                      Click here to browse your device
                    </p>

                    <span className="mt-4 inline-block rounded-full border border-[#E1E7DC] bg-white px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider text-[#718071]">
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

            <div className="h-px bg-[#EAEDE7]" />

            {/* Section 02 - Pet details */}
            <section className="space-y-5">
              <SectionTitle
                number="02"
                title="Meet your companion"
                description="Tell us their basic details."
              />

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

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>
                    Species *
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    {['Dog', 'Cat'].map((item) => (
                      <ChoiceButton
                        key={item}
                        active={formData.type === item}
                        onClick={() => selectOption('type', item)}
                      >
                        {item}
                      </ChoiceButton>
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
                      <ChoiceButton
                        key={item}
                        active={formData.gender === item}
                        onClick={() => selectOption('gender', item)}
                      >
                        {item}
                      </ChoiceButton>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>
                  Size *
                </label>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {['Small', 'Medium', 'Large', 'Unknown'].map((item) => (
                    <ChoiceButton
                      key={item}
                      active={formData.size === item}
                      onClick={() => selectOption('size', item)}
                    >
                      {item}
                    </ChoiceButton>
                  ))}
                </div>
              </div>
            </section>

            <div className="h-px bg-[#EAEDE7]" />

            {/* Section 03 - Listing and story */}
            <section className="space-y-5">
              <SectionTitle
                number="03"
                title="Their story matters"
                description="Help people understand their needs and personality."
                accent="terracotta"
              />

              <div>
                <label className={LABEL_CLASS}>
                  Listing type *
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    aria-pressed={formData.listingType === 'Adoption'}
                    onClick={() => selectOption('listingType', 'Adoption')}
                    className={`rounded-2xl border p-5 text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#36594A]/30 ${
                      formData.listingType === 'Adoption'
                        ? 'border-[#36594A] bg-[#EDF3EB] ring-2 ring-[#36594A]/10'
                        : 'border-[#E1E7DC] bg-white hover:border-[#8DA28D]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-base font-bold text-[#263B32]">
                        Adoption
                      </span>

                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border text-xs ${
                          formData.listingType === 'Adoption'
                            ? 'border-[#36594A] bg-[#36594A] text-white'
                            : 'border-[#C9D5C7] text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                    </div>

                    <p className="mt-3 text-xs leading-6 text-[#78847A]">
                      Help a pet find a loving forever home through
                      the adoption process.
                    </p>

                    <span className="mt-4 inline-block rounded-full bg-[#DCE9DA] px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-wider text-[#36594A]">
                      Find a forever home
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={formData.listingType === 'Rehoming'}
                    onClick={() => selectOption('listingType', 'Rehoming')}
                    className={`rounded-2xl border p-5 text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#B87350]/30 ${
                      formData.listingType === 'Rehoming'
                        ? 'border-[#B87350] bg-[#F8EEE8] ring-2 ring-[#B87350]/10'
                        : 'border-[#E1E7DC] bg-white hover:border-[#C49A83]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-base font-bold text-[#263B32]">
                        Rehoming
                      </span>

                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border text-xs ${
                          formData.listingType === 'Rehoming'
                            ? 'border-[#B87350] bg-[#B87350] text-white'
                            : 'border-[#C9D5C7] text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                    </div>

                    <p className="mt-3 text-xs leading-6 text-[#78847A]">
                      Help a pet currently in someone's care transition
                      safely into a suitable new home.
                    </p>

                    <span className="mt-4 inline-block rounded-full bg-[#F0DED3] px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-wider text-[#955D46]">
                      A caring new beginning
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <div className="mb-2.5 flex items-center justify-between gap-3">
                  <label className={`${LABEL_CLASS} mb-0`}>
                    Description and temperament *
                  </label>

                  <span className="text-[11px] tabular-nums text-[#929B8F]">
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
                  className={`${INPUT_CLASS} resize-y leading-7`}
                />

                <p className="mt-2 text-xs leading-5 text-[#929B8F]">
                  Honest details help people understand the pet and
                  make responsible adoption decisions.
                </p>
              </div>
            </section>

            {/* Feedback */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#E9C9BF] bg-[#F8EAE5] px-4 py-3.5 text-sm font-medium leading-6 text-[#A65D4B]"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="rounded-xl border border-[#C8D9C9] bg-[#E9F0E7] px-4 py-3.5 text-sm font-semibold leading-6 text-[#36594A]"
              >
                {success}
              </div>
            )}
          </div>

          {/* Submit footer */}
          <div className="border-t border-[#EAEDE7] bg-[#FBFAF5] px-5 py-6 sm:px-8 lg:px-10">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-sm">
                <p className="text-sm font-bold text-[#263B32]">
                  One profile. A chance at a new life.
                </p>

                <p className="mt-1.5 text-xs leading-5 text-[#899389]">
                  Your listing will be reviewed by our team before
                  becoming publicly visible.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-3 rounded-xl bg-[#36594A] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-[#36594A]/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#263B32] focus:outline-none focus:ring-2 focus:ring-[#B87350] focus:ring-offset-2 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {loading ? 'Submitting listing...' : 'Submit Pet Listing'}

                {!loading && (
                  <span aria-hidden="true">→</span>
                )}
              </button>
            </div>
          </div>
        </form>

        <p className="mt-7 text-center text-xs text-[#929B8F]">
          PawsomeAdapt · Every companion deserves a place to belong.
        </p>
      </div>
    </main>
  );
}

export default AddPetListing;
