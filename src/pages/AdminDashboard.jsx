
import React, { useEffect, useState } from 'react';

const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://paw-some-pet.onrender.com'
).replace(/\/+$/, '');

const API_URL = `${API_BASE}/api`;

const RESCUE_STATUSES = [
  'Pending Review',
  'Awaiting Assignment',
  'Assigned',
  'Rescue in Progress',
  'Rescued',
  'Closed',
  'Rejected'
];

const statusColors = {
  'Pending Review': 'bg-orange-100 text-orange-800',
  'Awaiting Assignment': 'bg-yellow-100 text-yellow-800',
  Assigned: 'bg-blue-100 text-blue-800',
  'Rescue in Progress': 'bg-indigo-100 text-indigo-800',
  Rescued: 'bg-green-100 text-green-800',
  Closed: 'bg-gray-100 text-gray-700',
  Rejected: 'bg-red-100 text-red-800'
};

function SectionHeading({ eyebrow, title, description, count }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#C77A0A]">
          {eyebrow}
        </p>
        <h2 className="mt-2 text-2xl font-black text-[#082F40] sm:text-3xl">
          {title}
        </h2>
        {description && (
          <p className="mt-2 text-sm leading-6 text-[#718084]">
            {description}
          </p>
        )}
      </div>

      {count !== undefined && (
        <span className="inline-flex w-fit items-center rounded-full bg-[#FCE8C5] px-4 py-2 text-sm font-extrabold text-[#A85B00]">
          {count} {count === 1 ? 'item' : 'items'}
        </span>
      )}
    </div>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#D8D1C3] bg-[#FAF6EC] px-5 py-12 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FCE8C5] text-2xl text-[#A85B00]">
        —
      </div>
      <h3 className="mt-4 text-lg font-extrabold text-[#082F40]">
        {title}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#718084]">
        {description}
      </p>
    </div>
  );
}

