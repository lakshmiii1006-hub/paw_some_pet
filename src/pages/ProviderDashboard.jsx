
import React, { useEffect, useState } from 'react';

const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://paw-some-pet.onrender.com'
).replace(/\/+$/, '');

const API_URL = `${API_BASE}/api/providers`;

function ProviderDashboard() {
  const [cases, setCases] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [activeTab, setActiveTab] = useState('active');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const token = sessionStorage.getItem('authToken');

  const fetchDashboard = async () => {
    setLoading(true);
    setError('');

    try {
      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [casesResponse, historyResponse] = await Promise.all([
        fetch(`${API_URL}/my-cases`, { headers }),
        fetch(`${API_URL}/my-history`, { headers })
      ]);

      const casesData = await casesResponse.json();
      const historyData = await historyResponse.json();

      if (!casesResponse.ok) {
        throw new Error(
          casesData.message || 'Could not load active rescue cases.'
        );
      }

      if (!historyResponse.ok) {
        throw new Error(
          historyData.message || 'Could not load rescue history.'
        );
      }

      setCases(casesData.cases || []);
      setHistory(historyData.history || []);
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setError('Please log in to access your provider dashboard.');
      setLoading(false);
      return;
    }

    fetchDashboard();
  }, []);

  const updateCaseStatus = async (caseId, status) => {
    setUpdatingId(caseId);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(
        `${API_URL}/cases/${caseId}/status`,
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
        throw new Error(data.message || 'Status update failed.');
      }

      setSuccess(data.message || 'Rescue status updated successfully.');

      await fetchDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Assigned':
        return 'bg-[#E8EEE5] text-[#36594A] border-[#D4E1D2]';
      case 'Rescue in Progress':
        return 'bg-[#F0E2D8] text-[#985B3E] border-[#E8CFC0]';
      case 'Rescued':
        return 'bg-[#E3EEE5] text-[#376B4D] border-[#CDE0D0]';
      default:
        return 'bg-[#F0F0EA] text-[#657268] border-[#E1E2D9]';
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center bg-[#F7F5EF]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#DCE6DC] border-t-[#36594A]" />
        <p className="mt-5 text-sm font-semibold text-[#647269]">
          Loading your rescue dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#263B32]">

      {/* HEADER */}
      <section className="relative overflow-hidden bg-[#263B32] px-5 pb-12 pt-12 text-white sm:px-8 sm:pb-14 sm:pt-16">
        <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-8 -top-16 h-72 w-72 rounded-full border border-white/10" />

        <div className="relative mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D6A17F]">
                PawsomeAdapt · Rescue Network
              </p>

              <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
                Provider Dashboard
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-[#D1DAD2] sm:text-base">
                Your work creates second chances. Manage your assigned
                rescue cases, track ongoing efforts, and review the
                animals you have helped.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchDashboard}
              className="inline-flex items-center justify-center gap-3 self-start rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20 sm:self-center"
            >
              <span className="text-lg">↻</span>
              Refresh Dashboard
            </button>
          </div>

          {/* STATS */}
          <div className="mt-11 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/[0.07] p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-[#D1DAD2]">
                  Active Rescue Cases
                </p>
                <span className="rounded-full bg-[#DCE6DC]/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#DCE6DC]">
                  Ongoing
                </span>
              </div>

              <h2 className="mt-5 text-5xl font-semibold tracking-tight text-white">
                {cases.length}
              </h2>

              <p className="mt-2 text-xs text-[#B8C8BC]">
                Rescue assignments currently with you
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/[0.07] p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-[#D1DAD2]">
                  Completed Rescues
                </p>
                <span className="rounded-full bg-[#D6A17F]/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#E9B99C]">
                  Completed
                </span>
              </div>

              <h2 className="mt-5 text-5xl font-semibold tracking-tight text-[#E9B99C]">
                {history.length}
              </h2>

              <p className="mt-2 text-xs text-[#B8C8BC]">
                Rescue cases successfully completed
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN */}
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">

        {/* FEEDBACK */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError('')}
              className="font-bold"
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 flex items-start justify-between gap-3 rounded-2xl border border-[#CDE0D0] bg-[#EAF2E9] p-4 text-sm font-semibold text-[#36594A]"
          >
            <span>{success}</span>
            <button
              type="button"
              onClick={() => setSuccess('')}
              className="font-bold"
              aria-label="Dismiss success message"
            >
              ×
            </button>
          </div>
        )}

        {/* SECTION INTRO */}
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#B87350]">
            Your rescue activity
          </p>

          <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#263B32] sm:text-3xl">
                Manage your assignments
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#78847A]">
                Stay updated on your ongoing rescue work and revisit
                the cases you have successfully completed.
              </p>
            </div>
          </div>
        </div>

        {/* TABS */}
        <div className="mb-8 flex gap-2 overflow-x-auto border-b border-[#E1E3D9]">
          <button
            type="button"
            onClick={() => setActiveTab('active')}
            className={`shrink-0 border-b-2 px-5 py-4 text-sm font-semibold transition ${
              activeTab === 'active'
                ? 'border-[#36594A] text-[#36594A]'
                : 'border-transparent text-[#8A948B] hover:text-[#36594A]'
            }`}
          >
            Active Cases
            <span className={`ml-2 rounded-full px-2.5 py-1 text-xs ${
              activeTab === 'active'
                ? 'bg-[#E2EAE0] text-[#36594A]'
                : 'bg-[#EBECE6] text-[#78847A]'
            }`}>
              {cases.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`shrink-0 border-b-2 px-5 py-4 text-sm font-semibold transition ${
              activeTab === 'history'
                ? 'border-[#36594A] text-[#36594A]'
                : 'border-transparent text-[#8A948B] hover:text-[#36594A]'
            }`}
          >
            Rescue History
            <span className={`ml-2 rounded-full px-2.5 py-1 text-xs ${
              activeTab === 'history'
                ? 'bg-[#E2EAE0] text-[#36594A]'
                : 'bg-[#EBECE6] text-[#78847A]'
            }`}>
              {history.length}
            </span>
          </button>
        </div>

        {/* ACTIVE CASES */}
        {activeTab === 'active' && (
          <div className="space-y-5">
            {cases.length === 0 ? (
              <div className="rounded-3xl border border-[#E5E5DA] bg-white px-6 py-16 text-center shadow-[0_8px_30px_rgba(38,59,50,0.03)]">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8EEE5] text-3xl font-light text-[#36594A]">
                  +
                </div>

                <h3 className="mt-5 text-xl font-bold text-[#263B32]">
                  No Active Rescue Cases
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#849087]">
                  New rescue assignments will appear here when they
                  are assigned to you.
                </p>
              </div>
            ) : (
              cases.map((rescueCase) => (
                <article
                  key={rescueCase._id}
                  className="overflow-hidden rounded-3xl border border-[#E5E5DA] bg-white shadow-[0_8px_30px_rgba(38,59,50,0.04)] transition hover:shadow-[0_12px_35px_rgba(38,59,50,0.08)]"
                >
                  <div className="grid md:grid-cols-[250px_1fr]">
                    {rescueCase.imageUrl ? (
                      <div className="h-56 overflow-hidden bg-[#E8EEE5] md:h-full md:min-h-[300px]">
                        <img
                          src={rescueCase.imageUrl}
                          alt="Reported animal"
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="flex min-h-[180px] items-center justify-center bg-[#E8EEE5] text-sm text-[#78847A] md:min-h-[300px]">
                        No animal image available
                      </div>
                    )}

                    <div className="p-5 sm:p-7">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#B87350]">
                          Case ID: {rescueCase.reportId}
                        </span>

                        <span className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${getStatusStyle(rescueCase.status)}`}>
                          {rescueCase.status}
                        </span>
                      </div>

                      <h3 className="mt-4 text-2xl font-bold tracking-tight text-[#263B32]">
                        {rescueCase.animalType}
                      </h3>

                      <p className="mt-3 text-sm leading-7 text-[#758078]">
                        {rescueCase.description}
                      </p>

                      <div className="mt-6 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl bg-[#F5F5EF] p-4">
                          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#929A90]">
                            Location
                          </p>
                          <p className="mt-2 text-sm font-medium leading-6 text-[#364B3F]">
                            {rescueCase.location?.address || 'Not available'}
                          </p>
                        </div>

                        <div className="rounded-2xl bg-[#F5F5EF] p-4">
                          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#929A90]">
                            Suggested urgency
                          </p>
                          <p className="mt-2 text-sm font-medium text-[#364B3F]">
                            {rescueCase.aiAnalysis?.suggestedUrgency || 'Not assessed'}
                          </p>
                        </div>
                      </div>

                      {/* CASE ACTIONS */}
                      <div className="mt-6 flex flex-wrap gap-3">
                        {rescueCase.status === 'Assigned' && (
                          <button
                            type="button"
                            onClick={() =>
                              updateCaseStatus(
                                rescueCase._id,
                                'Rescue in Progress'
                              )
                            }
                            disabled={updatingId === rescueCase._id}
                            className="rounded-full bg-[#36594A] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#263B32] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {updatingId === rescueCase._id
                              ? 'Updating...'
                              : 'Start Rescue'}
                          </button>
                        )}

                        {rescueCase.status === 'Rescue in Progress' && (
                          <button
                            type="button"
                            onClick={() =>
                              updateCaseStatus(
                                rescueCase._id,
                                'Rescued'
                              )
                            }
                            disabled={updatingId === rescueCase._id}
                            className="rounded-full bg-[#B87350] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#9D6041] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {updatingId === rescueCase._id
                              ? 'Updating...'
                              : 'Mark as Rescued'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* RESCUE HISTORY */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            {history.length === 0 ? (
              <div className="rounded-3xl border border-[#E5E5DA] bg-white px-6 py-16 text-center shadow-[0_8px_30px_rgba(38,59,50,0.03)]">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F0E2D8] text-2xl font-bold text-[#A66A4B]">
                  ✓
                </div>

                <h3 className="mt-5 text-xl font-bold text-[#263B32]">
                  No Completed Rescues Yet
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#849087]">
                  Your successfully completed rescue cases will
                  appear here.
                </p>
              </div>
            ) : (
              history.map((rescueCase) => (
                <article
                  key={rescueCase._id}
                  className="flex flex-col justify-between gap-5 rounded-3xl border border-[#E5E5DA] bg-white p-5 shadow-[0_5px_20px_rgba(38,59,50,0.03)] transition hover:shadow-md sm:flex-row sm:items-center sm:p-6"
                >
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B87350]">
                      Completed rescue
                    </p>

                    <h3 className="mt-2 text-lg font-bold text-[#263B32]">
                      {rescueCase.animalType} — {rescueCase.reportId}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-[#849087]">
                      {rescueCase.location?.address || 'Location not available'}
                    </p>
                  </div>

                  <span className="self-start rounded-full border border-[#CDE0D0] bg-[#EAF2E9] px-4 py-2 text-xs font-semibold text-[#36594A] sm:self-center">
                    {rescueCase.status}
                  </span>
                </article>
              ))
            )}
          </div>
        )}

        {/* FOOTER */}
        <div className="relative mt-12 overflow-hidden rounded-3xl bg-[#E8EEE5] px-6 py-8 sm:px-9 sm:py-9">
          <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full border border-[#36594A]/10" />

          <div className="relative">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#B87350]">
              Every rescue matters
            </p>

            <h3 className="mt-3 text-xl font-bold tracking-tight text-[#263B32] sm:text-2xl">
              Thank you for being someone's second chance.
            </h3>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#68786C]">
              Your time, care and dedication help vulnerable animals
              find safety, treatment and the chance to experience a
              better life.
            </p>
          </div>
        </div>

      </main>
    </div>
  );
}

export default ProviderDashboard;
