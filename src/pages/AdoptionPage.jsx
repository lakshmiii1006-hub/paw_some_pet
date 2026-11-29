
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

  const submitRequest = async (event) => {
    event.preventDefault();

    if (!token) {
      setRequestError('Please log in as an adopter before submitting a request.');
      return;
    }

    if (!isAdopter) {
      setRequestError('Please use an adopter account to submit a request.');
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
        body: JSON.stringify({ message }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to submit adoption request.');
      }

      setRequestSuccess(
        data.message || 'Your adoption request was submitted successfully.'
      );
      setMessage('');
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
      className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[28px] bg-[#FFF8EA] shadow-2xl animate-modal"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close pet details"
        className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-[#082F40] text-2xl text-white transition hover:bg-[#F39200]"
      >
        ×
      </button>

      <div className="grid md:grid-cols-2">
        <div className="min-h-[300px] bg-[#F8E6C8] md:min-h-[650px]">
          {pet.image && !imageError ? (
            <img
              src={pet.image}
              alt={pet.name || 'Pet looking for a home'}
              onError={() => setImageError(true)}
              className="h-full min-h-[300px] w-full object-cover md:min-h-[650px]"
            />
          ) : (
            <div className="flex min-h-[300px] items-center justify-center text-sm text-[#52636A]">
              Image unavailable
            </div>
          )}
        </div>

        <div className="p-6 sm:p-9">
          <div className="flex flex-wrap gap-2 pr-10">
            <span className="rounded-full bg-[#F39200]/15 px-4 py-2 text-xs font-bold text-[#A85B00]">
              {pet.listingType || 'Adoption'}
            </span>

            <span className="rounded-full bg-[#E6EEE9] px-4 py-2 text-xs font-semibold text-[#244A46]">
              {pet.status || 'Available'}
            </span>
          </div>

          <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-[#D47700]">
            A new friendship awaits
          </p>

          <h2
            id="pet-detail-title"
            className="mt-2 text-4xl font-black text-[#082F40]"
          >
            {pet.name || 'Unnamed Pet'}
          </h2>

          <p className="mt-2 text-sm text-[#718084]">
            {pet.breed || pet.type || 'Looking for a loving home'}
          </p>

          <div className="my-6 h-px bg-[#E8DDCC]" />

          <h3 className="text-lg font-extrabold text-[#082F40]">
            My little story
          </h3>

          <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#5D6C70]">
            {pet.description || 'No additional description has been provided.'}
          </p>

          <div className="my-6 h-px bg-[#E8DDCC]" />

          <h3 className="text-xs font-bold uppercase tracking-widest text-[#082F40]">
            About me
          </h3>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {details.map((item) => (
              <div key={item.label} className="rounded-2xl bg-white p-4">
                <p className="text-xs text-[#899595]">{item.label}</p>
                <p className="mt-1 text-sm font-bold capitalize text-[#082F40]">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {isAvailable && (
            <div className="mt-7 border-t border-[#E8DDCC] pt-6">
              <h3 className="text-xl font-black text-[#082F40]">
                Could you be my forever home?
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#718084]">
                Send a message to take the first step towards adoption.
              </p>

              {!token ? (
                <p className="mt-4 rounded-2xl bg-white p-4 text-sm text-[#52636A]">
                  Please log in with your adopter account to submit an adoption request.
                </p>
              ) : !isAdopter ? (
                <p className="mt-4 rounded-2xl bg-white p-4 text-sm text-[#52636A]">
                  Adoption requests can only be submitted using an adopter account.
                </p>
              ) : requestSuccess ? (
                <div className="mt-4 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-800">
                  {requestSuccess}
                </div>
              ) : (
                <form onSubmit={submitRequest} className="mt-4">
                  <label
                    htmlFor="adoption-message"
                    className="mb-2 block text-sm font-semibold text-[#082F40]"
                  >
                    Introduce yourself (optional)
                  </label>

                  <textarea
                    id="adoption-message"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    maxLength={1000}
                    rows={3}
                    placeholder="Tell the pet owner why you would like to adopt..."
                    className="w-full resize-none rounded-2xl border border-[#E4D8C5] bg-white p-4 text-sm outline-none focus:border-[#F39200] focus:ring-2 focus:ring-[#F39200]/15"
                  />

                  {requestError && (
                    <p role="alert" className="mt-2 text-sm text-red-600">
                      {requestError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-4 w-full rounded-full bg-[#F39200] px-5 py-3.5 text-sm font-bold text-[#082F40] transition hover:bg-[#FFAD28] disabled:opacity-60"
                  >
                    {submitting ? 'Submitting...' : 'Send Adoption Request'}
                  </button>
                </form>
              )}
            </div>
          )}

          {!isAvailable && (
            <p className="mt-6 rounded-2xl bg-white p-4 text-sm text-[#52636A]">
              This pet is no longer available for adoption.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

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
      if (event.key === 'Escape') setSelectedPet(null);
    };

    window.addEventListener('keydown', handleEscape);

    return () => window.removeEventListener('keydown', handleEscape);
  }, [selectedPet]);

  return (
    <div className="min-h-screen overflow-hidden bg-[#FFF8EA] text-[#082F40]">

      {/* ANIMATIONS */}
      <style>{`
        @keyframes riseIn {
          from {
            opacity: 0;
            transform: translateY(28px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes modalReveal {
          from {
            opacity: 0;
            transform: translateY(20px) scale(.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .animate-rise {
          animation: riseIn .75s ease-out both;
        }

        .animate-modal {
          animation: modalReveal .25s ease-out both;
        }

        .pet-card {
          animation: riseIn .6s ease-out both;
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

      {/* PET LISTINGS */}
      <section
        id="pet-gallery"
        className="bg-[#082F40] px-5 pb-20 pt-24 text-white sm:px-8 lg:px-14 lg:pb-28"
      >
        <div className="mx-auto max-w-[1450px]">

          <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="animate-rise">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F8B84B]">
                Adopt · Rehome · Love
              </p>

              <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
                Find your forever friend.
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-[#B9CDD1]">
                These little ones are waiting for someone to call their own.
                Browse their stories and find the one that feels like family.
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/5 px-6 py-4">
              <p className="text-3xl font-black text-[#F8B84B]">
                {pets.length}
              </p>

              <p className="mt-1 text-xs text-[#B9CDD1]">
                Pet listings
              </p>
            </div>
          </div>

          {/* SEARCH AND FILTERS */}
          <div className="mb-10 flex flex-col gap-4 rounded-3xl bg-[#FFF8EA] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, breed or type..."
              aria-label="Search pets"
              className="w-full rounded-full border border-[#E5D9C6] bg-white px-5 py-3.5 text-sm text-[#082F40] outline-none transition focus:border-[#F39200] focus:ring-2 focus:ring-[#F39200]/15 lg:max-w-md"
            />

            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setActiveFilter(filter.value)}
                  className={`rounded-full px-5 py-3 text-sm font-bold transition ${
                    activeFilter === filter.value
                      ? 'bg-[#F39200] text-[#082F40]'
                      : 'bg-[#F0EBDD] text-[#53676A] hover:bg-[#F8D99F]'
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
                <div key={item} className="overflow-hidden rounded-3xl bg-white">
                  <div className="h-72 animate-pulse bg-[#DCE3DC]" />

                  <div className="space-y-3 p-5">
                    <div className="h-5 w-2/3 animate-pulse rounded bg-[#E7ECE6]" />
                    <div className="h-4 w-1/2 animate-pulse rounded bg-[#E7ECE6]" />
                    <div className="h-4 w-full animate-pulse rounded bg-[#E7ECE6]" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="rounded-3xl bg-[#FFF8EA] p-10 text-center">
              <h2 className="text-2xl font-black text-[#082F40]">
                We couldn't load the pet listings.
              </h2>

              <p className="mt-3 text-sm text-[#687779]">{error}</p>

              <button
                type="button"
                onClick={fetchPets}
                className="mt-6 rounded-full bg-[#F39200] px-7 py-3 text-sm font-bold text-[#082F40] transition hover:bg-[#FFAD28]"
              >
                Try again
              </button>
            </div>
          )}

          {/* PET CARDS */}
          {!loading && !error && (
            <>
              {filteredPets.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-white/25 bg-white/5 px-6 py-20 text-center">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#F8B84B]">
                    Keep exploring
                  </p>

                  <h2 className="mt-3 text-3xl font-black text-white">
                    {pets.length === 0
                      ? 'No pet listings yet'
                      : 'No matching pets found'}
                  </h2>

                  <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#B9CDD1]">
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
                      className="mt-6 rounded-full bg-[#F39200] px-6 py-3 text-sm font-bold text-[#082F40] transition hover:bg-[#FFAD28]"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <p className="mb-6 text-sm text-[#B9CDD1]">
                    Showing{' '}
                    <strong className="text-[#F8B84B]">
                      {filteredPets.length}
                    </strong>{' '}
                    {filteredPets.length === 1 ? 'friend' : 'friends'}
                  </p>

                  <div className="grid gap-7 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                    {filteredPets.map((pet, index) => (
                      <article
                        key={pet._id}
                        className="pet-card group overflow-hidden rounded-[26px] bg-[#FFF8EA] text-[#082F40] shadow-xl shadow-black/10 transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
                        style={{
                          animationDelay: `${Math.min(index, 8) * 90}ms`,
                        }}
                      >
                        <div className="relative h-[280px] overflow-hidden bg-[#F4E4C9]">
                          {pet.image ? (
                            <img
                              src={pet.image}
                              alt={pet.name || 'Pet looking for a home'}
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-sm text-[#53676A]">
                              Image unavailable
                            </div>
                          )}

                          <span className="absolute left-4 top-4 rounded-full bg-[#FFF8EA] px-4 py-2 text-xs font-extrabold text-[#082F40] shadow-sm">
                            {pet.listingType || 'Adoption'}
                          </span>

                          <span className="absolute bottom-4 right-4 rounded-full bg-[#082F40]/90 px-4 py-2 text-xs font-bold text-white">
                            {pet.status || 'Available'}
                          </span>
                        </div>

                        <div className="p-5">
                          <h3 className="text-2xl font-black">
                            {pet.name || 'Unnamed Pet'}
                          </h3>

                          <p className="mt-1 text-sm text-[#718084]">
                            {pet.breed || pet.type || 'Pet'}
                          </p>

                          <div className="mt-4 flex flex-wrap gap-2">
                            {[pet.type, pet.gender, pet.size]
                              .filter(Boolean)
                              .map((detail, detailIndex) => (
                                <span
                                  key={`${detail}-${detailIndex}`}
                                  className="rounded-full bg-[#F0EBDD] px-3 py-1.5 text-xs font-semibold capitalize text-[#53676A]"
                                >
                                  {detail}
                                </span>
                              ))}
                          </div>

                          <p className="mt-4 text-sm text-[#718084]">
                            {pet.age !== undefined && pet.age !== ''
                              ? `${pet.age} years old`
                              : 'Age not specified'}
                          </p>

                          {pet.description && (
                            <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#718084]">
                              {pet.description}
                            </p>
                          )}

                          <button
                            type="button"
                            onClick={() => setSelectedPet(pet)}
                            className="mt-5 flex w-full items-center justify-between rounded-full bg-[#F39200] px-5 py-3.5 text-sm font-extrabold text-[#082F40] transition duration-300 hover:bg-[#FFAD28]"
                          >
                            <span>Meet {pet.name || 'this pet'}</span>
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
      <section className="bg-[#F39200] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-5xl rounded-[32px] bg-[#FFF8EA] px-7 py-12 text-center sm:px-14 sm:py-16">

          <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#B66A00]">
            Be the reason a tail wags
          </p>

          <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-black leading-tight text-[#082F40] sm:text-5xl">
            A home is more than a place. It's a feeling.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#718084] sm:text-base">
            Give a rescued animal a chance to experience love, comfort
            and belonging. Their new beginning could start with you.
          </p>

          <button
            type="button"
            onClick={() =>
              document.getElementById('pet-gallery')?.scrollIntoView({
                behavior: 'smooth',
              })
            }
            className="mt-8 rounded-full bg-[#082F40] px-8 py-4 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-[#124C60]"
          >
            Explore pets →
          </button>
        </div>
      </section>

      {/* PET DETAILS MODAL */}
      {selectedPet && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#061E2A]/80 p-3 backdrop-blur-md sm:p-6"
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
    </div>
  );
}

export default AdoptionPage;
