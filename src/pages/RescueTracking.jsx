
import React, { useState } from 'react';

const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://paw-some-pet.onrender.com'
).replace(/\/+$/, '');

const API_URL = `${API_BASE}/api/rescue`;

const inputClass =
  'w-full rounded-xl border border-[#DCE5E3] bg-white px-4 py-3 text-sm text-[#082F40] outline-none transition focus:border-[#0C514E] focus:ring-2 focus:ring-[#0C514E]/10 placeholder:text-slate-400';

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
      return 'border-[#0C514E]/20 bg-[#0C514E]/10 text-[#0C514E]';
    }

    if (status === 'Rejected') {
      return 'border-red-200 bg-red-50 text-red-700';
    }

    if (status === 'Rescue in Progress') {
      return 'border-blue-200 bg-blue-50 text-blue-700';
    }

    return 'border-[#F39200]/30 bg-[#F39200]/10 text-[#9A5700]';
  };

  const isTerminalStatus = ['Rescued', 'Closed', 'Rejected'].includes(
    report?.status
  );

  const currentIndex = statusSteps.indexOf(report?.status);

  return (
    <div className="min-h-screen bg-[#FFF8EA] px-4 py-10 md:py-14">

      <div className="mx-auto max-w-5xl">

        {/* PAGE INTRODUCTION */}

        <div className="mb-8 text-center">

          <span className="inline-flex rounded-full border border-[#F39200]/30 bg-[#F39200]/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#9A5700]">
            PawsomeAdapt Animal Rescue
          </span>

          <h1 className="mt-5 text-3xl font-black tracking-tight text-[#082F40] md:text-5xl">
            Every rescue deserves a follow-up.
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 md:text-base">
            Your concern doesn't end when you submit a report.
            Stay informed about the rescue progress and see how
            your report is making a difference.
          </p>

        </div>

        {/* MAIN CARD */}

        <div className="overflow-hidden rounded-3xl border border-[#E9DFCE] bg-white shadow-[0_18px_60px_rgba(8,47,64,0.08)]">

          {/* HEADER */}

          <div className="relative overflow-hidden bg-[#082F40] px-6 py-8 text-white md:px-10 md:py-10">

            <div className="relative z-10 max-w-2xl">

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F39200]">
                Rescue Tracking
              </p>

              <h2 className="mt-3 text-2xl font-bold md:text-3xl">
                Follow the journey to safety.
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-300">
                Enter the Report ID and private Tracking Token you received
                after submitting your rescue report.
              </p>

            </div>

            <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
            <div className="absolute -bottom-24 right-28 h-48 w-48 rounded-full bg-[#0C514E]/40 blur-2xl" />

          </div>

          <div className="p-5 md:p-10">

            {/* TRACKING FORM */}

            <form onSubmit={handleTrack} className="space-y-5">

              <div className="mb-2">
                <h3 className="text-lg font-bold text-[#082F40]">
                  Find your rescue report
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Both details are required to securely access your report.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#082F40]">
                  Report ID
                </label>

                <input
                  type="text"
                  value={reportId}
                  onChange={(e) => setReportId(e.target.value)}
                  placeholder="Example: PAW-XXXXXXXX"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#082F40]">
                  Private Tracking Token
                </label>

                <input
                  type="password"
                  value={trackingToken}
                  onChange={(e) => setTrackingToken(e.target.value)}
                  placeholder="Enter your private tracking token"
                  required
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-slate-500">
                  Your token is private. Do not share it with others.
                </p>
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#F39200] px-6 py-4 text-sm font-black text-[#082F40] shadow-sm transition hover:bg-[#E58400] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Checking Your Report...' : 'Track Rescue Report'}
              </button>

            </form>

            {/* REPORT RESULT */}

            {report && (

              <div className="mt-10 border-t border-[#E9DFCE] pt-9">

                {/* RESULT HEADING */}

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0C514E]">
                      Tracking Result
                    </p>

                    <h2 className="mt-2 text-2xl font-black text-[#082F40]">
                      Rescue Report Details
                    </h2>
                  </div>

                  <span className={`inline-flex w-fit rounded-full border px-4 py-2 text-sm font-bold ${getStatusStyle(report.status)}`}>
                    {report.status}
                  </span>

                </div>

                {/* REPORT INFORMATION */}

                <div className="mt-6 grid gap-4 sm:grid-cols-2">

                  <div className="rounded-2xl border border-[#DCE5E3] bg-[#F7F9F6] p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Report ID
                    </p>
                    <p className="mt-2 break-all text-sm font-bold text-[#082F40]">
                      {report.reportId}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#DCE5E3] bg-[#F7F9F6] p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Animal Type
                    </p>
                    <p className="mt-2 text-sm font-bold text-[#082F40]">
                      {report.animalType}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#DCE5E3] bg-[#F7F9F6] p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Submitted On
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[#082F40]">
                      {formatDate(report.createdAt)}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#DCE5E3] bg-[#F7F9F6] p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Last Updated
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[#082F40]">
                      {formatDate(report.updatedAt)}
                    </p>
                  </div>

                </div>

                {/* CURRENT UPDATE */}

                <div className="mt-7 rounded-2xl border border-[#0C514E]/15 bg-[#0C514E]/5 p-5">

                  <p className="text-xs font-bold uppercase tracking-wider text-[#0C514E]">
                    Current Update
                  </p>

                  <h3 className="mt-2 text-lg font-bold text-[#082F40]">
                    {report.status}
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    {statusDescriptions[report.status] ||
                      'Your rescue report status has been updated.'}
                  </p>

                </div>

                {/* PROGRESS TIMELINE */}

                {!isTerminalStatus && (

                  <div className="mt-9">

                    <div className="mb-7">
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0C514E]">
                        Rescue Journey
                      </p>

                      <h3 className="mt-2 text-xl font-bold text-[#082F40]">
                        Progress Overview
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        Follow each stage as your report moves towards rescue.
                      </p>
                    </div>

                    <div className="relative space-y-6">

                      {statusSteps.map((step, index) => {
                        const completed =
                          currentIndex !== -1 && index <= currentIndex;

                        const active = index === currentIndex;

                        return (
                          <div key={step} className="relative flex gap-4">

                            {index !== statusSteps.length - 1 && (
                              <div className={`absolute left-[15px] top-9 h-[calc(100%+8px)] w-0.5 ${
                                completed
                                  ? 'bg-[#0C514E]'
                                  : 'bg-[#DCE5E3]'
                              }`} />
                            )}

                            <div className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              completed
                                ? 'bg-[#0C514E] text-white'
                                : 'border border-[#DCE5E3] bg-white text-slate-400'
                            }`}>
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
                              <p className={`text-sm font-bold ${
                                active
                                  ? 'text-[#0C514E]'
                                  : completed
                                    ? 'text-[#082F40]'
                                    : 'text-slate-400'
                              }`}>
                                {step}
                                {active && (
                                  <span className="ml-2 rounded-full bg-[#F39200]/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[#9A5700]">
                                    Current
                                  </span>
                                )}
                              </p>

                              <p className="mt-1 text-xs leading-5 text-slate-500">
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
                  <div className="mt-7 rounded-2xl border border-[#0C514E]/20 bg-[#0C514E]/5 p-5">
                    <h3 className="font-bold text-[#0C514E]">
                      The animal has been rescued.
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Thank you for reporting this animal and helping make
                      this rescue possible.
                    </p>
                  </div>
                )}

                {report.status === 'Closed' && (
                  <div className="mt-7 rounded-2xl border border-[#0C514E]/20 bg-[#0C514E]/5 p-5">
                    <h3 className="font-bold text-[#0C514E]">
                      This rescue case is closed.
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Thank you for being part of this effort to protect animals.
                    </p>
                  </div>
                )}

                {report.status === 'Rejected' && (
                  <div className="mt-7 rounded-2xl border border-red-200 bg-red-50 p-5">
                    <h3 className="font-bold text-red-700">
                      This report has been rejected.
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-red-600">
                      Please contact the platform administrator if you believe
                      this decision is incorrect.
                    </p>
                  </div>
                )}

                {/* PRIVACY NOTE */}

                <div className="mt-8 border-t border-[#E9DFCE] pt-5">
                  <p className="text-xs leading-6 text-slate-500">
                    For your privacy, this tracking page does not display
                    your contact number or the full reported location.
                    Keep your tracking token confidential.
                  </p>
                </div>

              </div>

            )}

          </div>

        </div>

        {/* FOOTER MESSAGE */}

        <div className="mt-7 text-center">
          <p className="text-sm font-semibold text-[#0C514E]">
            Behind every rescue report is someone who chose to care.
          </p>
        </div>

      </div>

    </div>
  );
}

export default RescueTracking;
