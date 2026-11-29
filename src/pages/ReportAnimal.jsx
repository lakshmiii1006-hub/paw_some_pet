
import React, { useEffect, useState } from 'react';

const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://paw-some-pet.onrender.com'
).replace(/\/+$/, '');

const API_URL = `${API_BASE}/api/rescue`;

const inputClass =
  'w-full rounded-xl border border-[#DCE5E3] bg-white px-4 py-3 text-sm text-[#082F40] outline-none transition focus:border-[#0C514E] focus:ring-2 focus:ring-[#0C514E]/10 placeholder:text-slate-400';

const labelClass =
  'mb-2 block text-sm font-semibold text-[#082F40]';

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
    <div className="min-h-screen bg-[#FFF8EA] px-4 py-10 md:py-14">

      <div className="mx-auto max-w-5xl">

        {/* PAGE INTRODUCTION */}

        <div className="mb-8 text-center">

          <span className="inline-flex items-center rounded-full border border-[#F39200]/30 bg-[#F39200]/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#9A5700]">
            PawsomeAdapt Animal Rescue
          </span>

          <h1 className="mt-5 text-3xl font-black tracking-tight text-[#082F40] md:text-5xl">
            Be the reason a life gets saved.
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 md:text-base">
            Every animal deserves care, safety and a chance to be loved.
            Tell us about an animal in need so rescue assistance can be
            coordinated.
          </p>

        </div>

        {/* MAIN FORM CARD */}

        <div className="overflow-hidden rounded-3xl border border-[#E9DFCE] bg-white shadow-[0_18px_60px_rgba(8,47,64,0.08)]">

          {/* FORM HEADER */}

          <div className="relative overflow-hidden bg-[#082F40] px-6 py-8 text-white md:px-10 md:py-10">

            <div className="relative z-10 max-w-2xl">

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F39200]">
                Animal Rescue Report
              </p>

              <h2 className="mt-3 text-2xl font-bold md:text-3xl">
                Help us understand what happened.
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-300">
                Share a photo, describe the animal's condition and tell us
                where it needs help. You can submit a report without
                creating an account.
              </p>

            </div>

            <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
            <div className="absolute -bottom-24 right-28 h-48 w-48 rounded-full bg-[#0C514E]/40 blur-2xl" />

          </div>

          <div className="p-5 md:p-10">

            {success ? (

              /* SUCCESS SCREEN */

              <div className="mx-auto max-w-2xl py-5">

                <div className="text-center">

                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#0C514E]/10">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-8 w-8 text-[#0C514E]"
                    >
                      <path
                        d="M5 12.5 9.5 17 19 7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  <h2 className="mt-5 text-2xl font-black text-[#082F40]">
                    Your report has been received.
                  </h2>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    Thank you for taking the time to help an animal in need.
                    Keep your private tracking details safe so you can check
                    the progress of your report.
                  </p>

                </div>

                <div className="mt-8 space-y-5 rounded-2xl border border-[#DCE5E3] bg-[#F7F9F6] p-5 md:p-7">

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Report ID
                    </p>
                    <p className="mt-2 break-all text-lg font-bold text-[#082F40]">
                      {success.reportId}
                    </p>
                  </div>

                  <div className="border-t border-[#DCE5E3] pt-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Private Tracking Token
                    </p>
                    <p className="mt-2 break-all font-mono text-sm font-semibold text-[#0C514E]">
                      {success.trackingToken}
                    </p>
                  </div>

                  <div className="border-t border-[#DCE5E3] pt-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Current Status
                    </p>
                    <span className="mt-2 inline-flex rounded-full bg-[#F39200]/15 px-3 py-1.5 text-sm font-bold text-[#9A5700]">
                      {success.status}
                    </span>
                  </div>

                </div>

                <button
                  type="button"
                  onClick={copyTrackingDetails}
                  className="mt-6 w-full rounded-xl bg-[#0C514E] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#083E3B]"
                >
                  Copy Tracking Details
                </button>

                {error && (
                  <p className="mt-3 text-center text-sm text-red-600">
                    {error}
                  </p>
                )}

                <p className="mt-4 text-center text-xs leading-6 text-slate-500">
                  Important: Save both details. Your tracking token is private
                  and is required to check your report status.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSuccess(null);
                    setError('');
                  }}
                  className="mt-5 w-full rounded-xl border border-[#0C514E] px-5 py-3.5 text-sm font-bold text-[#0C514E] transition hover:bg-[#0C514E]/5"
                >
                  Submit Another Report
                </button>

              </div>

            ) : (

              <form onSubmit={handleSubmit} className="space-y-9">

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                    {error}
                  </div>
                )}

                {/* SECTION 01: ANIMAL DETAILS */}

                <section>

                  <div className="mb-6 flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0C514E]/10 text-sm font-black text-[#0C514E]">
                      01
                    </span>

                    <div>
                      <h3 className="font-bold text-[#082F40]">
                        Animal Information
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Tell us about the animal that needs help.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">

                    <div>
                      <label className={labelClass}>
                        Animal Type <span className="text-[#F39200]">*</span>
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

                    <div>

                      <label className={labelClass}>
                        Animal Photo <span className="text-[#F39200]">*</span>
                      </label>

                      <label className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#C8D9D5] bg-[#F7F9F6] px-5 py-9 text-center transition hover:border-[#0C514E] hover:bg-[#0C514E]/5">

                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#0C514E] shadow-sm">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            className="h-6 w-6"
                          >
                            <rect x="3" y="3" width="18" height="18" rx="3" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                            <path d="m21 15-5-5L5 21" />
                          </svg>
                        </div>

                        <span className="mt-4 text-sm font-bold text-[#082F40]">
                          {image ? 'Change animal photo' : 'Upload an animal photo'}
                        </span>

                        <span className="mt-2 text-xs text-slate-500">
                          Click to browse your device · JPG, PNG or other image formats
                        </span>

                        <span className="mt-1 text-xs text-slate-400">
                          Maximum file size: 5 MB
                        </span>

                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                          required={!image}
                        />

                      </label>

                      {imagePreview && (
                        <div className="relative mt-4 overflow-hidden rounded-2xl border border-[#DCE5E3] bg-[#F7F9F6] p-2">

                          <img
                            src={imagePreview}
                            alt="Animal preview"
                            className="max-h-80 w-full rounded-xl object-contain"
                          />

                          <div className="flex items-center justify-between gap-3 px-2 py-3">
                            <p className="min-w-0 truncate text-xs font-medium text-[#0C514E]">
                              {image.name}
                            </p>

                            <button
                              type="button"
                              onClick={() => setImage(null)}
                              className="shrink-0 text-xs font-bold text-red-600 hover:text-red-700"
                            >
                              Remove
                            </button>
                          </div>

                        </div>
                      )}

                    </div>

                    <div>

                      <label className={labelClass}>
                        Describe the Animal's Condition <span className="text-[#F39200]">*</span>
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

                      <div className="mt-2 flex justify-between text-xs text-slate-400">
                        <span>Include any details that could help rescuers.</span>
                        <span>{form.description.length}/2000</span>
                      </div>

                    </div>

                  </div>

                </section>

                <div className="border-t border-[#E9DFCE]" />

                {/* SECTION 02: CONTACT DETAILS */}

                <section>

                  <div className="mb-6 flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0C514E]/10 text-sm font-black text-[#0C514E]">
                      02
                    </span>

                    <div>
                      <h3 className="font-bold text-[#082F40]">
                        Your Contact Details
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        So the rescue coordination team can reach you.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">

                    <div>
                      <label className={labelClass}>
                        Your Name <span className="font-normal text-slate-400">(Optional)</span>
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
                        Mobile Number <span className="text-[#F39200]">*</span>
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

                      <p className="mt-2 text-xs text-slate-500">
                        Used for rescue coordination.
                      </p>
                    </div>

                  </div>

                </section>

                <div className="border-t border-[#E9DFCE]" />

                {/* SECTION 03: LOCATION */}

                <section>

                  <div className="mb-6 flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0C514E]/10 text-sm font-black text-[#0C514E]">
                      03
                    </span>

                    <div>
                      <h3 className="font-bold text-[#082F40]">
                        Where did you spot the animal?
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Accurate location details help rescuers find the animal.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#DCE5E3] bg-[#F7F9F6] p-5">

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                      <div>
                        <p className="text-sm font-bold text-[#082F40]">
                          Capture GPS coordinates
                        </p>
                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          Use your current location if you are near the animal.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={getCurrentLocation}
                        disabled={locationLoading}
                        className="shrink-0 rounded-xl bg-[#0C514E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#083E3B] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {locationLoading
                          ? 'Getting Location...'
                          : 'Use My GPS Location'}
                      </button>

                    </div>

                    {locationMessage && (
                      <p className="mt-4 rounded-lg bg-white px-3 py-3 text-xs leading-5 text-[#0C514E]">
                        {locationMessage}
                      </p>
                    )}

                    {latitude !== '' && longitude !== '' && (
                      <div className="mt-4 rounded-lg border border-[#0C514E]/20 bg-white p-3">
                        <p className="text-xs font-bold text-[#0C514E]">
                          GPS coordinates captured
                        </p>
                        <p className="mt-1 break-all text-xs text-slate-500">
                          {latitude}, {longitude}
                        </p>
                      </div>
                    )}

                  </div>

                  <div className="mt-5">

                    <label className={labelClass}>
                      Complete Address / Landmark <span className="text-[#F39200]">*</span>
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

                  </div>

                </section>

                {/* SAFETY NOTICE */}

                <div className="rounded-2xl border border-[#F39200]/30 bg-[#FFF8EA] p-5">

                  <div className="flex items-start gap-3">

                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F39200]/15 text-[#9A5700]">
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
                      <h3 className="text-sm font-bold text-[#082F40]">
                        Important Safety Information
                      </h3>

                      <p className="mt-2 text-xs leading-6 text-slate-600">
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

                <div className="pt-1">

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl bg-[#F39200] px-6 py-4 text-sm font-black text-[#082F40] shadow-sm transition hover:bg-[#E58400] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting
                      ? 'Submitting Rescue Report...'
                      : 'Submit Rescue Report'}
                  </button>

                  <p className="mt-4 text-center text-xs leading-6 text-slate-500">
                    Your contact information is used for rescue coordination
                    and is not displayed in public tracking results.
                  </p>

                </div>

              </form>

            )}

          </div>

        </div>

        {/* BOTTOM MESSAGE */}

        {!success && (
          <div className="mt-7 text-center">
            <p className="text-sm font-semibold text-[#0C514E]">
              A small act of kindness can change an animal's entire life.
            </p>
          </div>
        )}

      </div>

    </div>
  );
}

export default ReportAnimal;
