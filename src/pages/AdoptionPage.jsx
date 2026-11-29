
import React, { useEffect, useMemo, useState } from 'react';

const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://paw-some-pet.onrender.com'
).replace(/\/+$/, '');

const PETS_API_URL = `${API_BASE}/api/pets`;
const ADOPTIONS_API_URL = `${API_BASE}/api/adoptions`;

const filters = [
  { label: 'All Pets', value: 'All' },
  { label: 'For Adoption', value: 'Adoption' },
  { label: 'For Rehoming', value: 'Rehoming' },
];

function getAuthUser() {
  try {
    return JSON.parse(sessionStorage.getItem('authUser') || 'null');
  } catch {
    return null;
  }
}

// PET DETAILS MODAL
function PetDetails({ pet, onClose, token, user }) {
  const [message, setMessage] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState('');
  const [requestError, setRequestError] = useState('');
  const [imageError, setImageError] = useState(false);

  const isAdopter = user?.role === 'adopter';
  const isAvailable = (pet.status || 'Available') === 'Available';

  const details = [
    { label: 'Animal', value: pet.type },
    { label: 'Breed', value: pet.breed },
    {
      label: 'Age',
      value:
        pet.age !== undefined && pet.age !== ''
          ? `${pet.age} years`
          : null,
    },
    { label: 'Gender', value: pet.gender },
    { label: 'Size', value: pet.size },
    { label: 'Status', value: pet.status || 'Available' },
  ].filter((item) => item.value);

  // SUBMIT ADOPTION REQUEST
  const submitRequest = async (event) => {
    event.preventDefault();

    if (!token) {
      setRequestError(
        'Please log in as an adopter before submitting a request.'
      );
      return;
    }

    if (!isAdopter) {
      setRequestError(
        'Please use an adopter account to submit a request.'
      );
      return;
    }

    const cleanedPhone = phoneNumber.replace(/\D/g, '');

    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setRequestError(
        'Please enter a valid 10-digit Indian mobile number.'
      );
      return;
    }

    try {
      setSubmitting(true);
      setRequestError('');
      setRequestSuccess('');

      const response = await fetch(`${ADOPTIONS_API_URL}/${pet._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message,
          phoneNumber: cleanedPhone,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to submit adoption request.'
        );
      }

      setRequestSuccess(
        data.message ||
          'Your adoption request was submitted successfully.'
      );

      setMessage('');
      setPhoneNumber('');
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pet-detail-title"
      onClick={(event) => event.stopPropagation()}
      className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl bg-[#F7F5EF] text-[#263B32] shadow-2xl animate-modal"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close pet details"
        className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-[#263B32] text-2xl text-white transition hover:bg-[#B87350]"
      >
        ×
      </button>

      <div className="grid md:grid-cols-2">

        {/* PET IMAGE */}
        <div className="min-h-[300px] bg-[#E8EEE5] md:min-h-[650px]">
          {pet.image && !imageError ? (
            <img
              src={pet.image}
              alt={pet.name || 'Pet looking for a home'}
              onError={() => setImageError(true)}
              className="h-full min-h-[300px] w-full object-cover md:min-h-[650px]"
            />
          ) : (
            <div className="flex min-h-[300px] items-center justify-center text-sm text-[#718076]">
              Image unavailable
            </div>
          )}
        </div>

        {/* PET INFORMATION */}
        <div className="p-6 sm:p-9">
          <div className="flex flex-wrap gap-2 pr-10">
            <span className="rounded-full bg-[#F0E2D8] px-4 py-2 text-xs font-bold text-[#965D43]">
              {pet.listingType || 'Adoption'}
            </span>

            <span className="rounded-full bg-[#E1EAE0] px-4 py-2 text-xs font-semibold text-[#36594A]">
              {pet.status || 'Available'}
            </span>
          </div>

          <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-[#B87350]">
            A new friendship awaits
          </p>

          <h2
            id="pet-detail-title"
            className="mt-2 text-4xl font-semibold tracking-tight text-[#263B32]"
          >
            {pet.name || 'Unnamed Pet'}
          </h2>

          <p className="mt-2 text-sm text-[#788278]">
            {pet.breed || pet.type || 'Looking for a loving home'}
          </p>

          <div className="my-6 h-px bg-[#DCE1D8]" />

          <h3 className="text-lg font-semibold text-[#36594A]">
            My little story
          </h3>

          <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#68766B]">
            {pet.description ||
              'No additional description has been provided.'}
          </p>

          <div className="my-6 h-px bg-[#DCE1D8]" />

          <h3 className="text-xs font-bold uppercase tracking-widest text-[#36594A]">
            About me
          </h3>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {details.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#E0E5DC] bg-white p-4"
              >
                <p className="text-xs text-[#89958A]">
                  {item.label}
                </p>

                <p className="mt-1 text-sm font-semibold capitalize text-[#263B32]">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {/* ADOPTION REQUEST */}
          {isAvailable && (
            <div className="mt-7 border-t border-[#DCE1D8] pt-6">
              <h3 className="text-xl font-semibold text-[#263B32]">
                Could you be my forever home?
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#788278]">
                Send your contact details and a message to take the first
                step towards adoption.
              </p>

              {!token ? (
                <p className="mt-4 rounded-xl bg-[#E8EEE5] p-4 text-sm text-[#526B58]">
                  Please log in with your adopter account to submit an
                  adoption request.
                </p>
              ) : !isAdopter ? (
                <p className="mt-4 rounded-xl bg-[#E8EEE5] p-4 text-sm text-[#526B58]">
                  Adoption requests can only be submitted using an
                  adopter account.
                </p>
              ) : requestSuccess ? (
                <div
                  role="status"
                  className="mt-4 rounded-xl border border-[#B7D1B5] bg-[#E8F1E5] p-4 text-sm font-semibold text-[#36594A]"
                >
                  {requestSuccess}
                </div>
              ) : (
                <form onSubmit={submitRequest} className="mt-4">

                  {/* PHONE NUMBER */}
                  <label
                    htmlFor="adoption-phone"
                    className="mb-2 block text-sm font-semibold text-[#36594A]"
                  >
                    Mobile number <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="adoption-phone"
                    name="phoneNumber"
                    type="tel"
                    value={phoneNumber}
                    onChange={(event) =>
                      setPhoneNumber(
                        event.target.value.replace(/\D/g, '').slice(0, 10)
                      )
                    }
                    placeholder="Enter your 10-digit mobile number"
                    required
                    maxLength={10}
                    inputMode="numeric"
                    autoComplete="tel-national"
                    className="w-full rounded-xl border border-[#DCE1D8] bg-white p-4 text-sm text-[#263B32] outline-none transition focus:border-[#36594A] focus:ring-2 focus:ring-[#36594A]/15"
                  />

                  <p className="mt-2 text-xs text-[#89958A]">
                    The pet owner will use this number to contact you
                    about your adoption request.
                  </p>

                  {/* INTRODUCTION MESSAGE */}
                  <label
                    htmlFor="adoption-message"
                    className="mb-2 mt-5 block text-sm font-semibold text-[#36594A]"
                  >
                    Introduce yourself (optional)
                  </label>

                  <textarea
                    id="adoption-message"
                    name="message"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    maxLength={1000}
                    rows={3}
                    placeholder="Tell the pet owner why you would like to adopt..."
                    className="w-full resize-none rounded-xl border border-[#DCE1D8] bg-white p-4 text-sm text-[#263B32] outline-none transition focus:border-[#36594A] focus:ring-2 focus:ring-[#36594A]/15"
                  />

                  {requestError && (
                    <p role="alert" className="mt-2 text-sm text-red-600">
                      {requestError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-4 w-full rounded-full bg-[#36594A] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#263B32] disabled:opacity-60"
                  >
                    {submitting
                      ? 'Submitting...'
                      : 'Send Adoption Request'}
                  </button>
                </form>
              )}
            </div>
          )}

          {!isAvailable && (
            <p className="mt-6 rounded-xl bg-[#E8EEE5] p-4 text-sm text-[#526B58]">
              This pet is no longer available for adoption.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// MAIN ADOPTION PAGE
function AdoptionPage() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedPet, setSelectedPet] = useState(null);

  const token = sessionStorage.getItem('authToken');
  const user = getAuthUser();

  const fetchPets = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(PETS_API_URL);

      if (!response.ok) {
        throw new Error('Unable to load pet listings.');
      }

      const data = await response.json();

      setPets(
        Array.isArray(data)
          ? data
          : Array.isArray(data.pets)
            ? data.pets
            : []
      );
    } catch (err) {
      console.error('Fetch Pets Error:', err);
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPets();
  }, []);

  const filteredPets = useMemo(() => {
    return pets.filter((pet) => {
      const matchesFilter =
        activeFilter === 'All' ||
        (pet.listingType || 'Adoption').toLowerCase() ===
          activeFilter.toLowerCase();

      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        [pet.name, pet.breed, pet.type, pet.gender, pet.description]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(searchText)
          );

      return matchesFilter && matchesSearch;
    });
  }, [pets, activeFilter, search]);

  useEffect(() => {
    if (!selectedPet) return;

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setSelectedPet(null);
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => window.removeEventListener('keydown', handleEscape);
  }, [selectedPet]);

  return (
    <main className="min-h-screen overflow-hidden bg-[#F7F5EF] text-[#263B32]">

      {/* ANIMATIONS */}
      <style>{`
        @keyframes riseIn {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes modalReveal {
          from {
            opacity: 0;
            transform: translateY(18px) scale(.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .animate-rise {
          animation: riseIn .7s ease-out both;
        }

        .animate-modal {
          animation: modalReveal .25s ease-out both;
        }

        .pet-card {
          animation: riseIn .55s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-rise,
          .animate-modal,
          .pet-card {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* HERO */}
      <section className="px-5 pb-14 pt-16 sm:px-8 lg:px-14 lg:pb-20 lg:pt-24">
        <div className="mx-auto grid max-w-[1450px] items-center gap-12 lg:grid-cols-[1fr_0.9fr]">

          <div className="animate-rise">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E5ECE2] px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-[#B87350]" />
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#36594A]">
                ADOPT · REHOME · LOVE
              </p>
            </div>

            <h1 className="mt-7 max-w-2xl text-5xl font-semibold leading-[1.04] tracking-[-0.05em] text-[#263B32] sm:text-7xl lg:text-[82px]">
              Your next
              <br />
              <span className="font-serif font-normal italic text-[#B87350]">
                best friend
              </span>
              <br />
              is waiting.
            </h1>

            <p className="mt-7 max-w-lg text-sm leading-8 text-[#70796F] sm:text-base">
              Every animal has a story. Find a companion who is ready
              to make yours a little more beautiful. Explore pets
              looking for a safe and loving home.
            </p>

            <button
              type="button"
              onClick={() =>
                document.getElementById('pet-gallery')?.scrollIntoView({
                  behavior: 'smooth',
                })
              }
              className="mt-8 inline-flex items-center gap-5 bg-[#36594A] px-7 py-4 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#263B32]"
            >
              Explore available pets
              <span className="text-lg">→</span>
            </button>

            <div className="mt-12 grid max-w-md grid-cols-2 border-t border-[#D8DDD5] pt-6">
              <div>
                <p className="text-3xl font-semibold text-[#36594A]">
                  {pets.length}
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-[#858C80]">
                  Pet listings
                </p>
              </div>

              <div>
                <p className="text-3xl font-semibold text-[#B87350]">
                  Every
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-[#858C80]">
                  Life matters
                </p>
              </div>
            </div>
          </div>

          {/* HERO IMAGE */}
          <div className="relative">
            <div className="relative h-[380px] overflow-hidden bg-[#E5ECE2] sm:h-[520px] lg:h-[590px]">
              <img
                src="https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=1400&q=90"
                alt="Happy dog waiting for a loving home"
                className="h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#263B32]/55 via-transparent to-transparent" />

              <div className="absolute bottom-8 left-8 text-white sm:bottom-10 sm:left-10">
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em]">
                  A PLACE TO BELONG
                </p>

                <h2 className="mt-2 font-serif text-3xl italic sm:text-4xl">
                  Love finds a way.
                </h2>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-3 hidden rounded-sm bg-[#E5ECE2] px-6 py-5 shadow-lg sm:block lg:-left-7">
              <p className="font-serif text-2xl italic text-[#36594A]">
                A new beginning.
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-widest text-[#788278]">
                Starts with you
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PET LISTINGS */}
      <section
        id="pet-gallery"
        className="bg-[#263B32] px-5 pb-20 pt-20 text-[#F7F5EF] sm:px-8 lg:px-14 lg:pb-28"
      >
        <div className="mx-auto max-w-[1450px]">

          <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#D9A184]">
                MEET YOUR NEW COMPANION
              </p>

              <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
                Find your forever friend.
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-[#C4CEC2]">
                These little ones are waiting for someone to call
                their own. Browse their stories and find the one
                that feels like family.
              </p>
            </div>

            <div className="border border-white/20 bg-white/5 px-6 py-4">
              <p className="text-3xl font-semibold text-[#D9A184]">
                {pets.length}
              </p>

              <p className="mt-1 text-xs text-[#C4CEC2]">
                Pet listings
              </p>
            </div>
          </div>

          {/* SEARCH AND FILTERS */}
          <div className="mb-10 flex flex-col gap-4 rounded-2xl bg-[#F7F5EF] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, breed or type..."
              aria-label="Search pets"
              className="w-full rounded-sm border border-[#D8DDD5] bg-white px-5 py-4 text-sm text-[#263B32] outline-none transition placeholder:text-[#A1A79F] focus:border-[#36594A] focus:ring-2 focus:ring-[#36594A]/10 lg:max-w-md"
            />

            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setActiveFilter(filter.value)}
                  className={`px-5 py-3 text-xs font-semibold transition ${
                    activeFilter === filter.value
                      ? 'bg-[#36594A] text-white'
                      : 'bg-[#E8EEE5] text-[#526B58] hover:bg-[#DCE6D9]'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="grid gap-7 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="overflow-hidden bg-[#F7F5EF]"
                >
                  <div className="h-72 animate-pulse bg-[#DCE5D9]" />

                  <div className="space-y-3 p-5">
                    <div className="h-5 w-2/3 animate-pulse bg-[#E2E8DE]" />
                    <div className="h-4 w-1/2 animate-pulse bg-[#E2E8DE]" />
                    <div className="h-4 w-full animate-pulse bg-[#E2E8DE]" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="bg-[#F7F5EF] p-10 text-center">
              <h2 className="text-2xl font-semibold text-[#263B32]">
                We couldn't load the pet listings.
              </h2>

              <p className="mt-3 text-sm text-[#788278]">
                {error}
              </p>

              <button
                type="button"
                onClick={fetchPets}
                className="mt-6 bg-[#36594A] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#263B32]"
              >
                Try again
              </button>
            </div>
          )}

          {/* PET CARDS */}
          {!loading && !error && (
            <>
              {filteredPets.length === 0 ? (
                <div className="border border-dashed border-white/25 bg-white/5 px-6 py-20 text-center">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#D9A184]">
                    KEEP EXPLORING
                  </p>

                  <h2 className="mt-4 text-3xl font-semibold text-white">
                    {pets.length === 0
                      ? 'No pet listings yet'
                      : 'No matching pets found'}
                  </h2>

                  <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#C4CEC2]">
                    {pets.length === 0
                      ? 'New pets will appear here once their listings are approved.'
                      : 'Try another search or select a different category.'}
                  </p>

                  {(search || activeFilter !== 'All') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        setActiveFilter('All');
                      }}
                      className="mt-6 bg-[#D9A184] px-6 py-3 text-sm font-semibold text-[#263B32] transition hover:bg-[#E6B49A]"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <p className="mb-6 text-sm text-[#C4CEC2]">
                    Showing{' '}
                    <strong className="text-[#D9A184]">
                      {filteredPets.length}
                    </strong>{' '}
                    {filteredPets.length === 1 ? 'friend' : 'friends'}
                  </p>

                  <div className="grid gap-7 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                    {filteredPets.map((pet, index) => (
                      <article
                        key={pet._id}
                        className="pet-card group overflow-hidden bg-[#F7F5EF] text-[#263B32] shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
                        style={{
                          animationDelay: `${Math.min(index, 8) * 80}ms`,
                        }}
                      >
                        {/* IMAGE */}
                        <div className="relative h-[280px] overflow-hidden bg-[#E5ECE2]">
                          {pet.image ? (
                            <img
                              src={pet.image}
                              alt={pet.name || 'Pet looking for a home'}
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-sm text-[#788278]">
                              Image unavailable
                            </div>
                          )}

                          <span className="absolute left-4 top-4 bg-[#F7F5EF] px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-[#36594A]">
                            {pet.listingType || 'Adoption'}
                          </span>

                          <span className="absolute bottom-4 right-4 bg-[#263B32]/90 px-4 py-2 text-xs font-semibold text-white">
                            {pet.status || 'Available'}
                          </span>
                        </div>

                        {/* CARD CONTENT */}
                        <div className="p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="text-2xl font-semibold tracking-tight">
                                {pet.name || 'Unnamed Pet'}
                              </h3>

                              <p className="mt-1 text-sm text-[#788278]">
                                {pet.breed || pet.type || 'Pet'}
                              </p>
                            </div>

                            <span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-[#B87350]" />
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            {[pet.type, pet.gender, pet.size]
                              .filter(Boolean)
                              .map((detail, detailIndex) => (
                                <span
                                  key={`${detail}-${detailIndex}`}
                                  className="bg-[#E8EEE5] px-3 py-1.5 text-[10px] font-semibold capitalize text-[#526B58]"
                                >
                                  {detail}
                                </span>
                              ))}
                          </div>

                          <p className="mt-4 text-xs text-[#788278]">
                            {pet.age !== undefined && pet.age !== ''
                              ? `${pet.age} years old`
                              : 'Age not specified'}
                          </p>

                          {pet.description && (
                            <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#788278]">
                              {pet.description}
                            </p>
                          )}

                          <button
                            type="button"
                            onClick={() => setSelectedPet(pet)}
                            className="mt-5 flex w-full items-center justify-between bg-[#36594A] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#263B32]"
                          >
                            <span>
                              Meet {pet.name || 'this pet'}
                            </span>

                            <span className="text-lg transition group-hover:translate-x-1">
                              →
                            </span>
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="bg-[#F0E2D8] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-5xl bg-[#F7F5EF] px-7 py-12 text-center sm:px-14 sm:py-16">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#B87350]">
            BE THE REASON A TAIL WAGS
          </p>

          <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-[#263B32] sm:text-5xl">
            A home is more than a place.
            <span className="font-serif font-normal italic text-[#B87350]">
              {' '}It's a feeling.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#788278] sm:text-base">
            Give a rescued animal a chance to experience love,
            comfort and belonging. Their new beginning could
            start with you.
          </p>

          <button
            type="button"
            onClick={() =>
              document.getElementById('pet-gallery')?.scrollIntoView({
                behavior: 'smooth',
              })
            }
            className="mt-8 bg-[#36594A] px-8 py-4 text-sm font-semibold text-white transition hover:bg-[#263B32]"
          >
            Explore pets →
          </button>
        </div>
      </section>

      {/* PET DETAILS MODAL */}
      {selectedPet && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#172B23]/75 p-3 backdrop-blur-md sm:p-6"
          onClick={() => setSelectedPet(null)}
        >
          <PetDetails
            pet={selectedPet}
            token={token}
            user={user}
            onClose={() => setSelectedPet(null)}
          />
        </div>
      )}
    </main>
  );
}

export default AdoptionPage;
