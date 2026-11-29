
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
        return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Rescue in Progress':
        return 'bg-orange-50 text-orange-700 border-orange-100';
      case 'Rescued':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      default:
        return 'bg-[#EEF2EF] text-[#52645A] border-[#DCE5DF]';
    }
  };

  if (loading) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center bg-[#FFF8EA]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#DCE5E3] border-t-[#0C514E]" />
        <p className="mt-5 text-sm font-semibold text-[#52636A]">
          Loading your rescue dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF8EA] text-[#082F40]">

      {/* PAGE HEADER */}
      <section className="bg-[#082F40] px-5 pb-12 pt-12 text-white sm:px-8 sm:pt-16">
        <div className="mx-auto max-w-6xl">

          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F8B84B]">
                PawsomeAdapt Rescue Network
              </p>

              <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                Provider Dashboard
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-[#B9CDD1]">
                Every assignment is an opportunity to make a difference.
                Manage your rescue cases and help animals find safety.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchDashboard}
              className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-[#F39200] px-6 py-3.5 text-sm font-bold text-[#082F40] transition hover:bg-[#FFAD28] sm:self-center"
            >
              <span>↻</span>
              Refresh Dashboard
            </button>

          </div>

          {/* DASHBOARD STATS */}
          <div className="mt-10 grid gap-4 sm:grid-cols-2">

            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[#B9CDD1]">
                  Active Rescue Cases
                </p>
                <span className="rounded-xl bg-[#0C514E] px-3 py-2 text-xs font-bold text-white">
                  ACTIVE
                </span>
              </div>

              <h2 className="mt-4 text-4xl font-black text-white">
                {cases.length}
              </h2>

              <p className="mt-2 text-xs text-[#B9CDD1]">
                Cases assigned to you
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[#B9CDD1]">
                  Completed Rescues
                </p>
                <span className="rounded-xl bg-[#F39200]/20 px-3 py-2 text-xs font-bold text-[#F8B84B]">
                  COMPLETED
                </span>
              </div>

              <h2 className="mt-4 text-4xl font-black text-[#F8B84B]">
                {history.length}
              </h2>

              <p className="mt-2 text-xs text-[#B9CDD1]">
                Animals helped through your work
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12">

        {/* FEEDBACK MESSAGES */}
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
            className="mb-5 flex items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800"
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

        {/* SECTION HEADING */}
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C27816]">
            Your rescue activity
          </p>

          <h2 className="mt-2 text-2xl font-black text-[#082F40] sm:text-3xl">
            Manage your assignments
          </h2>

          <p className="mt-2 text-sm text-[#718084]">
            Track ongoing rescue work and review the cases you have completed.
          </p>
        </div>

        {/* TABS */}
        <div className="mb-7 flex gap-2 overflow-x-auto border-b border-[#E4DDCF]">

          <button
            type="button"
            onClick={() => setActiveTab('active')}
            className={`shrink-0 border-b-[3px] px-5 py-4 text-sm font-bold transition ${
              activeTab === 'active'
                ? 'border-[#F39200] text-[#082F40]'
                : 'border-transparent text-[#829087] hover:text-[#082F40]'
            }`}
          >
            Active Cases
            <span className="ml-2 rounded-full bg-[#E8EFEC] px-2.5 py-1 text-xs">
              {cases.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`shrink-0 border-b-[3px] px-5 py-4 text-sm font-bold transition ${
              activeTab === 'history'
                ? 'border-[#F39200] text-[#082F40]'
                : 'border-transparent text-[#829087] hover:text-[#082F40]'
            }`}
          >
            Rescue History
            <span className="ml-2 rounded-full bg-[#E8EFEC] px-2.5 py-1 text-xs">
              {history.length}
            </span>
          </button>

        </div>

        {/* ACTIVE CASES */}
        {activeTab === 'active' && (
          <div className="space-y-5">

            {cases.length === 0 ? (
              <div className="rounded-3xl border border-[#E5DED0] bg-white px-6 py-16 text-center shadow-sm">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8EFEC] text-2xl text-[#0C514E]">
                  +
                </div>

                <h3 className="mt-5 text-xl font-black text-[#082F40]">
                  No Active Rescue Cases
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#718084]">
                  New rescue assignments will appear here when they are assigned to you.
                </p>

              </div>
            ) : (
              cases.map((rescueCase) => (
                <article
                  key={rescueCase._id}
                  className="overflow-hidden rounded-3xl border border-[#E7DFD1] bg-white shadow-sm transition hover:shadow-md"
                >

                  <div className="grid md:grid-cols-[220px_1fr]">

                    {rescueCase.imageUrl ? (
                      <div className="h-56 overflow-hidden bg-[#F0EBDD] md:h-full md:min-h-[280px]">
                        <img
                          src={rescueCase.imageUrl}
                          alt="Reported animal"
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex min-h-[180px] items-center justify-center bg-[#F0EBDD] text-sm text-[#718084]">
                        No animal image available
                      </div>
                    )}

                    <div className="p-5 sm:p-7">

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#C27816]">
                          Case ID: {rescueCase.reportId}
                        </span>

                        <span
                          className={`rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusStyle(rescueCase.status)}`}
                        >
                          {rescueCase.status}
                        </span>
                      </div>

                      <h3 className="mt-4 text-2xl font-black text-[#082F40]">
                        {rescueCase.animalType}
                      </h3>

                      <p className="mt-3 text-sm leading-7 text-[#657579]">
                        {rescueCase.description}
                      </p>

                      <div className="mt-5 grid gap-4 sm:grid-cols-2">

                        <div className="rounded-xl bg-[#F7F5EF] p-4">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#899595]">
                            Location
                          </p>
                          <p className="mt-2 text-sm font-semibold leading-6 text-[#082F40]">
                            {rescueCase.location?.address || 'Not available'}
                          </p>
                        </div>

                        <div className="rounded-xl bg-[#F7F5EF] p-4">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#899595]">
                            Suggested urgency
                          </p>
                          <p className="mt-2 text-sm font-semibold text-[#082F40]">
                            {rescueCase.aiAnalysis?.suggestedUrgency || 'Not assessed'}
                          </p>
                        </div>

                      </div>

                      {/* ACTIONS */}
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
                            className="rounded-full bg-[#0C514E] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#083D3B] disabled:cursor-not-allowed disabled:opacity-50"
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
                            className="rounded-full bg-[#F39200] px-6 py-3 text-sm font-bold text-[#082F40] transition hover:bg-[#FFAD28] disabled:cursor-not-allowed disabled:opacity-50"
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

        {/* COMPLETED HISTORY */}
        {activeTab === 'history' && (
          <div className="space-y-4">

            {history.length === 0 ? (
              <div className="rounded-3xl border border-[#E5DED0] bg-white px-6 py-16 text-center shadow-sm">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FCE8C5] text-2xl font-black text-[#A85B00]">
                  ✓
                </div>

                <h3 className="mt-5 text-xl font-black text-[#082F40]">
                  No Completed Rescues Yet
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#718084]">
                  Your successfully completed rescue cases will appear here.
                </p>

              </div>
            ) : (
              history.map((rescueCase) => (
                <article
                  key={rescueCase._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E7DFD1] bg-white p-5 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center sm:p-6"
                >

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#C27816]">
                      Completed rescue
                    </p>

                    <h3 className="mt-2 text-lg font-black text-[#082F40]">
                      {rescueCase.animalType} — {rescueCase.reportId}
                    </h3>

                    <p className="mt-2 text-sm text-[#718084]">
                      {rescueCase.location?.address || 'Location not available'}
                    </p>
                  </div>

                  <span className="self-start rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 sm:self-center">
                    {rescueCase.status}
                  </span>

                </article>
              ))
            )}

          </div>
        )}

        {/* FOOTER MESSAGE */}
        <div className="mt-12 rounded-3xl bg-[#E8EFEC] px-6 py-7 sm:px-9">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0C514E]">
            Every rescue matters
          </p>

          <h3 className="mt-2 text-xl font-black text-[#082F40]">
            Thank you for being someone's second chance.
          </h3>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#607176]">
            Your time, care and dedication help vulnerable animals find
            safety, treatment and the chance to experience a better life.
          </p>
        </div>

      </main>
    </div>
  );
}

export default ProviderDashboard;
