
import React, { useEffect, useState } from 'react';

const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://paw-some-pet.onrender.com'
).replace(/\/+$/, '');

const API_URL = `${API_BASE}/api/rescue`;

const inputClass =
  'w-full rounded-xl border border-[#DCE1D8] bg-white px-4 py-3.5 text-sm text-[#263B32] outline-none transition placeholder:text-[#A1A79F] focus:border-[#36594A] focus:ring-2 focus:ring-[#36594A]/10';

const labelClass =
  'mb-2 block text-sm font-semibold text-[#36594A]';

function ReportAnimal() {
  const [form, setForm] = useState({
    animalType: 'Dog',
    reporterName: '',
    phoneNumber: '',
    address: '',
    description: ''
  });

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');

  const [locationLoading, setLocationLoading] = useState(false);
  const [locationMessage, setLocationMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (!image) {
      setImagePreview('');
      return;
    }

    const previewUrl = URL.createObjectURL(image);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [image]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const selectedFile = e.target.files?.[0];

    setError('');

    if (!selectedFile) {
      setImage(null);
      return;
    }

    if (!selectedFile.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      e.target.value = '';
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5 MB.');
      e.target.value = '';
      return;
    }

    setImage(selectedFile);
  };

  const getCurrentLocation = () => {
    setError('');
    setLocationMessage('');

    if (!navigator.geolocation) {
      setLocationMessage(
        'GPS is not supported by this browser. Please enter your address manually.'
      );
      return;
    }

    setLocationLoading(true);
    setLocationMessage('Getting your current location...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);

        setLocationLoading(false);
        setLocationMessage(
          'GPS coordinates captured. Please enter the location address below.'
        );
      },
      (err) => {
        setLocationLoading(false);

        const messages = {
          1: 'Location permission denied. Please enter your address manually.',
          2: 'Unable to determine location. Please enter your address manually.',
          3: 'Location request timed out. Please try again.'
        };

        setLocationMessage(
          messages[err.code] ||
          'Unable to get GPS location. Please enter your address manually.'
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess(null);

    if (!image) {
      setError('Please upload an animal photo.');
      return;
    }

    if (!/^\d{10}$/.test(form.phoneNumber)) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    if (!form.address.trim()) {
      setError('Please enter the animal location.');
      return;
    }

    if (!form.description.trim()) {
      setError('Please describe the animal condition.');
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();

      formData.append('animalType', form.animalType);
      formData.append('reporterName', form.reporterName.trim());
      formData.append('phoneNumber', form.phoneNumber);
      formData.append('address', form.address.trim());
      formData.append('description', form.description.trim());
      formData.append('image', image);

      if (latitude !== '' && longitude !== '') {
        formData.append('latitude', latitude);
        formData.append('longitude', longitude);
      }

      const response = await fetch(`${API_URL}/report`, {
        method: 'POST',
        body: formData
      });

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          'The server returned an invalid response. Check your backend URL and server status.'
        );
      }

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit rescue report.');
      }

      if (!data.reportId || !data.trackingToken) {
        throw new Error(
          'Report was submitted, but tracking details were not returned.'
        );
      }

      sessionStorage.setItem(
        `rescueTracking_${data.reportId}`,
        data.trackingToken
      );

      setSuccess({
        reportId: data.reportId,
        trackingToken: data.trackingToken,
        status: data.status
      });

      setForm({
        animalType: 'Dog',
        reporterName: '',
        phoneNumber: '',
        address: '',
        description: ''
      });

      setImage(null);
      setLatitude('');
      setLongitude('');
      setLocationMessage('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const copyTrackingDetails = async () => {
    if (!success) return;

    const details =
      `Report ID: ${success.reportId}\n` +
      `Tracking Token: ${success.trackingToken}`;

    try {
      await navigator.clipboard.writeText(details);
      alert('Tracking details copied successfully.');
    } catch {
      setError('Unable to copy. Please save the details manually.');
    }
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#F7F5EF] text-[#263B32]">

      <style>{`
        @keyframes reportReveal {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .report-reveal {
          animation: reportReveal .65s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .report-reveal {
            animation: none;
          }
        }
      `}</style>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-10 lg:py-20">

        {/* INTRODUCTION */}

        <section className="report-reveal mb-12 grid items-center gap-10 lg:grid-cols-[1fr_0.7fr]">

          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E8EEE5] px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-[#B87350]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#36594A]">
                PAWSOMEADAPT · RESCUE NETWORK
              </span>
            </div>

            <h1 className="mt-7 text-5xl font-semibold leading-[1.05] tracking-[-0.045em] text-[#263B32] sm:text-6xl lg:text-7xl">
              Be the reason
              <br />
              a life gets
              <br />
              <span className="font-serif font-normal italic text-[#B87350]">
                another chance.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-8 text-[#788278] sm:text-base">
              Spotted an injured, abandoned or unwell animal?
              Your report can help connect that animal with people
              who can provide the care it needs.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <span className="rounded-full border border-[#DCE1D8] px-4 py-2 text-xs font-medium text-[#526B58]">
                No account required
              </span>
              <span className="rounded-full border border-[#DCE1D8] px-4 py-2 text-xs font-medium text-[#526B58]">
                Photo-based reporting
              </span>
              <span className="rounded-full border border-[#DCE1D8] px-4 py-2 text-xs font-medium text-[#526B58]">
                Track your report
              </span>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="relative h-[390px] overflow-hidden rounded-sm bg-[#E8EEE5]">
              <img
                src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1200&q=85"
                alt="Dogs together outdoors"
                className="h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#263B32]/70 via-transparent to-transparent" />

              <div className="absolute bottom-7 left-7 right-7 text-white">
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#E6B49A]">
                  EVERY REPORT MATTERS
                </p>
                <p className="mt-2 max-w-sm font-serif text-3xl italic">
                  Kindness begins when someone chooses to care.
                </p>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-5 bg-[#E8EEE5] px-6 py-4 shadow-lg">
              <p className="font-serif text-xl italic text-[#36594A]">
                See. Report. Help.
              </p>
            </div>
          </div>

        </section>

        {/* FORM CONTAINER */}

        <section className="report-reveal overflow-hidden rounded-3xl border border-[#E0E5DC] bg-white shadow-[0_20px_65px_rgba(38,59,50,0.08)]">

          {/* FORM HEADER */}

          <div className="relative overflow-hidden bg-[#263B32] px-6 py-9 text-white sm:px-10 sm:py-11">

            <div className="relative z-10 max-w-2xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#D9A184]">
                ANIMAL RESCUE REPORT
              </p>

              <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
                Tell us how we can help.
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-[#C4CEC2]">
                Provide the animal's details, a photograph and its
                location. Our rescue coordination process can then
                review the report.
              </p>
            </div>

            <div className="absolute -right-12 -top-24 h-64 w-64 rounded-full border-[35px] border-white/5" />
            <div className="absolute -bottom-28 right-32 h-56 w-56 rounded-full bg-[#B87350]/20 blur-3xl" />

          </div>

          <div className="p-5 sm:p-8 lg:p-10">

            {success ? (

              /* SUCCESS SCREEN */

              <div className="mx-auto max-w-2xl py-8">

                <div className="text-center">

                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#E8EEE5]">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-9 w-9 text-[#36594A]"
                    >
                      <path
                        d="M5 12.5 9.5 17 19 7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.25em] text-[#B87350]">
                    REPORT SUCCESSFULLY SUBMITTED
                  </p>

                  <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#263B32]">
                    Thank you for stepping in.
                  </h2>

                  <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#788278]">
                    Your report has been received. Keep your tracking
                    details safe so you can check the progress of the
                    rescue request.
                  </p>

                </div>

                <div className="mt-9 space-y-6 rounded-2xl border border-[#DCE1D8] bg-[#F7F5EF] p-6 sm:p-8">

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#89958A]">
                      Report ID
                    </p>
                    <p className="mt-2 break-all text-lg font-bold text-[#263B32]">
                      {success.reportId}
                    </p>
                  </div>

                  <div className="border-t border-[#DCE1D8] pt-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#89958A]">
                      Private Tracking Token
                    </p>
                    <p className="mt-2 break-all font-mono text-sm font-semibold text-[#36594A]">
                      {success.trackingToken}
                    </p>
                  </div>

                  <div className="border-t border-[#DCE1D8] pt-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#89958A]">
                      Current Status
                    </p>
                    <span className="mt-3 inline-flex rounded-full bg-[#E8EEE5] px-4 py-2 text-xs font-bold text-[#36594A]">
                      {success.status}
                    </span>
                  </div>

                </div>

                <button
                  type="button"
                  onClick={copyTrackingDetails}
                  className="mt-6 w-full rounded-xl bg-[#36594A] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#263B32]"
                >
                  Copy Tracking Details
                </button>

                {error && (
                  <p className="mt-3 text-center text-sm text-red-600">
                    {error}
                  </p>
                )}

                <p className="mt-4 text-center text-xs leading-6 text-[#89958A]">
                  Save both details. Your private tracking token is
                  required to check your report status.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSuccess(null);
                    setError('');
                  }}
                  className="mt-5 w-full rounded-xl border border-[#36594A] px-6 py-3.5 text-sm font-semibold text-[#36594A] transition hover:bg-[#E8EEE5]"
                >
                  Submit Another Report
                </button>

              </div>

            ) : (

              <form onSubmit={handleSubmit} className="space-y-10">

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700"
                  >
                    {error}
                  </div>
                )}

                {/* SECTION 01 */}

                <section>

                  <div className="mb-7 flex items-center gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8EEE5] text-sm font-bold text-[#36594A]">
                      01
                    </span>

                    <div>
                      <h3 className="text-lg font-semibold text-[#263B32]">
                        Animal Information
                      </h3>
                      <p className="mt-1 text-xs text-[#89958A]">
                        Help us identify the animal and understand its condition.
                      </p>
                    </div>

                  </div>

                  <div className="space-y-6">

                    <div>
                      <label className={labelClass}>
                        Animal Type <span className="text-[#B87350]">*</span>
                      </label>

                      <select
                        name="animalType"
                        value={form.animalType}
                        onChange={handleChange}
                        className={inputClass}
                        required
                      >
                        <option value="Dog">Dog</option>
                        <option value="Cat">Cat</option>
                        <option value="Other">Other</option>
                        <option value="Unknown">Unknown</option>
                      </select>
                    </div>

                    {/* IMAGE UPLOAD */}

                    <div>
                      <label className={labelClass}>
                        Animal Photograph <span className="text-[#B87350]">*</span>
                      </label>

                      <label className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D0DBCE] bg-[#F7F9F6] px-5 py-10 text-center transition hover:border-[#36594A] hover:bg-[#E8EEE5]/50">

                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#36594A] shadow-sm transition group-hover:scale-105">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            className="h-7 w-7"
                          >
                            <rect x="3" y="3" width="18" height="18" rx="3" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                            <path d="m21 15-5-5L5 21" />
                          </svg>
                        </div>

                        <span className="mt-4 text-sm font-semibold text-[#263B32]">
                          {image ? 'Choose a different photo' : 'Upload an animal photo'}
                        </span>

                        <span className="mt-2 text-xs text-[#89958A]">
                          Select an image from your device
                        </span>

                        <span className="mt-2 text-[10px] font-medium uppercase tracking-wider text-[#A1A79F]">
                          JPG · PNG · Maximum 5 MB
                        </span>

                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                          
                        />

                      </label>

                      {imagePreview && (
                        <div className="mt-5 overflow-hidden rounded-2xl border border-[#DCE1D8] bg-[#F7F5EF] p-3">

                          <img
                            src={imagePreview}
                            alt="Animal preview"
                            className="max-h-80 w-full rounded-xl object-contain"
                          />

                          <div className="flex items-center justify-between gap-3 px-1 pt-3">
  <p className="min-w-0 truncate text-xs font-medium text-[#526B58]">
    {image?.name || 'Animal photo'}
  </p>

                            <button
                              type="button"
                              onClick={() => setImage(null)}
                              className="shrink-0 text-xs font-semibold text-[#B87350] hover:text-[#965D43]"
                            >
                              Remove photo
                            </button>
                          </div>

                        </div>
                      )}
                    </div>

                    {/* DESCRIPTION */}

                    <div>
                      <label className={labelClass}>
                        Describe the Animal's Condition <span className="text-[#B87350]">*</span>
                      </label>

                      <textarea
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        placeholder="Describe visible injuries, the animal's behaviour, what happened or why it needs help..."
                        rows={5}
                        maxLength={2000}
                        required
                        className={`${inputClass} resize-y`}
                      />

                      <div className="mt-2 flex justify-between text-xs text-[#A1A79F]">
                        <span>Include details that could help rescuers.</span>
                        <span>{form.description.length}/2000</span>
                      </div>
                    </div>

                  </div>
                </section>

                <div className="border-t border-[#E5E9E1]" />

                {/* SECTION 02 */}

                <section>

                  <div className="mb-7 flex items-center gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8EEE5] text-sm font-bold text-[#36594A]">
                      02
                    </span>

                    <div>
                      <h3 className="text-lg font-semibold text-[#263B32]">
                        Your Contact Details
                      </h3>
                      <p className="mt-1 text-xs text-[#89958A]">
                        Details for rescue coordination.
                      </p>
                    </div>

                  </div>

                  <div className="grid gap-5 md:grid-cols-2">

                    <div>
                      <label className={labelClass}>
                        Your Name <span className="font-normal text-[#A1A79F]">(Optional)</span>
                      </label>

                      <input
                        type="text"
                        name="reporterName"
                        value={form.reporterName}
                        onChange={handleChange}
                        maxLength={100}
                        placeholder="Enter your name"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Mobile Number <span className="text-[#B87350]">*</span>
                      </label>

                      <input
                        type="tel"
                        name="phoneNumber"
                        value={form.phoneNumber}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '');

                          if (value.length <= 10) {
                            setForm((previous) => ({
                              ...previous,
                              phoneNumber: value
                            }));
                          }
                        }}
                        placeholder="10-digit mobile number"
                        maxLength={10}
                        required
                        className={inputClass}
                      />

                      <p className="mt-2 text-xs text-[#89958A]">
                        Used by the rescue team to coordinate assistance.
                      </p>
                    </div>

                  </div>

                </section>

                <div className="border-t border-[#E5E9E1]" />

                {/* SECTION 03 */}

                <section>

                  <div className="mb-7 flex items-center gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8EEE5] text-sm font-bold text-[#36594A]">
                      03
                    </span>

                    <div>
                      <h3 className="text-lg font-semibold text-[#263B32]">
                        Animal Location
                      </h3>
                      <p className="mt-1 text-xs text-[#89958A]">
                        Help the rescue team find the animal.
                      </p>
                    </div>

                  </div>

                  {/* GPS CARD */}

                  <div className="rounded-2xl border border-[#DCE1D8] bg-[#F7F9F6] p-5 sm:p-6">

                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

                      <div>
                        <p className="text-sm font-semibold text-[#263B32]">
                          Use your current GPS location
                        </p>

                        <p className="mt-2 max-w-md text-xs leading-6 text-[#89958A]">
                          If you are near the animal, capture your
                          coordinates to help rescuers locate it more accurately.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={getCurrentLocation}
                        disabled={locationLoading}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#36594A] px-5 py-3.5 text-xs font-semibold text-white transition hover:bg-[#263B32] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          className="h-4 w-4"
                        >
                          <path d="M12 21s7-5.2 7-12a7 7 0 1 0-14 0c0 6.8 7 12 7 12Z" />
                          <circle cx="12" cy="9" r="2.5" />
                        </svg>

                        {locationLoading
                          ? 'Getting location...'
                          : 'Capture GPS'}
                      </button>

                    </div>

                    {locationMessage && (
                      <p
                        role="status"
                        className="mt-5 rounded-xl border border-[#DCE1D8] bg-white px-4 py-3 text-xs leading-6 text-[#526B58]"
                      >
                        {locationMessage}
                      </p>
                    )}

                    {latitude !== '' && longitude !== '' && (
                      <div className="mt-4 rounded-xl border border-[#C9D9C7] bg-[#E8EEE5] p-4">
                        <p className="text-xs font-bold text-[#36594A]">
                          GPS coordinates captured
                        </p>

                        <p className="mt-2 break-all font-mono text-xs text-[#526B58]">
                          {latitude}, {longitude}
                        </p>
                      </div>
                    )}

                  </div>

                  {/* ADDRESS */}

                  <div className="mt-6">
                    <label className={labelClass}>
                      Complete Address / Landmark <span className="text-[#B87350]">*</span>
                    </label>

                    <textarea
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      placeholder="Enter street, area, city and a nearby landmark..."
                      rows={3}
                      maxLength={500}
                      required
                      className={`${inputClass} resize-y`}
                    />

                    <p className="mt-2 text-xs text-[#89958A]">
                      GPS is optional. A clear written address is required.
                    </p>
                  </div>

                </section>

                {/* SAFETY NOTICE */}

                <div className="rounded-2xl border border-[#E7C9B7] bg-[#F7EDE6] p-5 sm:p-6">

                  <div className="flex items-start gap-4">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#B87350]/10 text-[#B87350]">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="h-5 w-5"
                      >
                        <path d="M12 9v4m0 4h.01M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3l-7.6-13.1a2 2 0 0 0-3.4 0Z" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-[#754C39]">
                        Important Safety Information
                      </h3>

                      <p className="mt-2 text-xs leading-6 text-[#80695D]">
                        If the animal is severely injured or in immediate
                        danger, contact a local veterinarian, animal rescue
                        organisation or emergency service directly. Do not
                        wait for this platform to respond. Avoid approaching
                        aggressive or frightened animals.
                      </p>
                    </div>

                  </div>

                </div>

                {/* SUBMIT */}

                <div className="pt-2">

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#36594A] px-6 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#263B32] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Submitting Rescue Report...
                      </>
                    ) : (
                      <>
                        Submit Rescue Report
                        <span className="text-lg">→</span>
                      </>
                    )}
                  </button>

                  <p className="mt-4 text-center text-xs leading-6 text-[#89958A]">
                    Your contact information is used for rescue coordination
                    and is not displayed in public tracking results.
                  </p>

                </div>

              </form>

            )}

          </div>
        </section>

        {/* FOOTER MESSAGE */}

        {!success && (
          <div className="mt-9 text-center">
            <p className="font-serif text-xl italic text-[#B87350]">
              One report can make a difference.
            </p>
          </div>
        )}

      </div>
    </main>
  );
}

export default ReportAnimal;
