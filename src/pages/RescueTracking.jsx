
import React, { useState } from 'react';

const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://paw-some-pet.onrender.com'
).replace(/\/+$/, '');

const API_URL = `${API_BASE}/api/rescue`;

const inputClass =
  'w-full rounded-xl border border-[#DCE1D8] bg-white px-4 py-3.5 text-sm text-[#263B32] outline-none transition placeholder:text-[#A1A79F] focus:border-[#36594A] focus:ring-2 focus:ring-[#36594A]/10';

const statusSteps = [
  'Pending Review',
  'Awaiting Assignment',
  'Assigned',
  'Rescue in Progress',
  'Rescued',
  'Closed'
];

const statusDescriptions = {
  'Pending Review': 'Your report has been received and is awaiting review.',
  'Awaiting Assignment': 'Your report is waiting for a suitable rescue provider.',
  'Assigned': 'A rescue provider has been assigned to this case.',
  'Rescue in Progress': 'The rescue team is working on this case.',
  'Rescued': 'The animal has been rescued.',
  'Closed': 'This rescue case has been closed.',
  'Rejected': 'This report was reviewed and rejected.'
};

function RescueTracking() {
  const [reportId, setReportId] = useState('');
  const [trackingToken, setTrackingToken] = useState('');

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();

    setError('');
    setReport(null);

    if (!reportId.trim() || !trackingToken.trim()) {
      setError('Please enter both your Report ID and Tracking Token.');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/${encodeURIComponent(reportId.trim())}/track`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            trackingToken: trackingToken.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to retrieve your rescue report.'
        );
      }

      setReport(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Not available';

    return new Date(date).toLocaleString();
  };

  const getStatusStyle = (status) => {
    if (status === 'Rescued' || status === 'Closed') {
      return 'border-[#B7D1B5] bg-[#E8EEE5] text-[#36594A]';
    }

    if (status === 'Rejected') {
      return 'border-red-200 bg-red-50 text-red-700';
    }

    if (status === 'Rescue in Progress') {
      return 'border-blue-200 bg-blue-50 text-blue-700';
    }

    return 'border-[#E7C9B7] bg-[#F7EDE6] text-[#965D43]';
  };

  const isTerminalStatus = ['Rescued', 'Closed', 'Rejected'].includes(
    report?.status
  );

  const currentIndex = statusSteps.indexOf(report?.status);

  return (
    <main className="min-h-screen overflow-hidden bg-[#F7F5EF] text-[#263B32]">

      <style>{`
        @keyframes trackingReveal {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .tracking-reveal {
          animation: trackingReveal .65s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .tracking-reveal {
            animation: none;
          }
        }
      `}</style>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-10 lg:py-20">

        {/* PAGE INTRODUCTION */}

        <section className="tracking-reveal mb-12 grid items-center gap-10 lg:grid-cols-[1fr_0.75fr]">

          <div>

            <div className="inline-flex items-center gap-2 rounded-full bg-[#E8EEE5] px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-[#B87350]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#36594A]">
                PAWSOMEADAPT · RESCUE NETWORK
              </span>
            </div>

            <h1 className="mt-7 text-5xl font-semibold leading-[1.05] tracking-[-0.045em] text-[#263B32] sm:text-6xl lg:text-7xl">
              Every rescue
              <br />
              deserves
              <br />
              <span className="font-serif font-normal italic text-[#B87350]">
                a follow-up.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-8 text-[#788278] sm:text-base">
              Your concern doesn't end when you submit a report.
              Follow its progress and stay informed as the rescue
              team works towards helping an animal in need.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <span className="rounded-full border border-[#DCE1D8] px-4 py-2 text-xs font-medium text-[#526B58]">
                Secure tracking
              </span>
              <span className="rounded-full border border-[#DCE1D8] px-4 py-2 text-xs font-medium text-[#526B58]">
                Status updates
              </span>
              <span className="rounded-full border border-[#DCE1D8] px-4 py-2 text-xs font-medium text-[#526B58]">
                Private access
              </span>
            </div>

          </div>

          <div className="relative hidden lg:block">
            <div className="relative h-[390px] overflow-hidden rounded-sm bg-[#E8EEE5]">
              <img
                src="https://images.unsplash.com/photo-1551717743-49959800b1f6?auto=format&fit=crop&w=1200&q=85"
                alt="Dog being cared for"
                className="h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#263B32]/70 via-transparent to-transparent" />

              <div className="absolute bottom-7 left-7 right-7 text-white">
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#E6B49A]">
                  EVERY STEP COUNTS
                </p>

                <p className="mt-2 max-w-sm font-serif text-3xl italic">
                  From the first report to a safer tomorrow.
                </p>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-5 bg-[#E8EEE5] px-6 py-4 shadow-lg">
              <p className="font-serif text-xl italic text-[#36594A]">
                Stay informed.
              </p>
            </div>
          </div>

        </section>

        {/* MAIN TRACKING CARD */}

        <section className="tracking-reveal overflow-hidden rounded-3xl border border-[#E0E5DC] bg-white shadow-[0_20px_65px_rgba(38,59,50,0.08)]">

          {/* HEADER */}

          <div className="relative overflow-hidden bg-[#263B32] px-6 py-9 text-white sm:px-10 sm:py-11">

            <div className="relative z-10 max-w-2xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#D9A184]">
                RESCUE TRACKING
              </p>

              <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
                Follow the journey to safety.
              </h2>

              <p className="mt-3 text-sm leading-7 text-[#C4CEC2]">
                Enter the Report ID and private Tracking Token you
                received after submitting your rescue report.
              </p>
            </div>

            <div className="absolute -right-12 -top-24 h-64 w-64 rounded-full border-[35px] border-white/5" />
            <div className="absolute -bottom-28 right-32 h-56 w-56 rounded-full bg-[#B87350]/20 blur-3xl" />

          </div>

          <div className="p-5 sm:p-8 lg:p-10">

            {/* TRACKING FORM */}

            <form onSubmit={handleTrack} className="space-y-6">

              <div className="mb-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B87350]">
                  YOUR RESCUE REPORT
                </p>

                <h3 className="mt-2 text-xl font-semibold text-[#263B32]">
                  Find your report.
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#788278]">
                  Both details are required to securely access your
                  rescue report.
                </p>
              </div>

              <div>
                <label
                  htmlFor="report-id"
                  className="mb-2 block text-sm font-semibold text-[#36594A]"
                >
                  Report ID
                </label>

                <input
                  id="report-id"
                  type="text"
                  value={reportId}
                  onChange={(e) => setReportId(e.target.value)}
                  placeholder="Example: PAW-XXXXXXXX"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="tracking-token"
                  className="mb-2 block text-sm font-semibold text-[#36594A]"
                >
                  Private Tracking Token
                </label>

                <input
                  id="tracking-token"
                  type="password"
                  value={trackingToken}
                  onChange={(e) => setTrackingToken(e.target.value)}
                  placeholder="Enter your private tracking token"
                  required
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-[#89958A]">
                  Your token is private. Do not share it with others.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#36594A] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#263B32] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Checking your report...
                  </>
                ) : (
                  <>
                    Track Rescue Report
                    <span className="text-lg">→</span>
                  </>
                )}
              </button>

            </form>

            {/* REPORT RESULT */}

            {report && (

              <div className="mt-12 border-t border-[#E5E9E1] pt-9">

                {/* RESULT HEADING */}

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B87350]">
                      TRACKING RESULT
                    </p>

                    <h2 className="mt-2 text-2xl font-semibold text-[#263B32]">
                      Rescue Report Details
                    </h2>
                  </div>

                  <span
                    className={`inline-flex w-fit rounded-full border px-4 py-2 text-xs font-bold ${getStatusStyle(report.status)}`}
                  >
                    {report.status}
                  </span>

                </div>

                {/* REPORT INFORMATION */}

                <div className="mt-7 grid gap-4 sm:grid-cols-2">

                  <div className="rounded-2xl border border-[#DCE1D8] bg-[#F7F9F6] p-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#89958A]">
                      Report ID
                    </p>

                    <p className="mt-2 break-all text-sm font-bold text-[#263B32]">
                      {report.reportId}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#DCE1D8] bg-[#F7F9F6] p-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#89958A]">
                      Animal Type
                    </p>

                    <p className="mt-2 text-sm font-bold text-[#263B32]">
                      {report.animalType}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#DCE1D8] bg-[#F7F9F6] p-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#89958A]">
                      Submitted On
                    </p>

                    <p className="mt-2 text-sm font-semibold text-[#263B32]">
                      {formatDate(report.createdAt)}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#DCE1D8] bg-[#F7F9F6] p-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#89958A]">
                      Last Updated
                    </p>

                    <p className="mt-2 text-sm font-semibold text-[#263B32]">
                      {formatDate(report.updatedAt)}
                    </p>
                  </div>

                </div>

                {/* CURRENT UPDATE */}

                <div className="mt-7 rounded-2xl border border-[#DCE1D8] bg-[#E8EEE5] p-5 sm:p-6">

                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#526B58]">
                    CURRENT UPDATE
                  </p>

                  <h3 className="mt-3 text-xl font-semibold text-[#263B32]">
                    {report.status}
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-[#68766B]">
                    {statusDescriptions[report.status] ||
                      'Your rescue report status has been updated.'}
                  </p>

                </div>

                {/* PROGRESS TIMELINE */}

                {!isTerminalStatus && (

                  <div className="mt-10">

                    <div className="mb-8">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B87350]">
                        RESCUE JOURNEY
                      </p>

                      <h3 className="mt-2 text-2xl font-semibold text-[#263B32]">
                        Progress Overview
                      </h3>

                      <p className="mt-2 text-sm text-[#89958A]">
                        Follow each stage as your report moves towards rescue.
                      </p>
                    </div>

                    <div className="relative space-y-7">

                      {statusSteps.map((step, index) => {
                        const completed =
                          currentIndex !== -1 && index <= currentIndex;

                        const active = index === currentIndex;

                        return (
                          <div key={step} className="relative flex gap-4">

                            {index !== statusSteps.length - 1 && (
                              <div
                                className={`absolute left-[15px] top-9 h-[calc(100%+12px)] w-0.5 ${
                                  completed
                                    ? 'bg-[#36594A]'
                                    : 'bg-[#DCE1D8]'
                                }`}
                              />
                            )}

                            <div
                              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
                                completed
                                  ? 'bg-[#36594A] text-white'
                                  : 'border border-[#DCE1D8] bg-white text-[#A1A79F]'
                              }`}
                            >
                              {completed ? (
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.5"
                                  className="h-4 w-4"
                                >
                                  <path
                                    d="m5 12 4 4L19 6"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              ) : (
                                index + 1
                              )}
                            </div>

                            <div className="pb-3">
                              <p
                                className={`text-sm font-semibold ${
                                  active
                                    ? 'text-[#36594A]'
                                    : completed
                                      ? 'text-[#263B32]'
                                      : 'text-[#A1A79F]'
                                }`}
                              >
                                {step}

                                {active && (
                                  <span className="ml-2 inline-flex rounded-full bg-[#F0E2D8] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-[#965D43]">
                                    Current
                                  </span>
                                )}
                              </p>

                              <p className="mt-1 max-w-xl text-xs leading-6 text-[#89958A]">
                                {statusDescriptions[step]}
                              </p>
                            </div>

                          </div>
                        );
                      })}

                    </div>

                  </div>

                )}

                {/* TERMINAL STATES */}

                {report.status === 'Rescued' && (
                  <div className="mt-8 rounded-2xl border border-[#B7D1B5] bg-[#E8EEE5] p-6">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#526B58]">
                      RESCUE COMPLETED
                    </p>

                    <h3 className="mt-3 text-xl font-semibold text-[#36594A]">
                      The animal has been rescued.
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-[#68766B]">
                      Thank you for reporting this animal and helping
                      make this rescue possible.
                    </p>
                  </div>
                )}

                {report.status === 'Closed' && (
                  <div className="mt-8 rounded-2xl border border-[#B7D1B5] bg-[#E8EEE5] p-6">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#526B58]">
                      CASE CLOSED
                    </p>

                    <h3 className="mt-3 text-xl font-semibold text-[#36594A]">
                      This rescue case is closed.
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-[#68766B]">
                      Thank you for being part of this effort to protect animals.
                    </p>
                  </div>
                )}

                {report.status === 'Rejected' && (
                  <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-600">
                      REPORT UPDATE
                    </p>

                    <h3 className="mt-3 text-xl font-semibold text-red-700">
                      This report has been rejected.
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-red-600">
                      Please contact the platform administrator if you
                      believe this decision is incorrect.
                    </p>
                  </div>
                )}

                {/* PRIVACY NOTE */}

                <div className="mt-9 border-t border-[#E5E9E1] pt-6">
                  <p className="text-xs leading-6 text-[#89958A]">
                    For your privacy, this tracking page does not display
                    your contact number or the full reported location.
                    Keep your tracking token confidential.
                  </p>
                </div>

              </div>

            )}

          </div>
        </section>

        {/* FOOTER */}

        <div className="mt-9 text-center">
          <p className="font-serif text-xl italic text-[#B87350]">
            Behind every rescue report is someone who chose to care.
          </p>
        </div>

      </div>
    </main>
  );
}

export default RescueTracking;
