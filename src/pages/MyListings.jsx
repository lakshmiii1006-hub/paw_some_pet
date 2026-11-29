
import React, { useCallback, useEffect, useState } from 'react';

const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://paw-some-pet.onrender.com'
).replace(/\/+$/, '');

const PETS_API_URL = `${API_BASE}/api/pets`;
const ADOPTIONS_API_URL = `${API_BASE}/api/adoptions`;

function getAuthUser() {
  try {
    return JSON.parse(sessionStorage.getItem('authUser') || 'null');
  } catch {
    return null;
  }
}

const approvalStyle = {
  Pending: 'bg-[#FFF2D9] text-[#9A5B00] border-[#F3D9A9]',
  Approved: 'bg-[#E2F1EA] text-[#17634D] border-[#C4E2D2]',
  Rejected: 'bg-[#FCE9E6] text-[#A33E35] border-[#F1CCC6]'
};

const requestStyle = {
  Pending: 'bg-[#FFF2D9] text-[#9A5B00] border-[#F3D9A9]',
  Accepted: 'bg-[#E2F1EA] text-[#17634D] border-[#C4E2D2]',
  Rejected: 'bg-[#FCE9E6] text-[#A33E35] border-[#F1CCC6]'
};

function StatusBadge({ status, fallback = 'Pending', styles }) {
  const value = status || fallback;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-bold ${
        styles[value] || 'border-[#DCE5E3] bg-[#F1F5F3] text-[#526B68]'
      }`}
    >
      {value}
    </span>
  );
}

function formatDate(date) {
  if (!date) return 'Date unavailable';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return 'Date unavailable';

  return parsedDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function SectionHeading({ eyebrow, title, description, count }) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        {eyebrow && (
          <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#C17A12]">
            {eyebrow}
          </p>
        )}

        <h2 className="text-xl font-bold tracking-tight text-[#082F40] sm:text-2xl">
          {title}
        </h2>

        {description && (
          <p className="mt-1.5 text-sm leading-6 text-[#687D7B]">
            {description}
          </p>
        )}
      </div>

      <span className="w-fit rounded-full border border-[#DCE5E3] bg-white px-4 py-2 text-xs font-bold text-[#0C514E]">
        {count}
      </span>
    </div>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#C8D8D4] bg-white px-6 py-12 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F0EC]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-6 w-6 text-[#0C514E]"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <path
            d="M12 20s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 10c0 5.65-7 10-7 10Z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <h3 className="mt-4 text-base font-bold text-[#082F40]">{title}</h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#71827F]">
        {description}
      </p>
    </div>
  );
}

function MyListings() {
  const [pets, setPets] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requestError, setRequestError] = useState('');
  const [processingId, setProcessingId] = useState('');

  const [deletePet, setDeletePet] = useState(null);
  const [deletingId, setDeletingId] = useState('');
  const [deleteMessage, setDeleteMessage] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const token = sessionStorage.getItem('authToken');
  const user = getAuthUser();

  const isAdopter = user?.role === 'adopter';
  const canDelete = ['owner', 'rescuer', 'shelter'].includes(user?.role);

  const loadData = useCallback(async () => {
    if (!token) {
      setError('Please log in to view your listings and requests.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      setRequestError('');

      if (isAdopter) {
        const response = await fetch(
          `${ADOPTIONS_API_URL}/my-requests`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch your requests.');
        }

        setRequests(data.requests || []);
        setPets([]);
      } else {
        const [petsResponse, requestsResponse] = await Promise.all([
          fetch(`${PETS_API_URL}/my-listings`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }),
          fetch(`${ADOPTIONS_API_URL}/received`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          })
        ]);

        const petsData = await petsResponse.json();
        const requestsData = await requestsResponse.json();

        if (!petsResponse.ok) {
          throw new Error(
            petsData.message || 'Failed to fetch your listings.'
          );
        }

        setPets(petsData.pets || []);

        if (requestsResponse.ok) {
          setRequests(requestsData.requests || []);
        } else {
          setRequests([]);
          setRequestError(
            requestsData.message || 'Unable to load adoption requests.'
          );
        }
      }
    } catch (err) {
      console.error('My Listings Error:', err);
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }, [token, isAdopter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const respondToRequest = async (requestId, status) => {
    try {
      setProcessingId(requestId);
      setRequestError('');

      const response = await fetch(
        `${ADOPTIONS_API_URL}/${requestId}/respond`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update request.');
      }

      await loadData();
    } catch (err) {
      setRequestError(err.message);
    } finally {
      setProcessingId('');
    }
  };

  const handleDeletePet = async () => {
    if (!deletePet || !canDelete) return;

    try {
      setDeletingId(deletePet._id);
      setDeleteError('');
      setDeleteMessage('');

      const response = await fetch(
        `${PETS_API_URL}/${deletePet._id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete this pet listing.');
      }

      setPets((currentPets) =>
        currentPets.filter((pet) => pet._id !== deletePet._id)
      );

      setDeleteMessage(`${deletePet.name} was deleted successfully.`);
      setDeletePet(null);
    } catch (err) {
      console.error('Delete Pet Error:', err);
      setDeleteError(err.message || 'Failed to delete pet listing.');
    } finally {
      setDeletingId('');
    }
  };

  const pageTitle = isAdopter ? 'My Adoption Requests' : 'My Listings';

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF8EA] px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="animate-pulse">
            <div className="h-3 w-32 rounded bg-[#DCE5E3]" />
            <div className="mt-4 h-9 w-64 rounded-lg bg-[#DCE5E3]" />
            <div className="mt-3 h-4 w-80 max-w-full rounded bg-[#E7EAE2]" />
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="overflow-hidden rounded-2xl border border-[#E4E8DF] bg-white"
                >
                  <div className="h-48 bg-[#E9EDE7]" />
                  <div className="space-y-3 p-5">
                    <div className="h-4 w-2/3 rounded bg-[#E9EDE7]" />
                    <div className="h-3 w-1/2 rounded bg-[#E9EDE7]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#FFF8EA] px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-2xl rounded-2xl border border-[#E9D8D1] bg-white p-7 sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C17A12]">
            Dashboard
          </p>

          <h2 className="mt-3 text-2xl font-bold text-[#082F40]">
            Unable to load your dashboard
          </h2>

          <p className="mt-3 text-sm leading-6 text-[#A34A3F]">{error}</p>

          <button
            type="button"
            onClick={loadData}
            className="mt-6 rounded-xl bg-[#0C514E] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#082F40] focus:outline-none focus:ring-2 focus:ring-[#F39200] focus:ring-offset-2"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF8EA] px-4 py-8 sm:px-7 sm:py-10 lg:px-12">
      <div className="mx-auto max-w-7xl">

        {/* Page introduction */}
        <section className="relative mb-10 overflow-hidden rounded-3xl bg-[#082F40] px-6 py-8 sm:px-9 sm:py-10">
          <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/[0.04]" />
          <div className="absolute -bottom-28 right-40 h-52 w-52 rounded-full bg-[#0C514E]/50 blur-2xl" />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#F6BD65]">
              {isAdopter ? 'Your adoption journey' : 'Your pet dashboard'}
            </span>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {pageTitle}
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-[#D2E1DD] sm:text-base">
              {isAdopter
                ? 'Every adoption request is a step towards giving a pet a loving home. Keep track of your journey here.'
                : 'Every listing is an opportunity for an animal to find safety, care and a loving home.'}
            </p>

            <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold text-[#E4EFEB]">
              <span className="rounded-full bg-white/10 px-3.5 py-2">
                {isAdopter
                  ? `${requests.length} submitted requests`
                  : `${pets.length} pet listings`}
              </span>

              {!isAdopter && (
                <span className="rounded-full bg-white/10 px-3.5 py-2">
                  {requests.length} incoming requests
                </span>
              )}
            </div>
          </div>
        </section>

        {/* Delete feedback */}
        {deleteMessage && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-[#C4E2D2] bg-[#EAF4ED] px-4 py-3">
            <p className="text-sm font-semibold text-[#17634D]">
              {deleteMessage}
            </p>
            <button
              type="button"
              onClick={() => setDeleteMessage('')}
              className="text-sm font-bold text-[#17634D]"
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}

        {deleteError && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-[#F1CCC6] bg-[#FCE9E6] px-4 py-3">
            <p className="text-sm font-semibold text-[#A33E35]">
              {deleteError}
            </p>
            <button
              type="button"
              onClick={() => setDeleteError('')}
              className="text-sm font-bold text-[#A33E35]"
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {/* Adopter dashboard */}
        {isAdopter && (
          <section>
            <SectionHeading
              eyebrow="Stay updated"
              title="Submitted Requests"
              description="Follow the progress of the pets you have shown interest in."
              count={`${requests.length} requests`}
            />

            {requests.length === 0 ? (
              <EmptyState
                title="Your adoption journey starts here"
                description="You haven't submitted any adoption requests yet. When you find a pet you'd love to welcome home, your requests will appear here."
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {requests.map((request) => (
                  <article
                    key={request._id}
                    className="group overflow-hidden rounded-2xl border border-[#E3E8DE] bg-white shadow-[0_4px_18px_rgba(8,47,64,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(8,47,64,0.09)]"
                  >
                    <div className="relative h-52 overflow-hidden bg-[#E9F0E9]">
                      {request.pet?.image ? (
                        <img
                          src={request.pet.image}
                          alt={request.pet.name || 'Pet'}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm font-medium text-[#71827F]">
                          Pet image unavailable
                        </div>
                      )}

                      <div className="absolute right-3 top-3">
                        <StatusBadge
                          status={request.status}
                          fallback="Pending"
                          styles={requestStyle}
                        />
                      </div>
                    </div>

                    <div className="p-5">
                      <h3 className="text-lg font-bold text-[#082F40]">
                        {request.pet?.name || 'Pet listing'}
                      </h3>

                      <p className="mt-1 text-sm text-[#71827F]">
                        {request.pet?.breed || 'Breed not specified'}
                      </p>

                      <div className="mt-4 flex items-center gap-2 border-t border-[#EDF0E9] pt-4">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#8A9994]">
                          Submitted
                        </span>
                        <span className="text-xs font-semibold text-[#526B68]">
                          {formatDate(request.createdAt)}
                        </span>
                      </div>

                      {request.message && (
                        <div className="mt-4 rounded-xl bg-[#F5F5EE] p-4">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#0C514E]">
                            Your message
                          </p>

                          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-[#637672]">
                            {request.message}
                          </p>
                        </div>
                      )}

                      {request.pet?.status === 'Adopted' && (
                        <p className="mt-4 rounded-xl bg-[#EAF2ED] px-3 py-2.5 text-xs font-semibold leading-5 text-[#17634D]">
                          This pet has been marked as adopted.
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Owner, rescuer and shelter dashboard */}
        {!isAdopter && (
          <>
            {/* Pet listings */}
            <section className="mb-12">
              <SectionHeading
                eyebrow="Your animals"
                title="Your Pet Listings"
                description="Keep track of the animals you've listed for adoption or rehoming."
                count={`${pets.length} listings`}
              />

              {pets.length === 0 ? (
                <EmptyState
                  title="No pet listings yet"
                  description="When you submit a pet for adoption or rehoming, its details and approval status will appear here."
                />
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {pets.map((pet) => (
                    <article
                      key={pet._id}
                      className="group overflow-hidden rounded-2xl border border-[#E3E8DE] bg-white shadow-[0_4px_18px_rgba(8,47,64,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(8,47,64,0.09)]"
                    >
                      <div className="relative h-52 overflow-hidden bg-[#E9F0E9]">
                        {pet.image ? (
                          <img
                            src={pet.image}
                            alt={pet.name || 'Pet'}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-sm font-medium text-[#71827F]">
                            Image unavailable
                          </div>
                        )}

                        <div className="absolute left-3 top-3">
                          <span className="rounded-full border border-white/70 bg-white/95 px-3 py-1.5 text-xs font-bold text-[#0C514E] shadow-sm">
                            {pet.listingType || 'Adoption'}
                          </span>
                        </div>
                      </div>

                      <div className="p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="truncate text-lg font-bold text-[#082F40]">
                              {pet.name}
                            </h3>

                            <p className="mt-1 text-sm text-[#71827F]">
                              {pet.type}
                              {pet.breed ? ` · ${pet.breed}` : ''}
                            </p>
                          </div>

                          <span className="shrink-0 rounded-lg bg-[#F5F5EE] px-2.5 py-1.5 text-xs font-semibold text-[#526B68]">
                            {pet.age} yrs
                          </span>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EDF0E9] pt-4">
                          <div>
                            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-[#8A9994]">
                              Review status
                            </p>

                            <StatusBadge
                              status={pet.approvalStatus}
                              fallback="Legacy Listing"
                              styles={approvalStyle}
                            />
                          </div>

                          <div className="text-right">
                            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-[#8A9994]">
                              Pet status
                            </p>

                            <span className="text-sm font-bold text-[#0C514E]">
                              {pet.status || 'Available'}
                            </span>
                          </div>
                        </div>

                        {canDelete && (
                          <div className="mt-5 border-t border-[#EDF0E9] pt-4">
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError('');
                                setDeletePet(pet);
                              }}
                              disabled={deletingId === pet._id}
                              className="inline-flex w-full items-center justify-center rounded-xl border border-[#E9C8C2] bg-white px-4 py-2.5 text-sm font-bold text-[#A34A3F] transition hover:bg-[#FCEFEB] focus:outline-none focus:ring-2 focus:ring-[#E9A79B] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              Delete Listing
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <div className="mb-10 h-px bg-[#DCE5D9]" />

            {/* Incoming adoption requests */}
            <section>
              <SectionHeading
                eyebrow="Find their forever home"
                title="Adoption Requests"
                description="Review messages from people interested in welcoming your pets into their homes."
                count={`${requests.length} requests`}
              />

              {requestError && (
                <div className="mb-5 flex flex-col gap-3 rounded-xl border border-[#E9D8D1] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-[#A34A3F]">{requestError}</p>

                  <button
                    type="button"
                    onClick={loadData}
                    className="w-fit text-sm font-bold text-[#0C514E] underline underline-offset-4 hover:text-[#082F40]"
                  >
                    Retry loading
                  </button>
                </div>
              )}

              {requests.length === 0 ? (
                <EmptyState
                  title="No adoption requests yet"
                  description="When someone expresses interest in one of your listed pets, their request and message will appear here."
                />
              ) : (
                <div className="space-y-4">
                  {requests.map((request) => (
                    <article
                      key={request._id}
                      className="rounded-2xl border border-[#E3E8DE] bg-white p-5 shadow-[0_4px_18px_rgba(8,47,64,0.035)] transition hover:shadow-[0_8px_24px_rgba(8,47,64,0.07)] sm:p-6"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#C17A12]">
                            Interested in adopting
                          </p>

                          <h3 className="mt-1.5 text-lg font-bold text-[#082F40]">
                            {request.pet?.name || 'Pet listing'}
                          </h3>

                          <p className="mt-1 text-sm text-[#71827F]">
                            {request.pet?.breed || 'Breed not specified'}
                          </p>
                        </div>

                        <StatusBadge
                          status={request.status}
                          fallback="Pending"
                          styles={requestStyle}
                        />
                      </div>

                      <div className="mt-5 rounded-xl border border-[#E9EDE5] bg-[#FAFAF5] p-4 sm:p-5">
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-sm font-bold text-[#082F40]">
                              {request.adopter?.name || 'Adopter'}
                            </p>

                            <p className="mt-1 text-sm text-[#71827F]">
                              {request.adopter?.email || 'Email unavailable'}
                            </p>
                          </div>

                          <p className="mt-2 text-xs font-medium text-[#899891] sm:mt-0">
                            Requested {formatDate(request.createdAt)}
                          </p>
                        </div>

                        {request.message && (
                          <div className="mt-4 border-t border-[#E5EAE1] pt-4">
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0C514E]">
                              Message from adopter
                            </p>

                            <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#526B68]">
                              {request.message}
                            </p>
                          </div>
                        )}
                      </div>

                      {request.status === 'Pending' && (
                        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                          <button
                            type="button"
                            disabled={processingId === request._id}
                            onClick={() =>
                              respondToRequest(request._id, 'Accepted')
                            }
                            className="inline-flex items-center justify-center rounded-xl bg-[#0C514E] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#082F40] focus:outline-none focus:ring-2 focus:ring-[#F39200] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {processingId === request._id
                              ? 'Processing...'
                              : 'Accept Request'}
                          </button>

                          <button
                            type="button"
                            disabled={processingId === request._id}
                            onClick={() =>
                              respondToRequest(request._id, 'Rejected')
                            }
                            className="inline-flex items-center justify-center rounded-xl border border-[#E9C8C2] bg-white px-6 py-3 text-sm font-bold text-[#A34A3F] transition hover:bg-[#FCEFEB] focus:outline-none focus:ring-2 focus:ring-[#E9A79B] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Reject Request
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* Delete confirmation dialog */}
        {deletePet && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#082F40]/60 px-4 py-6 backdrop-blur-sm"
            onClick={(event) => {
              if (event.target === event.currentTarget && !deletingId) {
                setDeletePet(null);
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-pet-title"
              className="w-full max-w-md rounded-2xl border border-[#E3E8DE] bg-[#FFFDF8] p-6 shadow-2xl sm:p-7"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FCE9E6] text-[#A33E35]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-6 w-6"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path
                    d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <h2
                id="delete-pet-title"
                className="mt-5 text-xl font-bold text-[#082F40]"
              >
                Delete {deletePet.name}?
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#687D7B]">
                Are you sure you want to delete this pet listing? This action
                cannot be undone.
              </p>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={Boolean(deletingId)}
                  onClick={() => setDeletePet(null)}
                  className="rounded-xl border border-[#DCE5E3] bg-white px-5 py-3 text-sm font-bold text-[#526B68] transition hover:bg-[#F4F3E9] disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={Boolean(deletingId)}
                  onClick={handleDeletePet}
                  className="rounded-xl bg-[#A33E35] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#842F29] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deletingId ? 'Deleting...' : 'Yes, Delete Listing'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Closing message */}
        <div className="mt-12 rounded-2xl border border-[#DCE5D9] bg-[#F4F3E9] px-5 py-5 text-center sm:px-8">
          <p className="text-sm font-semibold leading-6 text-[#0C514E]">
            Every connection matters. Every loving home changes a life.
          </p>
        </div>
      </div>
    </main>
  );
}

export default MyListings;
