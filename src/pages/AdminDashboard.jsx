
import React, { useCallback, useEffect, useState } from 'react';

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
  'Rejected',
];

const COLORS = {
  background: '#F7F5EF',
  forest: '#36594A',
  deep: '#263B32',
  terracotta: '#B87350',
  sage: '#E8EEE5',
  peach: '#F0E2D8',
  muted: '#777D73',
};

const STATUS_STYLES = {
  'Pending Review': 'bg-amber-50 text-amber-800 border-amber-200',
  'Awaiting Assignment': 'bg-orange-50 text-orange-800 border-orange-200',
  Assigned: 'bg-blue-50 text-blue-800 border-blue-200',
  'Rescue in Progress': 'bg-purple-50 text-purple-800 border-purple-200',
  Rescued: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Closed: 'bg-stone-100 text-stone-700 border-stone-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
  Approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Verified: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold ${
        STATUS_STYLES[status] ||
        'border-stone-200 bg-stone-100 text-stone-700'
      }`}
    >
      {status || 'Unknown'}
    </span>
  );
}

function SectionHeading({ eyebrow, title, description, count }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#B87350]">
          {eyebrow}
        </p>
        <h2 className="text-2xl font-bold tracking-tight text-[#263B32] sm:text-3xl">
          {title}
        </h2>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#777D73]">
            {description}
          </p>
        )}
      </div>

      {count !== undefined && (
        <span className="rounded-full bg-[#E8EEE5] px-4 py-2 text-sm font-bold text-[#36594A]">
          {count} {count === 1 ? 'item' : 'items'}
        </span>
      )}
    </div>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#D8DED4] bg-[#FBFAF7] px-6 py-12 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8EEE5] text-xl text-[#36594A]">
        ✓
      </div>
      <h3 className="text-base font-bold text-[#263B32]">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#777D73]">
        {description}
      </p>
    </div>
  );
}

function Message({ children, type = 'success' }) {
  if (!children) return null;

  const styles =
    type === 'error'
      ? 'border-red-200 bg-red-50 text-red-700'
      : 'border-[#D5E2D3] bg-[#E8EEE5] text-[#36594A]';

  return (
    <div className={`mb-5 rounded-xl border px-4 py-3 text-sm ${styles}`}>
      {children}
    </div>
  );
}

function InfoItem({ label, value }) {
  if (!value && value !== 0) return null;

  return (
    <div className="min-w-0">
      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#92958C]">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-medium text-[#39483D]">
        {value}
      </p>
    </div>
  );
}

function formatDate(value) {
  if (!value) return 'Date unavailable';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'Date unavailable';

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function AdminDashboard() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [providers, setProviders] = useState([]);
  const [reports, setReports] = useState([]);
  const [verifiedProviders, setVerifiedProviders] = useState([]);
  const [verifiedProvidersLoading, setVerifiedProvidersLoading] =
    useState(false);
  const [verifiedProvidersError, setVerifiedProvidersError] = useState('');

  const [rescueLoading, setRescueLoading] = useState(true);
  const [rescueError, setRescueError] = useState('');
  const [rescueMessage, setRescueMessage] = useState('');

  const [processingId, setProcessingId] = useState('');
  const [recommendations, setRecommendations] = useState({});
  const [recommendationLoading, setRecommendationLoading] = useState('');
  const [adminNotes, setAdminNotes] = useState({});

  const [deletingReportId, setDeletingReportId] = useState('');

  const getToken = () => sessionStorage.getItem('adminToken');

  const adminFetch = async (url, options = {}) => {
    const token = getToken();

    if (!token) {
      throw new Error('Admin authentication is missing. Please log in again.');
    }

    const response = await fetch(`${API_URL}${url}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong.');
    }

    return data;
  };

  // PET APPROVALS
  const fetchPendingPets = useCallback(async () => {
    try {
      setError('');
      const data = await adminFetch('/admin/pets/pending');
      setPets(Array.isArray(data) ? data : data.pets || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleReview = async (petId, action) => {
    try {
      setProcessingId(petId);
      setMessage('');
      setError('');

      await adminFetch(`/admin/pets/${petId}/${action}`, {
        method: 'PATCH',
      });

      setPets((previous) => previous.filter((pet) => pet._id !== petId));

      setMessage(
        action === 'approve'
          ? 'Pet listing approved successfully.'
          : 'Pet listing rejected successfully.'
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessingId('');
    }
  };

  // RESCUE DATA
  const fetchRescueData = useCallback(async () => {
    try {
      setRescueError('');

      const [providerData, reportData, verifiedData] = await Promise.all([
        adminFetch('/admin/providers/pending'),
        adminFetch('/admin/rescue/reports'),
        adminFetch('/admin/providers/verified'),
      ]);

      setProviders(
        Array.isArray(providerData)
          ? providerData
          : providerData.providers || []
      );

      setReports(
        Array.isArray(reportData) ? reportData : reportData.reports || []
      );

      setVerifiedProviders(
        Array.isArray(verifiedData)
          ? verifiedData
          : verifiedData.providers || []
      );
    } catch (err) {
      setRescueError(err.message);
    } finally {
      setRescueLoading(false);
      setVerifiedProvidersLoading(false);
    }
  }, []);

  const fetchVerifiedProviders = async () => {
    try {
      setVerifiedProvidersLoading(true);
      setVerifiedProvidersError('');

      const data = await adminFetch('/admin/providers/verified');

      setVerifiedProviders(
        Array.isArray(data) ? data : data.providers || []
      );
    } catch (err) {
      setVerifiedProvidersError(err.message);
    } finally {
      setVerifiedProvidersLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingPets();
    fetchRescueData();
  }, [fetchPendingPets, fetchRescueData]);

  // PROVIDER VERIFICATION
  const handleProviderReview = async (providerId, action) => {
    try {
      setProcessingId(providerId);
      setRescueMessage('');
      setRescueError('');

      await adminFetch(`/admin/providers/${providerId}/${action}`, {
        method: 'PATCH',
      });

      setProviders((previous) =>
        previous.filter((provider) => provider._id !== providerId)
      );

      setRescueMessage(
        action === 'verify'
          ? 'Provider verified successfully.'
          : 'Provider application rejected.'
      );

      if (action === 'verify') {
        await fetchVerifiedProviders();
      }
    } catch (err) {
      setRescueError(err.message);
    } finally {
      setProcessingId('');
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
        [reportId]: data,
      }));
    } catch (err) {
      setRescueError(err.message);
    } finally {
      setRecommendationLoading('');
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
        body: JSON.stringify({ providerId }),
      });

      setRescueMessage('Rescue provider assigned successfully.');

      setRecommendations((previous) => {
        const updated = { ...previous };
        delete updated[reportId];
        return updated;
      });

      await fetchRescueData();
    } catch (err) {
      setRescueError(err.message);
    } finally {
      setProcessingId('');
    }
  };