function AdminDashboard() {
  // Pet approval states
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Rescue management states
  const [providers, setProviders] = useState([]);
  const [reports, setReports] = useState([]);
  const [verifiedProviders, setVerifiedProviders] = useState([]);
  const [verifiedProvidersLoading, setVerifiedProvidersLoading] = useState(false);
  const [verifiedProvidersError, setVerifiedProvidersError] = useState('');
  const [rescueLoading, setRescueLoading] = useState(true);
  const [rescueError, setRescueError] = useState('');
  const [rescueMessage, setRescueMessage] = useState('');

  // Processing states
  const [processingId, setProcessingId] = useState(null);
  const [recommendations, setRecommendations] = useState({});
  const [recommendationLoading, setRecommendationLoading] = useState(null);
  const [adminNotes, setAdminNotes] = useState({});

  const getToken = () => sessionStorage.getItem('adminToken');

  const adminFetch = async (url, options = {}) => {
    const token = getToken();

    if (!token) {
      throw new Error('Please login as admin first.');
    }

    const response = await fetch(`${API_URL}${url}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Request failed');
    }

    return data;
  };

  // PET APPROVALS
  const fetchPendingPets = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await adminFetch('/admin/pets/pending');
      setPets(data.pets || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (petId, action) => {
    try {
      setProcessingId(petId);
      setMessage('');
      setError('');

      await adminFetch(`/admin/pets/${petId}/${action}`, {
        method: 'PATCH'
      });

      setPets((previous) =>
        previous.filter((pet) => pet._id !== petId)
      );

      setMessage(
        action === 'approve'
          ? 'Pet listing approved successfully!'
          : 'Pet listing rejected successfully!'
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  // RESCUE DATA
  const fetchRescueData = async () => {
    try {
      setRescueLoading(true);
      setRescueError('');

      const [providerData, reportData, verifiedData] = await Promise.all([
        adminFetch('/admin/providers/pending'),
        adminFetch('/admin/rescue/reports'),
        adminFetch('/admin/providers/verified')
      ]);

      setProviders(providerData.providers || []);
      setReports(reportData.reports || []);
      setVerifiedProviders(verifiedData.providers || []);
    } catch (err) {
      setRescueError(err.message);
    } finally {
      setRescueLoading(false);
    }
  };

  const fetchVerifiedProviders = async () => {
    try {
      setVerifiedProvidersLoading(true);
      setVerifiedProvidersError('');

      const data = await adminFetch('/admin/providers/verified');
      setVerifiedProviders(data.providers || []);
    } catch (err) {
      setVerifiedProvidersError(
        err.message || 'Failed to load verified providers'
      );
    } finally {
      setVerifiedProvidersLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingPets();
    fetchRescueData();
  }, []);

  // PROVIDER VERIFICATION
  const handleProviderReview = async (providerId, action) => {
    try {
      setProcessingId(providerId);
      setRescueMessage('');
      setRescueError('');

      await adminFetch(`/admin/providers/${providerId}/${action}`, {
        method: 'PATCH'
      });

      setProviders((previous) =>
        previous.filter((provider) => provider._id !== providerId)
      );

      setRescueMessage(
        action === 'verify'
          ? 'Provider verified successfully!'
          : 'Provider application rejected.'
      );

      if (action === 'verify') {
        await fetchVerifiedProviders();
      }
    } catch (err) {
      setRescueError(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  // PROVIDER RECOMMENDATIONS
  const fetchRecommendations = async (reportId) => {
    try {
      setRecommendationLoading(reportId);
      setRescueError('');

      const data = await adminFetch(
        `/admin/rescue/${reportId}/recommendations`
      );

      setRecommendations((previous) => ({
        ...previous,
        [reportId]: data
      }));
    } catch (err) {
      setRescueError(err.message);
    } finally {
      setRecommendationLoading(null);
    }
  };

  // ASSIGN PROVIDER
  const handleAssignProvider = async (reportId, providerId) => {
    try {
      setProcessingId(reportId);
      setRescueMessage('');
      setRescueError('');

      await adminFetch(`/admin/rescue/${reportId}/assign`, {
        method: 'PATCH',
        body: JSON.stringify({ providerId })
      });

      setRescueMessage('Provider assigned successfully!');

      await fetchRescueData();

      setRecommendations((previous) => ({
        ...previous,
        [reportId]: undefined
      }));
    } catch (err) {
      setRescueError(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  // UPDATE RESCUE STATUS
  const handleStatusUpdate = async (reportId, status) => {
    try {
      setProcessingId(reportId);
      setRescueMessage('');
      setRescueError('');

      await adminFetch(`/admin/rescue/${reportId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          adminNotes: adminNotes[reportId] || ''
        })
      });

      setRescueMessage('Rescue report updated successfully!');

      await fetchRescueData();
    } catch (err) {
      setRescueError(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  const refreshAll = async () => {
    await Promise.all([
      fetchPendingPets(),
      fetchRescueData()
    ]);
  };

  const statCards = [
    {
      label: 'Pending Pet Approvals',
      value: pets.length,
      detail: 'Listings waiting for review',
      numberColor: 'text-[#C77A0A]'
    },
    {
      label: 'Provider Applications',
      value: providers.length,
      detail: 'Rescue partners awaiting verification',
      numberColor: 'text-[#16718A]'
    },
    {
      label: 'Rescue Reports',
      value: reports.length,
      detail: 'Reported animals needing attention',
      numberColor: 'text-[#C34C3C]'
    },
    {
      label: 'Verified Providers',
      value: verifiedProviders.length,
      detail: 'Approved rescue partners',
      numberColor: 'text-[#27845A]'
    }
  ];

  return (
    <div className="min-h-screen bg-[#FFF8EA] text-[#082F40]">

      <style>{`
        @keyframes adminRise {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .admin-rise {
          animation: adminRise .55s ease-out both;
        }

        .admin-card {
          animation: adminRise .5s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .admin-rise,
          .admin-card {
            animation: none !important;
          }
        }
      `}</style>

      {/* HERO HEADER */}
      <section className="bg-[#F39200] px-4 pb-8 pt-6 sm:px-8 sm:pt-10">
        <div className="mx-auto max-w-[1450px] overflow-hidden rounded-[30px] bg-[#082F40] px-6 py-10 text-white shadow-xl sm:rounded-[38px] sm:px-10 sm:py-14 lg:px-14">

          <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">

            <div className="admin-rise">
              <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[#F8B84B]">
                PawsomeAdapt Administration
              </span>

              <h1 className="mt-6 text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
                Making every
                <br />
                <span className="text-[#F8B84B]">rescue count.</span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-[#C0D0D3] sm:text-base">
                Manage pet listings, verify rescue partners and coordinate
                animal rescue activities from one place.
              </p>

              <button
                type="button"
                onClick={refreshAll}
                className="mt-7 rounded-full bg-[#F39200] px-7 py-3.5 text-sm font-extrabold text-[#082F40] transition hover:-translate-y-1 hover:bg-[#FFAD28]"
              >
                Refresh dashboard
              </button>
            </div>

            <div className="hidden h-48 w-48 items-center justify-center rounded-full border border-white/15 bg-white/5 lg:flex">
              <div className="flex h-36 w-36 items-center justify-center rounded-full bg-[#F39200] text-5xl font-black text-[#082F40]">
                PA
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-[1450px] px-4 pb-20 pt-8 sm:px-8 lg:px-10">

        {/* DASHBOARD COUNTS */}
        <div className="mb-12 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((stat, index) => (
            <div
              key={stat.label}
              style={{ animationDelay: `${index * 100}ms` }}
              className="admin-card rounded-3xl border border-[#E9DFCE] bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <p className="text-sm font-semibold text-[#718084]">
                {stat.label}
              </p>

              <h2 className={`mt-4 text-4xl font-black ${stat.numberColor}`}>
                {stat.value}
              </h2>

              <p className="mt-2 text-xs text-[#899595]">
                {stat.detail}
              </p>

              <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-[#F0EBDD]">
                <div
                  className="h-full rounded-full bg-[#F39200]"
                  style={{
                    width: `${Math.min(stat.value * 10, 100)}%`
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* PET APPROVALS */}
        <section className="mb-10 rounded-[28px] border border-[#E9DFCE] bg-white p-5 shadow-sm sm:p-8">

          <SectionHeading
            eyebrow="Listing management"
            title="Pending Pet Approvals"
            description="Review new pet listings before they become visible to adopters."
            count={pets.length}
          />

          {message && (
            <div role="status" className="mb-5 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-semibold text-green-800">
              {message}
            </div>
          )}

          {error && (
            <div role="alert" className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              {error}
              <button
                type="button"
                onClick={fetchPendingPets}
                className="ml-3 font-bold underline"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <p className="py-8 text-center text-sm text-[#718084]">
              Loading pending listings...
            </p>
          ) : pets.length === 0 ? (
            <EmptyState
              title="All caught up!"
              description="There are no pending pet listings to review right now."
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {pets.map((pet, index) => (
                <article
                  key={pet._id}
                  style={{ animationDelay: `${index * 80}ms` }}
                  className="admin-card overflow-hidden rounded-3xl border border-[#E9DFCE] bg-[#FFF8EA] transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative h-60 bg-[#F0EBDD]">
                    {pet.image ? (
                      <img
                        src={pet.image}
                        alt={pet.name || 'Pet'}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-[#718084]">
                        Image unavailable
                      </div>
                    )}

                    <span className="absolute left-4 top-4 rounded-full bg-[#FFF8EA] px-4 py-2 text-xs font-bold text-[#A85B00]">
                      {pet.listingType || 'Adoption'}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-black text-[#082F40]">
                          {pet.name}
                        </h3>
                        <p className="mt-1 text-sm text-[#718084]">
                          {pet.type} · {pet.breed}
                        </p>
                      </div>

                      <span className="rounded-full bg-orange-100 px-3 py-1.5 text-xs font-bold text-orange-800">
                        Pending
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-white p-3">
                        <p className="text-xs text-[#899595]">Age</p>
                        <p className="mt-1 text-sm font-bold text-[#082F40]">
                          {pet.age ?? 'Not specified'}
                        </p>
                      </div>

                      <div className="rounded-xl bg-white p-3">
                        <p className="text-xs text-[#899595]">Gender</p>
                        <p className="mt-1 text-sm font-bold text-[#082F40]">
                          {pet.gender || 'Not specified'}
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 line-clamp-3 text-sm leading-6 text-[#718084]">
                      {pet.description || 'No description provided.'}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleReview(pet._id, 'approve')}
                        disabled={processingId === pet._id}
                        className="rounded-full bg-[#27845A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#1D6B48] disabled:opacity-50"
                      >
                        {processingId === pet._id ? 'Processing...' : 'Approve'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleReview(pet._id, 'reject')}
                        disabled={processingId === pet._id}
                        className="rounded-full bg-[#C34C3C] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#A93B30] disabled:opacity-50"
                      >
                        {processingId === pet._id ? 'Processing...' : 'Reject'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* PROVIDER APPLICATIONS */}
        <section className="mb-10 rounded-[28px] border border-[#E9DFCE] bg-white p-5 shadow-sm sm:p-8">

          <SectionHeading
            eyebrow="Partner management"
            title="Rescue Provider Applications"
            description="Review and verify NGOs, veterinarians, rescuers and animal shelters."
            count={providers.length}
          />

          {rescueError && (
            <div role="alert" className="mb-5 rounded-2xl bg-red-50 px-5 py-4 text-sm text-red-700">
              {rescueError}
            </div>
          )}

          {rescueLoading ? (
            <p className="py-8 text-center text-sm text-[#718084]">
              Loading provider applications...
            </p>
          ) : providers.length === 0 ? (
            <EmptyState
              title="No applications waiting"
              description="New rescue provider applications will appear here for verification."
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {providers.map((provider, index) => (
                <article
                  key={provider._id}
                  style={{ animationDelay: `${index * 80}ms` }}
                  className="admin-card rounded-3xl border border-[#E9DFCE] bg-[#FFF8EA] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-black text-[#082F40]">
                        {provider.organizationName || provider.contactPerson || 'Rescue Provider'}
                      </h3>
                      <p className="mt-1 text-sm text-[#718084]">
                        {provider.providerType}
                      </p>
                    </div>

                    <span className="rounded-full bg-orange-100 px-3 py-1.5 text-xs font-bold text-orange-800">
                      {provider.verificationStatus || 'Pending'}
                    </span>
                  </div>

                  <div className="mt-5 space-y-3 text-sm text-[#607176]">
                    <p><strong className="text-[#082F40]">Contact:</strong> {provider.contactPerson || 'Not provided'}</p>
                    <p><strong className="text-[#082F40]">Phone:</strong> {provider.phoneNumber || 'Not provided'}</p>
                    <p><strong className="text-[#082F40]">Email:</strong> {provider.email || provider.user?.email || 'Not provided'}</p>
                    <p><strong className="text-[#082F40]">Location:</strong> {provider.location?.address || 'Not provided'}</p>
                    <p><strong className="text-[#082F40]">Service radius:</strong> {provider.serviceRadius ?? 'Not specified'} km</p>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleProviderReview(provider._id, 'verify')}
                      disabled={processingId === provider._id}
                      className="rounded-full bg-[#27845A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#1D6B48] disabled:opacity-50"
                    >
                      {processingId === provider._id ? 'Processing...' : 'Verify'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleProviderReview(provider._id, 'reject')}
                      disabled={processingId === provider._id}
                      className="rounded-full bg-[#C34C3C] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#A93B30] disabled:opacity-50"
                    >
                      {processingId === provider._id ? 'Processing...' : 'Reject'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* VERIFIED PROVIDERS */}
        <section className="mb-10 rounded-[28px] border border-[#E9DFCE] bg-white p-5 shadow-sm sm:p-8">

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <SectionHeading
              eyebrow="Verified network"
              title="Verified Rescue Providers"
              description="Check approved provider details and current availability."
              count={verifiedProviders.length}
            />

            <button
              type="button"
              onClick={fetchVerifiedProviders}
              disabled={verifiedProvidersLoading}
              className="rounded-full bg-[#082F40] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#124C60] disabled:opacity-50"
            >
              {verifiedProvidersLoading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {verifiedProvidersError && (
            <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {verifiedProvidersError}
            </p>
          )}

          {verifiedProvidersLoading && verifiedProviders.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#718084]">
              Loading verified providers...
            </p>
          ) : verifiedProviders.length === 0 ? (
            <EmptyState
              title="No verified providers yet"
              description="Providers will appear here after their applications have been approved."
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {verifiedProviders.map((provider) => (
                <article
                  key={provider._id}
                  className="rounded-3xl border border-[#E9DFCE] bg-[#FFF8EA] p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-black text-[#082F40]">
                        {provider.organizationName || provider.contactPerson || 'Rescue Provider'}
                      </h3>
                      <p className="mt-1 text-sm text-[#718084]">
                        {provider.providerType}
                      </p>
                    </div>

                    <span className="rounded-full bg-green-100 px-3 py-1.5 text-xs font-bold text-green-800">
                      {provider.verificationStatus}
                    </span>
                  </div>

                  <div className="mt-5 space-y-3 text-sm text-[#607176]">
                    <p><strong className="text-[#082F40]">Contact:</strong> {provider.contactPerson || 'Not provided'}</p>
                    <p><strong className="text-[#082F40]">Phone:</strong> {provider.phoneNumber || 'Not provided'}</p>
                    <p><strong className="text-[#082F40]">Email:</strong> {provider.email || provider.user?.email || 'Not provided'}</p>
                    <p><strong className="text-[#082F40]">Location:</strong> {provider.location?.address || 'Not provided'}</p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E9DFCE] pt-4">
                    <span className="text-sm font-bold text-[#082F40]">
                      Availability
                    </span>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        provider.availability === 'Available'
                          ? 'bg-green-100 text-green-800'
                          : provider.availability === 'Busy'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {provider.availability || 'Unknown'}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* RESCUE REPORTS */}
{/* RESCUE REPORTS */}
<section className="rounded-[28px] border border-[#E9DFCE] bg-white p-5 shadow-sm sm:p-8">

  <SectionHeading
    eyebrow="Animal welfare coordination"
    title="Animal Rescue Reports"
    description="Review reported stray or injured animals and coordinate rescue operations."
    count={reports.length}
  />

  {rescueMessage && (
    <div role="status" className="mb-5 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-semibold text-green-800">
      {rescueMessage}
    </div>
  )}

  {rescueError && (
    <div role="alert" className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
      {rescueError}
    </div>
  )}

  {rescueLoading ? (
    <p className="py-8 text-center text-sm text-[#718084]">
      Loading rescue reports...
    </p>
  ) : reports.length === 0 ? (
    <EmptyState
      title="No rescue reports yet"
      description="Animal reports submitted through PawsomeAdapt will appear here."
    />
  ) : (
    <div className="space-y-5">
      {reports.map((report) => (
        <article
          key={report._id}
          className="overflow-hidden rounded-2xl border border-[#E9DFCE] bg-[#FFF8EA]"
        >

        
{/* REPORT DETAILS */}
<div className="grid gap-4 p-4 lg:grid-cols-[220px_1fr]">

  {/* PET IMAGE */}
  <div className="h-48 overflow-hidden rounded-xl bg-[#F0EBDD] lg:h-52">
    {report.image ? (
      <img
        src={report.image}
        alt="Reported animal"
        className="h-full w-full object-cover"
      />
    ) : (
      <div className="flex h-full items-center justify-center text-sm text-[#718084]">
        Image unavailable
      </div>
    )}
  </div>

  {/* REPORT INFORMATION */}
  <div className="min-w-0">

    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#C77A0A]">
          Rescue case
        </p>
        <h3 className="mt-1 text-xl font-black text-[#082F40]">
          Report {report.reportId}
        </h3>
      </div>

      <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusColors[report.status] || 'bg-gray-100 text-gray-700'}`}>
        {report.status}
      </span>
    </div>

    {/* BASIC DETAILS */}
    <div className="mt-4 grid grid-cols-2 gap-2.5">
      {[
        ['Animal', report.animalType || 'Not specified'],
        ['Reporter', report.reporterName || 'Not provided'],
        ['Phone', report.phoneNumber || 'Not provided'],
        ['Location', report.location?.address || 'Not provided']
      ].map(([label, value]) => (
        <div key={label} className="rounded-xl bg-white px-3 py-2.5">
          <p className="text-[11px] text-[#899595]">{label}</p>
          <p className="mt-1 break-words text-sm font-bold text-[#082F40]">
            {value}
          </p>
        </div>
      ))}
    </div>

    {/* DESCRIPTION */}
    <div className="mt-4">
      <h4 className="text-sm font-extrabold text-[#082F40]">
        Report description
      </h4>
      <p className="mt-1 whitespace-pre-line text-sm leading-5 text-[#718084]">
        {report.description || 'No description provided.'}
      </p>
    </div>

    <p className="mt-3 text-[11px] text-[#899595]">
      Reported: {report.createdAt ? new Date(report.createdAt).toLocaleString() : 'Date unavailable'}
    </p>

    {/* AI OBSERVATIONS */}
    <div className="mt-4 rounded-xl border border-[#E9D5AE] bg-[#FCEFD9] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-extrabold text-[#082F40]">
          AI Image Observations
        </h4>
        <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#A85B00]">
          AI assisted
        </span>
      </div>

      <p className="mt-2 text-sm leading-5 text-[#607176]">
        {report.aiAnalysis?.visibleObservations || 'AI analysis not available.'}
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-white p-2.5">
          <p className="text-[11px] text-[#899595]">Possible issue</p>
          <p className="mt-1 text-sm font-bold text-[#082F40]">
            {report.aiAnalysis?.possibleIssue || 'Not available'}
          </p>
        </div>

        <div className="rounded-lg bg-white p-2.5">
          <p className="text-[11px] text-[#899595]">Suggested urgency</p>
          <p className="mt-1 text-sm font-bold text-[#082F40]">
            {report.aiAnalysis?.suggestedUrgency || 'Unknown'}
          </p>
        </div>
      </div>

      <p className="mt-2 text-[11px] text-[#8A795F]">
        AI observations are not a veterinary diagnosis.
      </p>
    </div>

    {/* ASSIGNED PROVIDER */}
    {report.assignedProvider && (
      <div className="mt-3 rounded-xl border border-green-200 bg-green-50 p-3">
        <h4 className="text-sm font-extrabold text-green-900">
          Assigned Rescue Provider
        </h4>
        <p className="mt-1 text-sm font-bold text-green-800">
          {report.assignedProvider.organizationName || 'Rescue Provider'}
        </p>
        <p className="text-xs text-green-700">
          {report.assignedProvider.phoneNumber || 'Contact unavailable'}
        </p>
      </div>
    )}

  </div>
</div>


                  {/* PROVIDER RECOMMENDATIONS */}
                  <div className="border-t border-[#E9DFCE] p-5 sm:p-6">
                    <h4 className="text-lg font-black text-[#082F40]">
                      Provider Recommendations
                    </h4>

                    <p className="mt-1 text-sm text-[#718084]">
                      Find suitable verified providers for this rescue case.
                    </p>

                    <button
                      type="button"
                      onClick={() => fetchRecommendations(report._id)}
                      disabled={
                        recommendationLoading === report._id ||
                        Boolean(report.assignedProvider)
                      }
                      className="mt-4 rounded-full bg-[#082F40] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#124C60] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {report.assignedProvider
                        ? 'Provider Already Assigned'
                        : recommendationLoading === report._id
                          ? 'Finding providers...'
                          : 'Find Suitable Providers'}
                    </button>

                    {recommendations[report._id] && (
                      <div className="mt-5 space-y-3">

                        {recommendations[report._id].gpsAvailable === false && (
                          <p className="rounded-xl bg-orange-50 p-4 text-sm text-orange-800">
                            GPS coordinates are unavailable. Review provider locations manually before assigning.
                          </p>
                        )}

                        {recommendations[report._id].count === 0 && (
                          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                            No suitable verified and available providers found.
                          </p>
                        )}

                        {recommendations[report._id].recommendations?.map((item) => (
                          <div
                            key={item.provider._id}
                            className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E9DFCE] bg-white p-5 md:flex-row md:items-center"
                          >
                            <div>
                              <h5 className="font-extrabold text-[#082F40]">
                                {item.provider.organizationName || item.provider.contactPerson || 'Rescue Provider'}
                              </h5>

                              <p className="mt-1 text-sm text-[#718084]">
                                {item.provider.providerType}
                              </p>

                              <div className="mt-3 space-y-1 text-sm text-[#607176]">
                                <p>Location: {item.provider.location?.address || 'Not provided'}</p>
                                <p>Phone: {item.provider.phoneNumber || 'Not provided'}</p>
                              </div>

                              <p className="mt-3 text-sm font-bold text-[#16718A]">
                                {item.distance !== null
                                  ? `${item.distance} km away`
                                  : 'Distance unavailable - manual review required'}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                handleAssignProvider(
                                  report._id,
                                  item.provider._id
                                )
                              }
                              disabled={processingId === report._id}
                              className="shrink-0 rounded-full bg-[#27845A] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1D6B48] disabled:opacity-50"
                            >
                              {processingId === report._id
                                ? 'Assigning...'
                                : 'Assign Provider'}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* RESCUE STATUS MANAGEMENT */}
                  <div className="border-t border-[#E9DFCE] bg-[#F7F2E7] p-5 sm:p-6">
                    <h4 className="text-lg font-black text-[#082F40]">
                      Manage Rescue Progress
                    </h4>

                    <p className="mt-1 text-sm text-[#718084]">
                      Add administrative notes and update the current rescue status.
                    </p>

                    <div className="mt-5">
                      <label
                        htmlFor={`admin-notes-${report._id}`}
                        className="mb-2 block text-sm font-bold text-[#082F40]"
                      >
                        Admin Notes
                      </label>

                      <textarea
                        id={`admin-notes-${report._id}`}
                        value={adminNotes[report._id] ?? report.adminNotes ?? ''}
                        onChange={(event) =>
                          setAdminNotes((previous) => ({
                            ...previous,
                            [report._id]: event.target.value
                          }))
                        }
                        placeholder="Enter rescue updates or additional notes..."
                        rows={3}
                        className="w-full resize-y rounded-2xl border border-[#DED4C3] bg-white p-4 text-sm text-[#082F40] outline-none transition focus:border-[#F39200] focus:ring-2 focus:ring-[#F39200]/15"
                      />
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
                      <div>
                        <label
                          htmlFor={`rescue-status-${report._id}`}
                          className="mb-2 block text-sm font-bold text-[#082F40]"
                        >
                          Update Status
                        </label>

                        <select
                          id={`rescue-status-${report._id}`}
                          value={report.status}
                          onChange={(event) =>
                            handleStatusUpdate(report._id, event.target.value)
                          }
                          disabled={processingId === report._id}
                          className="w-full rounded-2xl border border-[#DED4C3] bg-white p-3.5 text-sm font-semibold text-[#082F40] outline-none transition focus:border-[#F39200] disabled:opacity-50"
                        >
                          {RESCUE_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>

                      {processingId === report._id && (
                        <p className="self-end pb-3 text-sm font-semibold text-[#718084]">
                          Updating...
                        </p>
                      )}
                    </div>
                  </div>

                </article>
              ))}
            </div>
          )}
        </section>

        {/* FOOTER NOTE */}
        <div className="mt-10 rounded-3xl bg-[#082F40] px-6 py-7 text-center text-white sm:px-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F8B84B]">
            PawsomeAdapt
          </p>
          <h3 className="mt-2 text-xl font-black">
            Every action can save a life.
          </h3>
          <p className="mt-2 text-sm text-[#C0D0D3]">
            Thank you for helping animals find safety, care and loving homes.
          </p>
        </div>

      </main>
    </div>
  );
}

export default AdminDashboard;
