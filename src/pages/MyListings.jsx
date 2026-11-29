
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
  Pending: 'bg-[#F8EBD7] text-[#9B642D] border-[#EAD6B5]',
  Approved: 'bg-[#E5EEE5] text-[#36594A] border-[#C8D9C9]',
  Rejected: 'bg-[#F5E6E1] text-[#A65D4B] border-[#E9C9BF]'
};

const requestStyle = {
  Pending: 'bg-[#F8EBD7] text-[#9B642D] border-[#EAD6B5]',
  Accepted: 'bg-[#E5EEE5] text-[#36594A] border-[#C8D9C9]',
  Rejected: 'bg-[#F5E6E1] text-[#A65D4B] border-[#E9C9BF]'
};

function StatusBadge({ status, fallback = 'Pending', styles }) {
  const value = status || fallback;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1.5 text-[11px] font-bold tracking-wide ${
        styles[value] || 'border-[#DCE5D9] bg-[#F0F2EB] text-[#526B58]'
      }`}
    >
      <span className="mr-2 h-1.5 w-1.5 rounded-full bg-current" />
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
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {eyebrow && (
          <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#B87350]">
            {eyebrow}
          </p>
        )}

        <h2 className="text-2xl font-bold tracking-tight text-[#263B32] sm:text-[27px]">
          {title}
        </h2>

        {description && (
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#78847A]">
            {description}
          </p>
        )}
      </div>

      <span className="w-fit rounded-full border border-[#DCE4D8] bg-white px-4 py-2 text-xs font-bold text-[#36594A]">
        {count}
      </span>
    </div>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="rounded-[22px] border border-dashed border-[#C9D5C7] bg-white px-6 py-14 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8EEE5] text-[#36594A]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-7 w-7"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <path
            d="M12 20s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 10c0 5.65-7 10-7 10Z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <h3 className="mt-5 text-lg font-bold text-[#263B32]">{title}</h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#7B877D]">
        {description}
      </p>
    </div>
  );
}

function AlertMessage({ message, type = 'success', onDismiss }) {
  const styles =
    type === 'error'
      ? 'border-[#E9C9BF] bg-[#F8EAE5] text-[#A65D4B]'
      : 'border-[#C8D9C9] bg-[#E9F0E7] text-[#36594A]';

  return (
    <div
      className={`mb-6 flex items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 ${styles}`}
    >
      <p className="text-sm font-semibold leading-6">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="shrink-0 text-lg font-bold opacity-70 transition hover:opacity-100"
        aria-label="Dismiss message"
      >
        ×
      </button>
    </div>
  );
}

function PetImage({ src, alt }) {
  return (
    <div className="relative h-56 overflow-hidden bg-[#E8EEE5]">
      {src ? (
        <img
          src={src}
          alt={alt || 'Pet'}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-sm font-medium text-[#718071]">
          Image unavailable
        </div>
      )}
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
        const response = await fetch(`${ADOPTIONS_API_URL}/my-requests`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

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

      const response = await fetch(`${PETS_API_URL}/${deletePet._id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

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
      <main className="min-h-screen bg-[#F7F5EF] px-5 py-12 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="animate-pulse">
            <div className="h-3 w-32 rounded bg-[#DCE4D8]" />
            <div className="mt-5 h-10 w-72 max-w-full rounded-lg bg-[#DCE4D8]" />
            <div className="mt-3 h-4 w-96 max-w-full rounded bg-[#E8EEE5]" />

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="overflow-hidden rounded-[22px] border border-[#E5E8DF] bg-white"
                >
                  <div className="h-56 bg-[#E8EEE5]" />
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-2/3 rounded bg-[#E8EEE5]" />
                    <div className="h-3 w-1/2 rounded bg-[#E8EEE5]" />
                    <div className="mt-5 h-9 rounded bg-[#E8EEE5]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F5EF] px-5 py-16">
        <div className="w-full max-w-lg rounded-[26px] border border-[#E4E5DA] bg-white p-7 shadow-[0_12px_40px_rgba(38,59,50,0.06)] sm:p-9">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5E6E1] text-[#A65D4B]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-7 w-7"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <path
                d="M12 9v4m0 4h.01M10.3 3.9 2.7 17.1A2 2 0 0 0 4.4 20h15.2a2 2 0 0 0 1.7-2.9L13.7 3.9a2 2 0 0 0-3.4 0Z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <p className="mt-6 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#B87350]">
            Dashboard
          </p>

          <h2 className="mt-2 text-2xl font-bold text-[#263B32]">
            Unable to load your dashboard
          </h2>

          <p className="mt-3 text-sm leading-6 text-[#A65D4B]">{error}</p>

          <button
            type="button"
            onClick={loadData}
            className="mt-7 rounded-xl bg-[#36594A] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#263B32] focus:outline-none focus:ring-2 focus:ring-[#B87350] focus:ring-offset-2"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-4 py-8 sm:px-7 sm:py-10 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Dashboard hero */}
        <section className="relative mb-12 overflow-hidden rounded-[28px] bg-[#263B32] px-6 py-9 sm:px-10 sm:py-11 lg:px-12 lg:py-12">
          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border-[45px] border-white/[0.035]" />
          <div className="pointer-events-none absolute -bottom-36 right-[25%] h-80 w-80 rounded-full bg-[#36594A]/50 blur-3xl" />
          <div className="pointer-events-none absolute right-10 top-10 hidden h-32 w-32 rounded-full border border-[#D9B99C]/20 lg:block" />

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-4 py-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D9A17F]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6C8B2]">
                {isAdopter ? 'Your adoption journey' : 'Your pet dashboard'}
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px]">
              {pageTitle}
              <span className="text-[#D9A17F]">.</span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#D5DED5] sm:text-base">
              {isAdopter
                ? 'Every adoption request is a step towards giving a pet a loving home. Keep track of your journey here.'
                : 'Manage your pet listings, review adoption requests and help animals find the loving homes they deserve.'}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <div className="rounded-xl border border-white/10 bg-white/[0.09] px-4 py-3">
                <p className="text-xl font-bold text-white">
                  {isAdopter ? requests.length : pets.length}
                </p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#C6D2C7]">
                  {isAdopter ? 'Submitted requests' : 'Pet listings'}
                </p>
              </div>

              {!isAdopter && (
                <div className="rounded-xl border border-white/10 bg-white/[0.09] px-4 py-3">
                  <p className="text-xl font-bold text-white">
                    {requests.length}
                  </p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#C6D2C7]">
                    Incoming requests
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Feedback */}
        {deleteMessage && (
          <AlertMessage
            message={deleteMessage}
            onDismiss={() => setDeleteMessage('')}
          />
        )}

        {deleteError && (
          <AlertMessage
            message={deleteError}
            type="error"
            onDismiss={() => setDeleteError('')}
          />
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
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {requests.map((request) => (
                  <article
                    key={request._id}
                    className="group overflow-hidden rounded-[22px] border border-[#E5E8DF] bg-white shadow-[0_5px_22px_rgba(38,59,50,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_35px_rgba(38,59,50,0.09)]"
                  >
                    <div className="relative">
                      <PetImage
                        src={request.pet?.image}
                        alt={request.pet?.name || 'Pet'}
                      />

                      <div className="absolute right-4 top-4">
                        <StatusBadge
                          status={request.status}
                          fallback="Pending"
                          styles={requestStyle}
                        />
                      </div>
                    </div>

                    <div className="p-5 sm:p-6">
                      <h3 className="text-xl font-bold tracking-tight text-[#263B32]">
                        {request.pet?.name || 'Pet listing'}
                      </h3>

                      <p className="mt-1.5 text-sm text-[#7B877D]">
                        {request.pet?.breed || 'Breed not specified'}
                      </p>

                      <div className="mt-5 flex items-center justify-between border-t border-[#EDF0E9] pt-4">
                        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#929B8F]">
                          Submitted on
                        </span>
                        <span className="text-xs font-semibold text-[#526B58]">
                          {formatDate(request.createdAt)}
                        </span>
                      </div>

                      {request.message && (
                        <div className="mt-4 rounded-2xl bg-[#F3F4ED] p-4">
                          <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-[#36594A]">
                            Your message
                          </p>

                          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-[#68776A]">
                            {request.message}
                          </p>
                        </div>
                      )}

                      {request.pet?.status === 'Adopted' && (
                        <p className="mt-4 rounded-xl border border-[#C8D9C9] bg-[#E9F0E7] px-3.5 py-3 text-xs font-semibold leading-5 text-[#36594A]">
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
            <section className="mb-14">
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
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {pets.map((pet) => (
                    <article
                      key={pet._id}
                      className="group overflow-hidden rounded-[22px] border border-[#E5E8DF] bg-white shadow-[0_5px_22px_rgba(38,59,50,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_35px_rgba(38,59,50,0.09)]"
                    >
                      <div className="relative">
                        <PetImage src={pet.image} alt={pet.name || 'Pet'} />

                        <div className="absolute left-4 top-4">
                          <span className="rounded-full border border-white/70 bg-white/95 px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-wider text-[#36594A] shadow-sm">
                            {pet.listingType || 'Adoption'}
                          </span>
                        </div>
                      </div>

                      <div className="p-5 sm:p-6">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="truncate text-xl font-bold tracking-tight text-[#263B32]">
                              {pet.name}
                            </h3>

                            <p className="mt-1.5 text-sm text-[#7B877D]">
                              {pet.type}
                              {pet.breed ? ` · ${pet.breed}` : ''}
                            </p>
                          </div>

                          <span className="shrink-0 rounded-xl bg-[#F0F1E9] px-3 py-2 text-xs font-bold text-[#526B58]">
                            {pet.age} yrs
                          </span>
                        </div>

                        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#EDF0E9] pt-5">
                          <div>
                            <p className="mb-2 text-[9px] font-extrabold uppercase tracking-[0.15em] text-[#929B8F]">
                              Review status
                            </p>

                            <StatusBadge
                              status={pet.approvalStatus}
                              fallback="Legacy Listing"
                              styles={approvalStyle}
                            />
                          </div>

                          <div>
                            <p className="mb-2 text-[9px] font-extrabold uppercase tracking-[0.15em] text-[#929B8F]">
                              Pet status
                            </p>

                            <p className="pt-1 text-sm font-bold text-[#36594A]">
                              {pet.status || 'Available'}
                            </p>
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
                              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E8CFC5] bg-white px-4 py-3 text-sm font-bold text-[#A65D4B] transition hover:border-[#D9B5A8] hover:bg-[#F8EAE5] focus:outline-none focus:ring-2 focus:ring-[#D9A17F] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                className="h-4 w-4"
                                stroke="currentColor"
                                strokeWidth="1.8"
                              >
                                <path
                                  d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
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

            <div className="mb-12 h-px bg-[#DCE4D8]" />

            {/* Incoming adoption requests */}
            <section>
              <SectionHeading
                eyebrow="Find their forever home"
                title="Adoption Requests"
                description="Review messages from people interested in welcoming your pets into their homes."
                count={`${requests.length} requests`}
              />

              {requestError && (
                <div className="mb-6 rounded-2xl border border-[#E8CFC5] bg-[#F8EAE5] p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm leading-6 text-[#A65D4B]">
                      {requestError}
                    </p>

                    <button
                      type="button"
                      onClick={loadData}
                      className="w-fit text-sm font-bold text-[#36594A] underline underline-offset-4 hover:text-[#263B32]"
                    >
                      Retry loading
                    </button>
                  </div>
                </div>
              )}

              {requests.length === 0 ? (
                <EmptyState
                  title="No adoption requests yet"
                  description="When someone expresses interest in one of your listed pets, their request and message will appear here."
                />
              ) : (
                <div className="space-y-5">
                  {requests.map((request) => (
                    <article
                      key={request._id}
                      className="rounded-[22px] border border-[#E5E8DF] bg-white p-5 shadow-[0_5px_22px_rgba(38,59,50,0.035)] transition duration-300 hover:shadow-[0_12px_28px_rgba(38,59,50,0.07)] sm:p-7"
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div>
                          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#B87350]">
                            Interested in adopting
                          </p>

                          <h3 className="mt-2 text-xl font-bold tracking-tight text-[#263B32]">
                            {request.pet?.name || 'Pet listing'}
                          </h3>

                          <p className="mt-1.5 text-sm text-[#7B877D]">
                            {request.pet?.breed || 'Breed not specified'}
                          </p>
                        </div>

                        <StatusBadge
                          status={request.status}
                          fallback="Pending"
                          styles={requestStyle}
                        />
                      </div>

<div>
  <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-[#929B8F]">
    Applicant
  </p>

  <p className="mt-1.5 text-base font-bold text-[#263B32]">
    {request.adopter?.name || 'Adopter'}
  </p>

  <p className="mt-1 text-sm text-[#7B877D]">
    {request.adopter?.email || 'Email unavailable'}
  </p>

  <div className="mt-3">
    <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-[#929B8F]">
      Contact number
    </p>

    {request.phoneNumber ? (
      <a
        href={`tel:${request.phoneNumber}`}
        className="mt-1.5 inline-flex items-center gap-2 text-sm font-bold text-[#36594A] transition hover:text-[#B87350] hover:underline"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path
            d="M21 16.5v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 10.2 18.4a19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 1.9 3.18 2 2 0 0 1 3.89 1h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.69 2.8a2 2 0 0 1-.45 2.11L7.86 8.9a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.57 2.8.69A2 2 0 0 1 21 16.5Z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {request.phoneNumber}
      </a>
    ) : (
      <p className="mt-1.5 text-sm text-[#929B8F]">
        Not provided
      </p>
    )}
  


                          <div className="sm:text-right">
                            <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-[#929B8F]">
                              Request date
                            </p>

                            <p className="mt-1.5 text-sm font-semibold text-[#526B58]">
                              {formatDate(request.createdAt)}
                            </p>
                          </div>
                        </div>

                        {request.message && (
                          <div className="mt-5 border-t border-[#E5E9DF] pt-4">
                            <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-[#36594A]">
                              Message from adopter
                            </p>

                            <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#68776A]">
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
                            className="inline-flex items-center justify-center rounded-xl bg-[#36594A] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#263B32] focus:outline-none focus:ring-2 focus:ring-[#B87350] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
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
                            className="inline-flex items-center justify-center rounded-xl border border-[#E8CFC5] bg-white px-7 py-3 text-sm font-bold text-[#A65D4B] transition hover:bg-[#F8EAE5] focus:outline-none focus:ring-2 focus:ring-[#D9A17F] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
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

        {/* Closing message */}
        <section className="mt-14 overflow-hidden rounded-[22px] border border-[#DCE4D8] bg-[#E8EEE5] px-6 py-7 text-center sm:px-10">
          <p className="text-lg font-bold tracking-tight text-[#36594A]">
            Every connection matters.
          </p>
          <p className="mt-1.5 text-sm text-[#718071]">
            Every loving home changes a life.
          </p>
        </section>
      </div>

      {/* Delete confirmation modal */}
      {deletePet && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#17271F]/65 px-4 py-6 backdrop-blur-md"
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
            className="w-full max-w-md rounded-[26px] border border-[#E5E8DF] bg-[#FDFCF8] p-6 shadow-2xl sm:p-8"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5E6E1] text-[#A65D4B]">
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

            <p className="mt-6 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#B87350]">
              Delete listing
            </p>

            <h2
              id="delete-pet-title"
              className="mt-2 text-2xl font-bold tracking-tight text-[#263B32]"
            >
              Delete {deletePet.name}?
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#78847A]">
              Are you sure you want to delete this pet listing? This action
              cannot be undone.
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => setDeletePet(null)}
                className="rounded-xl border border-[#DCE4D8] bg-white px-5 py-3 text-sm font-bold text-[#526B58] transition hover:bg-[#F0F1E9] disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={handleDeletePet}
                className="rounded-xl bg-[#A65D4B] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#874638] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingId ? 'Deleting...' : 'Yes, Delete Listing'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default MyListings;