// DELETE RESCUE REPORT
const handleDeleteReport = async (report) => {
  const confirmed = window.confirm(
    `Are you sure you want to permanently delete rescue report ${
      report.reportId || report._id
    }?\n\nThis action cannot be undone.`
  );

  if (!confirmed) return;

  try {
    setDeletingReportId(report._id);
    setRescueMessage('');
    setRescueError('');

    const data = await adminFetch(`/admin/rescue/${report._id}`, {
      method: 'DELETE',
    });

    setReports((previous) =>
      previous.filter((item) => item._id !== report._id)
    );

    setRecommendations((previous) => {
      const updated = { ...previous };
      delete updated[report._id];
      return updated;
    });

    setAdminNotes((previous) => {
      const updated = { ...previous };
      delete updated[report._id];
      return updated;
    });

    setRescueMessage(
      data.imageDeleted
        ? 'Rescue report and its image deleted successfully.'
        : 'Rescue report deleted. The Cloudinary image may need manual cleanup.'
    );
  } catch (err) {
    setRescueError(err.message);
  } finally {
    setDeletingReportId('');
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
          adminNotes: adminNotes[reportId] || '',
        }),
      });

      setRescueMessage('Rescue report status updated successfully.');
      await fetchRescueData();
    } catch (err) {
      setRescueError(err.message);
    } finally {
      setProcessingId('');
    }
  };

  const refreshAll = async () => {
    setLoading(true);
    setRescueLoading(true);

    await Promise.all([fetchPendingPets(), fetchRescueData()]);
  };

  const stats = [
    {
      label: 'Pending Pet Approvals',
      value: pets.length,
      detail: 'Listings awaiting review',
      icon: '01',
      background: 'bg-[#E8EEE5]',
    },
    {
      label: 'Provider Applications',
      value: providers.length,
      detail: 'Applications to verify',
      icon: '02',
      background: 'bg-[#F0E2D8]',
    },
    {
      label: 'Rescue Reports',
      value: reports.length,
      detail: 'Reports in the system',
      icon: '03',
      background: 'bg-[#E8EDEB]',
    },
    {
      label: 'Verified Providers',
      value: verifiedProviders.length,
      detail: 'Approved rescue partners',
      icon: '04',
      background: 'bg-[#F4EBDD]',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#263B32]">
      {/* HERO */}
      <section className="px-4 pb-8 pt-8 sm:px-6 lg:px-10">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[30px] bg-[#263B32] px-6 py-10 shadow-xl sm:px-10 sm:py-14 lg:px-14">
          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-8 -top-16 h-56 w-56 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-[#36594A]/60 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#DCE6DC]">
                <span className="h-2 w-2 rounded-full bg-[#B87350]" />
                PawsomeAdapt Administration
              </div>

              <h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                Manage with
                <span className="block text-[#D7B69E]">purpose.</span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
                Oversee pet listings, verify rescue partners and coordinate
                animal welfare reports from one central workspace.
              </p>
            </div>

            <button
              type="button"
              onClick={refreshAll}
              disabled={loading || rescueLoading}
              className="inline-flex shrink-0 items-center justify-center gap-3 rounded-xl bg-[#F7F5EF] px-6 py-3.5 text-sm font-bold text-[#263B32] transition hover:bg-[#E8EEE5] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="text-lg">↻</span>
              {loading || rescueLoading ? 'Refreshing...' : 'Refresh dashboard'}
            </button>
          </div>

          <div className="relative mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/15 pt-6 text-xs text-white/55">
            <span>Pet listing moderation</span>
            <span>Rescue coordination</span>
            <span>Provider verification</span>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl space-y-12 px-4 pb-16 sm:px-6 lg:px-10">
        {/* STATS */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B87350]">
                Overview
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#263B32]">
                Dashboard summary
              </h2>
            </div>
            <span className="text-xs text-[#92958C]">
              Current system activity
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.background} text-xs font-bold text-[#36594A]`}
                  >
                    {stat.icon}
                  </div>
                  <span className="text-3xl font-bold tabular-nums text-[#263B32]">
                    {stat.value}
                  </span>
                </div>
                <h3 className="mt-5 text-sm font-bold text-[#263B32]">
                  {stat.label}
                </h3>
                <p className="mt-1 text-xs text-[#92958C]">{stat.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* PET APPROVALS */}
        <section id="pet-approvals">
          <SectionHeading
            eyebrow="01 / Listing moderation"
            title="Pending pet approvals"
            description="Review adoption and rehoming listings before they become visible to the community."
            count={pets.length}
          />

          <Message>{message}</Message>
          <Message type="error">{error}</Message>

          {loading ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-80 animate-pulse rounded-2xl bg-[#E9E7DF]"
                />
              ))}
            </div>
          ) : pets.length === 0 ? (
            <EmptyState
              title="All caught up"
              description="There are no pet listings waiting for approval right now."
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {pets.map((pet) => (
                <article
                  key={pet._id}
                  className="overflow-hidden rounded-2xl border border-[#E7E5DC] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative h-56 bg-[#E8EEE5]">
                    {pet.image ? (
                      <img
                        src={pet.image}
                        alt={pet.name || 'Pet'}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-[#777D73]">
                        No image available
                      </div>
                    )}

                    <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#36594A]">
                      {pet.listingType || 'Adoption'}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-bold text-[#263B32]">
                          {pet.name}
                        </h3>
                        <p className="mt-1 text-xs text-[#92958C]">
                          {pet.breed || pet.type || 'Pet listing'}
                        </p>
                      </div>
                      <StatusBadge status="Pending Review" />
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-[#F7F5EF] p-4">
                      <InfoItem label="Type" value={pet.type} />
                      <InfoItem label="Age" value={pet.age} />
                      <InfoItem label="Gender" value={pet.gender} />
                      <InfoItem label="Breed" value={pet.breed} />
                    </div>

                    <p className="mt-4 line-clamp-3 text-sm leading-6 text-[#777D73]">
                      {pet.description || 'No description provided.'}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        disabled={processingId === pet._id}
                        onClick={() => handleReview(pet._id, 'reject')}
                        className="rounded-xl border border-[#E8D4CA] px-4 py-3 text-xs font-bold text-[#A75D45] transition hover:bg-[#F0E2D8] disabled:opacity-50"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        disabled={processingId === pet._id}
                        onClick={() => handleReview(pet._id, 'approve')}
                        className="rounded-xl bg-[#36594A] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#263B32] disabled:opacity-50"
                      >
                        {processingId === pet._id ? 'Processing...' : 'Approve'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <div className="h-px bg-[#E4E2D9]" />

        {/* PROVIDER APPLICATIONS */}
        <section id="provider-applications">
          <SectionHeading
            eyebrow="02 / Partner management"
            title="Provider applications"
            description="Verify rescue organisations and individual providers before they can receive assigned cases."
            count={providers.length}
          />

          <Message>{rescueMessage}</Message>
          <Message type="error">{rescueError}</Message>

          {rescueLoading ? (
            <div className="grid gap-5 md:grid-cols-2">
              {[1, 2].map((item) => (
                <div
                  key={item}
                  className="h-64 animate-pulse rounded-2xl bg-[#E9E7DF]"
                />
              ))}
            </div>
          ) : providers.length === 0 ? (
            <EmptyState
              title="No pending applications"
              description="New rescue provider applications will appear here for admin verification."
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {providers.map((provider) => (
                <article
                  key={provider._id}
                  className="rounded-2xl border border-[#E7E5DC] bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#B87350]">
                        Provider application
                      </p>
                      <h3 className="mt-2 text-xl font-bold text-[#263B32]">
                        {provider.organizationName ||
                          provider.contactPerson ||
                          'Rescue provider'}
                      </h3>
                      <p className="mt-1 text-xs text-[#92958C]">
                        {provider.providerType || 'Provider'}
                      </p>
                    </div>
                    <StatusBadge status="Pending Review" />
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#EEECE5] pt-5 sm:grid-cols-2">
                    <InfoItem
                      label="Contact person"
                      value={provider.contactPerson}
                    />
                    <InfoItem label="Phone" value={provider.phoneNumber} />
                    <InfoItem label="Email" value={provider.email} />
                    <InfoItem
                      label="Service radius"
                      value={
                        provider.serviceRadius
                          ? `${provider.serviceRadius} km`
                          : null
                      }
                    />
                    <div className="sm:col-span-2">
                      <InfoItem
                        label="Address"
                        value={provider.address}
                      />
                    </div>
                  </div>

                  {provider.description && (
                    <p className="mt-5 rounded-xl bg-[#F7F5EF] p-4 text-sm leading-6 text-[#777D73]">
                      {provider.description}
                    </p>
                  )}

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={processingId === provider._id}
                      onClick={() =>
                        handleProviderReview(provider._id, 'reject')
                      }
                      className="rounded-xl border border-[#E8D4CA] px-4 py-3 text-xs font-bold text-[#A75D45] transition hover:bg-[#F0E2D8] disabled:opacity-50"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      disabled={processingId === provider._id}
                      onClick={() =>
                        handleProviderReview(provider._id, 'verify')
                      }
                      className="rounded-xl bg-[#36594A] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#263B32] disabled:opacity-50"
                    >
                      {processingId === provider._id
                        ? 'Processing...'
                        : 'Verify provider'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <div className="h-px bg-[#E4E2D9]" />

        {/* VERIFIED PROVIDERS */}
        <section id="verified-providers">
          <SectionHeading
            eyebrow="03 / Verified network"
            title="Verified providers"
            description="Rescue partners who have passed the verification process."
            count={verifiedProviders.length}
          />

          <div className="mb-5 flex justify-end">
            <button
              type="button"
              onClick={fetchVerifiedProviders}
              disabled={verifiedProvidersLoading}
              className="rounded-xl border border-[#D8DED4] bg-white px-4 py-2.5 text-xs font-bold text-[#36594A] transition hover:bg-[#E8EEE5] disabled:opacity-50"
            >
              {verifiedProvidersLoading ? 'Loading...' : 'Refresh providers'}
            </button>
          </div>

          <Message type="error">{verifiedProvidersError}</Message>

          {verifiedProvidersLoading && verifiedProviders.length === 0 ? (
            <div className="h-40 animate-pulse rounded-2xl bg-[#E9E7DF]" />
          ) : verifiedProviders.length === 0 ? (
            <EmptyState
              title="No verified providers yet"
              description="Once applications are approved, verified rescue partners will be listed here."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {verifiedProviders.map((provider) => (
                <article
                  key={provider._id}
                  className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8EEE5] text-sm font-bold text-[#36594A]">
                      {(
                        provider.organizationName ||
                        provider.contactPerson ||
                        'P'
                      )
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                    <StatusBadge status="Verified" />
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-[#263B32]">
                    {provider.organizationName ||
                      provider.contactPerson ||
                      'Rescue provider'}
                  </h3>

                  <p className="mt-1 text-xs text-[#92958C]">
                    {provider.providerType || 'Provider'}
                  </p>

                  <div className="mt-5 space-y-4 border-t border-[#EEECE5] pt-5">
                    <InfoItem
                      label="Contact person"
                      value={provider.contactPerson}
                    />
                    <InfoItem label="Phone" value={provider.phoneNumber} />
                    <InfoItem label="Email" value={provider.email} />
                    <InfoItem label="Address" value={provider.address} />
                    <InfoItem
                      label="Availability"
                      value={provider.availability || 'Registered provider'}
                    />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <div className="h-px bg-[#E4E2D9]" />

        {/* RESCUE REPORTS */}
        <section id="rescue-reports">
          <SectionHeading
            eyebrow="04 / Animal welfare operations"
            title="Rescue reports"
            description="Review reported cases, inspect AI-assisted observations, find suitable providers and manage rescue progress."
            count={reports.length}
          />

          <Message>{rescueMessage}</Message>
          <Message type="error">{rescueError}</Message>

          {rescueLoading ? (
            <div className="space-y-5">
              {[1, 2].map((item) => (
                <div
                  key={item}
                  className="h-96 animate-pulse rounded-2xl bg-[#E9E7DF]"
                />
              ))}
            </div>
          ) : reports.length === 0 ? (
            <EmptyState
              title="No rescue reports"
              description="Submitted animal rescue reports will appear here for review and coordination."
            />
          ) : (
            <div className="space-y-6">
              {reports.map((report) => {
                const reportId = report._id;
                const recommendationData = recommendations[reportId];

                const suggestedProviders = Array.isArray(
  recommendationData?.recommendations
)
  ? recommendationData.recommendations
  : [];

                return (
                  <article
                    key={reportId}
                    className="overflow-hidden rounded-2xl border border-[#E7E5DC] bg-white shadow-sm"
                  >
                    {/* REPORT HEADER */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEECE5] bg-[#FBFAF7] px-5 py-5 sm:px-7">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B87350]">
                          Rescue case
                        </p>
                        <h3 className="mt-1 text-lg font-bold text-[#263B32]">
                          {report.reportId || report._id}
                        </h3>
                        <p className="mt-1 text-xs text-[#92958C]">
                          Submitted {formatDate(report.createdAt)}
                        </p>
                      </div>
                     
<div className="flex flex-wrap items-center gap-3">
  <StatusBadge status={report.status} />

  <button
    type="button"
    onClick={() => handleDeleteReport(report)}
    disabled={
      deletingReportId === reportId ||
      processingId === reportId
    }
    className="rounded-xl border border-red-200 bg-white px-4 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
  >
    {deletingReportId === reportId
      ? 'Deleting...'
      : 'Delete report'}
  </button>
</div>

                    </div>

                    <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[260px_1fr]">
                      {/* REPORT IMAGE */}
                      <div>
                        <div className="h-56 overflow-hidden rounded-2xl bg-[#E8EEE5] lg:h-64">
                          {report.photo || report.image ? (
                            <img
                              src={report.photo || report.image}
                              alt="Reported animal"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-sm text-[#777D73]">
                              No report image
                            </div>
                          )}
                        </div>

                        <div className="mt-4 rounded-xl bg-[#F7F5EF] p-4">
                          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#92958C]">
                            Animal type
                          </p>
                          <p className="mt-1 font-bold text-[#263B32]">
                            {report.animalType || 'Not specified'}
                          </p>
                        </div>
                      </div>

                      {/* REPORT DETAILS */}
                      <div className="min-w-0">
                        <div className="grid gap-5 sm:grid-cols-2">
                          <InfoItem
                            label="Reporter"
                            value={report.reporterName}
                          />
                          <InfoItem
                            label="Phone number"
                            value={report.phoneNumber}
                          />
                          <InfoItem
                            label="Location"
                            value={
                              report.location?.address ||
                              report.address ||
                              'Not provided'
                            }
                          />
                          <InfoItem
                            label="Submitted"
                            value={formatDate(report.createdAt)}
                          />
                        </div>

                        <div className="mt-6">
                          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#92958C]">
                            Report description
                          </p>
                          <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#687269]">
                            {report.description || 'No description provided.'}
                          </p>
                        </div>

                        {/* AI OBSERVATIONS */}
                        {report.aiAnalysis && (
                          <div className="mt-6 rounded-2xl border border-[#E2E8DE] bg-[#F5F8F2] p-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#36594A]">
                                  AI-assisted assessment
                                </p>
                                <h4 className="mt-1 font-bold text-[#263B32]">
                                  Photo observations
                                </h4>
                              </div>

                              {report.aiAnalysis.suggestedUrgency && (
                                <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#A75D45]">
                                  {report.aiAnalysis.suggestedUrgency} urgency
                                </span>
                              )}
                            </div>

                            {report.aiAnalysis.possibleIssue && (
                              <p className="mt-4 text-sm leading-6 text-[#39483D]">
                                <strong>Possible issue:</strong>{' '}
                                {report.aiAnalysis.possibleIssue}
                              </p>
                            )}

                            {report.aiAnalysis.visibleObservations && (
                              <p className="mt-3 text-sm leading-6 text-[#687269]">
                                <strong>Observations:</strong>{' '}
                                {Array.isArray(
                                  report.aiAnalysis.visibleObservations
                                )
                                  ? report.aiAnalysis.visibleObservations.join(
                                      ', '
                                    )
                                  : report.aiAnalysis.visibleObservations}
                              </p>
                            )}

                            {report.aiAnalysis.disclaimer && (
                              <p className="mt-4 border-t border-[#E2E8DE] pt-3 text-[11px] leading-5 text-[#92958C]">
                                {report.aiAnalysis.disclaimer}
                              </p>
                            )}
                          </div>
                        )}

                        {/* ASSIGNED PROVIDER */}
                        {report.assignedProvider && (
                          <div className="mt-5 rounded-2xl border border-[#D5E2D3] bg-[#E8EEE5] p-5">
                            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#36594A]">
                              Assigned rescue provider
                            </p>
                            <h4 className="mt-2 font-bold text-[#263B32]">
                              {report.assignedProvider.organizationName ||
                                report.assignedProvider.contactPerson ||
                                report.assignedProvider.name ||
                                'Provider assigned'}
                            </h4>
                            {report.assignedProvider.phoneNumber && (
                              <p className="mt-1 text-xs text-[#687269]">
                                {report.assignedProvider.phoneNumber}
                              </p>
                            )}
                          </div>
                        )}

                        {/* RECOMMENDATIONS */}
                        <div className="mt-6">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <h4 className="font-bold text-[#263B32]">
                                Provider recommendations
                              </h4>
                              <p className="mt-1 text-xs text-[#92958C]">
                                Find nearby verified providers for this case.
                              </p>
                            </div>

                            <button
                              type="button"
                              disabled={
                                recommendationLoading === reportId ||
                                processingId === reportId
                              }
                              onClick={() => fetchRecommendations(reportId)}
                              className="rounded-xl bg-[#36594A] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#263B32] disabled:opacity-50"
                            >
                              {recommendationLoading === reportId
                                ? 'Finding providers...'
                                : 'Find providers'}
                            </button>
                          </div>

                          {recommendationData && (
                            <div className="mt-4 space-y-3">
                              {recommendationData.gpsAvailable === false && (
                                <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                                  GPS coordinates are not available for this
                                  report. Provider recommendations may be
                                  limited.
                                </p>
                              )}

                              {suggestedProviders.length === 0 ? (
                                <p className="rounded-xl bg-[#F7F5EF] p-4 text-sm text-[#777D73]">
                                  No suitable provider recommendations are
                                  currently available.
                                </p>
                              ) : (
                               
suggestedProviders.map((item) => {
  const provider = item.provider;
  const providerId = provider?._id;

  if (!providerId) return null;

  return (
    <div
      key={providerId}
      className="flex flex-col justify-between gap-4 rounded-xl border border-[#E7E5DC] p-4 sm:flex-row sm:items-center"
    >
      <div className="min-w-0">
        <h5 className="font-bold text-[#263B32]">
          {provider.organizationName ||
            provider.contactPerson ||
            provider.name ||
            'Rescue provider'}
        </h5>

        <p className="mt-1 text-xs text-[#777D73]">
          {provider.providerType || 'Verified provider'}
        </p>

        {provider.phoneNumber && (
          <p className="mt-1 text-xs text-[#777D73]">
            {provider.phoneNumber}
          </p>
        )}

        {typeof item.distance === 'number' && (
          <p className="mt-2 text-xs font-semibold text-[#36594A]">
            {item.distance.toFixed(1)} km away
          </p>
        )}

        {item.distance === null && (
          <p className="mt-2 text-xs text-[#92958C]">
            Distance unavailable
          </p>
        )}
      </div>

      <button
        type="button"
        disabled={processingId === reportId}
        onClick={() =>
          handleAssignProvider(reportId, providerId)
        }
        className="shrink-0 rounded-xl border border-[#36594A] px-4 py-2.5 text-xs font-bold text-[#36594A] transition hover:bg-[#E8EEE5] disabled:opacity-50"
      >
        {processingId === reportId
          ? 'Assigning...'
          : 'Assign provider'}
      </button>
    </div>
  );
})

                              )}
                            </div>
                          )}
                        </div>

                        {/* ADMIN STATUS CONTROL */}
                        <div className="mt-7 border-t border-[#EEECE5] pt-6">
                          <h4 className="font-bold text-[#263B32]">
                            Manage rescue progress
                          </h4>
                          <p className="mt-1 text-xs text-[#92958C]">
                            Add an internal note and update the current case
                            status.
                          </p>

                          <div className="mt-4">
                            <label
                              htmlFor={`admin-note-${reportId}`}
                              className="mb-2 block text-xs font-bold text-[#687269]"
                            >
                              Admin notes
                            </label>
                            <textarea
                              id={`admin-note-${reportId}`}
                              rows={3}
                              value={adminNotes[reportId] || ''}
                              onChange={(event) =>
                                setAdminNotes((previous) => ({
                                  ...previous,
                                  [reportId]: event.target.value,
                                }))
                              }
                              placeholder="Add any important update or instructions..."
                              className="w-full resize-y rounded-xl border border-[#E2E1D9] bg-[#FBFAF7] px-4 py-3 text-sm text-[#263B32] outline-none transition placeholder:text-[#A4A69E] focus:border-[#36594A] focus:ring-2 focus:ring-[#36594A]/10"
                            />
                          </div>

                          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                            <div className="flex-1">
                              <label
                                htmlFor={`status-${reportId}`}
                                className="mb-2 block text-xs font-bold text-[#687269]"
                              >
                                Update status
                              </label>

                              <select
                                id={`status-${reportId}`}
                                value={report.status || 'Pending Review'}
                                onChange={(event) =>
                                  handleStatusUpdate(
                                    reportId,
                                    event.target.value
                                  )
                                }
                                disabled={processingId === reportId}
                                className="w-full rounded-xl border border-[#E2E1D9] bg-[#FBFAF7] px-4 py-3 text-sm font-medium text-[#263B32] outline-none focus:border-[#36594A] focus:ring-2 focus:ring-[#36594A]/10 disabled:opacity-50"
                              >
                                {RESCUE_STATUSES.map((status) => (
                                  <option key={status} value={status}>
                                    {status}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {processingId === reportId && (
                              <span className="pb-3 text-xs text-[#92958C]">
                                Updating...
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* FOOTER */}
        <footer className="border-t border-[#E4E2D9] pt-7 text-center">
          <p className="text-xs font-semibold tracking-wide text-[#36594A]">
            PAWSOMEADAPT ADMINISTRATION
          </p>
          <p className="mt-2 text-[11px] text-[#92958C]">
            Helping every animal find care, safety and a home.
          </p>
        </footer>
      </main>
    </div>
  );
}

export default AdminDashboard;
