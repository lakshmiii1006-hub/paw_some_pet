
import React, { useState, useEffect } from 'react';

const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://paw-some-pet.onrender.com'
).replace(/\/+$/, '');

const API_URL = `${API_BASE}/api/providers`;

const INPUT_CLASS =
  'w-full rounded-xl border border-[#E1E4D9] bg-[#FCFCF8] px-4 py-3.5 text-sm text-[#263B32] outline-none transition placeholder:text-[#A1A99F] focus:border-[#66816B] focus:bg-white focus:ring-4 focus:ring-[#36594A]/10';

const LABEL_CLASS =
  'mb-2 block text-xs font-bold uppercase tracking-[0.12em] text-[#53665A]';

function ProviderRegistration() {
  const [authUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('authUser')) || null;
    } catch {
      return null;
    }
  });

  const [formData, setFormData] = useState({
    providerType:
      authUser?.role === 'shelter' ? 'Animal Shelter' : 'Rescuer',
    organizationName: '',
    contactPerson: authUser?.name || '',
    phoneNumber: '',
    email: '',
    address: '',
    latitude: '',
    longitude: '',
    serviceRadius: 10,
    description: ''
  });

  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [application, setApplication] = useState(null);

  const token = sessionStorage.getItem('authToken');

  useEffect(() => {
    const checkApplication = async () => {
      try {
        const response = await fetch(`${API_URL}/my-application`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (response.ok) {
          setApplication(data.provider || data);
        } else if (response.status !== 404) {
          setError(data.message || 'Could not check your application.');
        }
      } catch {
        setError('Unable to connect to the server.');
      } finally {
        setChecking(false);
      }
    };

    if (token && ['rescuer', 'shelter'].includes(authUser?.role)) {
      checkApplication();
    } else {
      setChecking(false);
    }
  }, [token, authUser?.role]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setMessage('');

    if (!/^\d{10}$/.test(formData.phoneNumber)) {
      setError('Enter a valid 10-digit phone number.');
      return;
    }

    if (
      (formData.latitude && !formData.longitude) ||
      (!formData.latitude && formData.longitude)
    ) {
      setError('Enter both latitude and longitude, or leave both empty.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...formData,
        serviceRadius: Number(formData.serviceRadius),
        latitude: formData.latitude === ''
          ? undefined
          : Number(formData.latitude),
        longitude: formData.longitude === ''
          ? undefined
          : Number(formData.longitude)
      };

      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.');
      }

      setApplication(data.provider);
      setMessage(data.message || 'Provider application submitted successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!authUser || !['rescuer', 'shelter'].includes(authUser.role)) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F7F5EF] px-5 py-12">
        <div className="w-full max-w-lg rounded-3xl border border-[#E5E5DA] bg-white p-8 shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0E2D8] text-2xl font-bold text-[#A66A4B]">
            !
          </div>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#B87350]">
            Restricted access
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[#263B32]">
            Access Denied
          </h2>
          <p className="mt-3 text-sm leading-7 text-[#78847A]">
            Only Rescuer and Animal Shelter accounts can register as
            rescue providers.
          </p>
        </div>
      </div>
    );
  }

  if (checking) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center bg-[#F7F5EF]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#DCE6DC] border-t-[#36594A]" />
        <p className="mt-5 text-sm font-medium text-[#647269]">
          Checking your provider application...
        </p>
      </div>
    );
  }

  // APPLICATION STATUS
  if (application) {
    const verificationStatus = application.verificationStatus || 'Pending';

    const isApproved = verificationStatus.toLowerCase() === 'approved';
    const isRejected = verificationStatus.toLowerCase() === 'rejected';

    return (
      <div className="min-h-screen bg-[#F7F5EF] px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-3xl">

          <div className="overflow-hidden rounded-3xl border border-[#E5E5DA] bg-white shadow-[0_12px_40px_rgba(38,59,50,0.06)]">

            <div className="bg-[#263B32] px-7 py-9 text-white sm:px-10 sm:py-11">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D6A17F]">
                PawsomeAdapt · Rescue Network
              </p>

              <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Your application
              </h1>

              <p className="mt-3 max-w-lg text-sm leading-7 text-[#D1DAD2]">
                Thank you for taking the step towards becoming a
                verified rescue partner.
              </p>
            </div>

            <div className="p-7 sm:p-10">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#929A90]">
                    Organization / Provider
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-[#263B32]">
                    {application.organizationName}
                  </h2>
                  <p className="mt-1 text-sm text-[#78847A]">
                    {application.providerType}
                  </p>
                </div>

                <span
                  className={`inline-flex w-fit items-center rounded-full border px-4 py-2 text-xs font-bold ${
                    isApproved
                      ? 'border-[#CDE0D0] bg-[#EAF2E9] text-[#36594A]'
                      : isRejected
                        ? 'border-red-200 bg-red-50 text-red-700'
                        : 'border-[#E8CFC0] bg-[#F8EDE6] text-[#A66A4B]'
                  }`}
                >
                  {verificationStatus}
                </span>
              </div>

              <div className="my-8 border-t border-[#E9E9E0]" />

              <div className="rounded-2xl bg-[#F5F5EF] p-5 sm:p-6">
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#53665A]">
                  {isApproved
                    ? 'Application approved'
                    : isRejected
                      ? 'Application not approved'
                      : 'Under review'}
                </p>

                <p className="mt-3 text-sm leading-7 text-[#718075]">
                  {isApproved
                    ? 'Your provider account has been verified. You can now receive rescue assignments through PawsomeAdapt.'
                    : isRejected
                      ? 'Your application was not approved. Please contact the administrator for further information.'
                      : 'Your application has been submitted successfully. The administrator will review your details. You can receive rescue assignments after verification.'}
                </p>
              </div>

              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#929A90]">
                    Contact person
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#364B3F]">
                    {application.contactPerson || 'Not provided'}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#929A90]">
                    Service radius
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#364B3F]">
                    {application.serviceRadius || 10} km
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#263B32]">

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#263B32] px-5 pb-12 pt-12 text-white sm:px-8 sm:pb-14 sm:pt-16">
        <div className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-10 -top-14 h-72 w-72 rounded-full border border-white/10" />

        <div className="relative mx-auto max-w-5xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D6A17F]">
            PawsomeAdapt · Rescue Network
          </p>

          <h1 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">
            Become a Rescue Partner
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#D1DAD2] sm:text-base">
            Register your organization or rescue service to connect
            with animals in need. Submit your details to join our
            network of verified rescue providers.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-[#E1E8E0]">
              Provider verification
            </span>
            <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-[#E1E8E0]">
              Rescue assignments
            </span>
            <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-[#E1E8E0]">
              Community support
            </span>
          </div>
        </div>
      </section>

      {/* FORM CONTENT */}
      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">

          {/* REGISTRATION FORM */}
          <div className="rounded-3xl border border-[#E5E5DA] bg-white p-6 shadow-[0_10px_35px_rgba(38,59,50,0.04)] sm:p-9">

            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B87350]">
                Provider registration
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#263B32]">
                Your organization details
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#849087]">
                Complete the information below to submit your
                verification application.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
              >
                {error}
              </div>
            )}

            {message && (
              <div
                role="status"
                className="mb-6 rounded-xl border border-[#CDE0D0] bg-[#EAF2E9] p-4 text-sm leading-6 text-[#36594A]"
              >
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">

              {/* SECTION 01 */}
              <section>
                <div className="mb-5 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8EEE5] text-xs font-bold text-[#36594A]">
                    01
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-[#263B32]">
                      Provider information
                    </h3>
                    <p className="mt-0.5 text-xs text-[#929A90]">
                      Tell us about your rescue service.
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className={LABEL_CLASS}>
                      Provider Type
                    </label>
                    <select
                      name="providerType"
                      value={formData.providerType}
                      onChange={handleChange}
                      className={INPUT_CLASS}
                      required
                    >
                      <option value="Rescuer">Rescuer</option>
                      <option value="Animal Shelter">Animal Shelter</option>
                      <option value="NGO">NGO</option>
                      <option value="Veterinarian">Veterinarian</option>
                    </select>
                  </div>

                  <div>
                    <label className={LABEL_CLASS}>
                      Organization / Provider Name
                    </label>
                    <input
                      name="organizationName"
                      value={formData.organizationName}
                      onChange={handleChange}
                      className={INPUT_CLASS}
                      placeholder="Enter organization or provider name"
                      required
                    />
                  </div>

                  <div>
                    <label className={LABEL_CLASS}>
                      Contact Person
                    </label>
                    <input
                      name="contactPerson"
                      value={formData.contactPerson}
                      onChange={handleChange}
                      className={INPUT_CLASS}
                      placeholder="Enter contact person's name"
                      required
                    />
                  </div>
                </div>
              </section>

              <div className="border-t border-[#ECECE4]" />

              {/* SECTION 02 */}
              <section>
                <div className="mb-5 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0E2D8] text-xs font-bold text-[#A66A4B]">
                    02
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-[#263B32]">
                      Contact details
                    </h3>
                    <p className="mt-0.5 text-xs text-[#929A90]">
                      How can the rescue network reach you?
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={LABEL_CLASS}>
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      className={INPUT_CLASS}
                      placeholder="10-digit phone number"
                      maxLength={10}
                      inputMode="numeric"
                      required
                    />
                    <p className="mt-2 text-xs text-[#929A90]">
                      Enter a valid 10-digit number.
                    </p>
                  </div>

                  <div>
                    <label className={LABEL_CLASS}>
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={INPUT_CLASS}
                      placeholder="Enter email address"
                      required
                    />
                  </div>
                </div>
              </section>

              <div className="border-t border-[#ECECE4]" />

              {/* SECTION 03 */}
              <section>
                <div className="mb-5 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8EEE5] text-xs font-bold text-[#36594A]">
                    03
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-[#263B32]">
                      Service location
                    </h3>
                    <p className="mt-0.5 text-xs text-[#929A90]">
                      Define the area where you provide assistance.
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className={LABEL_CLASS}>
                      Service Location / Address
                    </label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      className={`${INPUT_CLASS} resize-y`}
                      rows={3}
                      placeholder="Enter your service area address"
                      required
                    />
                  </div>

                  <div>
                    <div className="mb-3">
                      <label className={LABEL_CLASS}>
                        GPS Coordinates
                      </label>
                      <p className="text-xs leading-5 text-[#929A90]">
                        Optional. Providing both coordinates can help
                        with location-based rescue assignments.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-xs font-medium text-[#78847A]">
                          Latitude
                        </label>
                        <input
                          type="number"
                          step="any"
                          name="latitude"
                          value={formData.latitude}
                          onChange={handleChange}
                          className={INPUT_CLASS}
                          placeholder="e.g. 12.9716"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-medium text-[#78847A]">
                          Longitude
                        </label>
                        <input
                          type="number"
                          step="any"
                          name="longitude"
                          value={formData.longitude}
                          onChange={handleChange}
                          className={INPUT_CLASS}
                          placeholder="e.g. 77.5946"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className={LABEL_CLASS}>
                      Service Radius (km)
                    </label>
                    <input
                      type="number"
                      name="serviceRadius"
                      min="1"
                      max="200"
                      value={formData.serviceRadius}
                      onChange={handleChange}
                      className={INPUT_CLASS}
                      required
                    />
                    <p className="mt-2 text-xs text-[#929A90]">
                      Choose the approximate distance you can cover.
                    </p>
                  </div>
                </div>
              </section>

              <div className="border-t border-[#ECECE4]" />

              {/* SECTION 04 */}
              <section>
                <div className="mb-5 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0E2D8] text-xs font-bold text-[#A66A4B]">
                    04
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-[#263B32]">
                      About your services
                    </h3>
                    <p className="mt-0.5 text-xs text-[#929A90]">
                      Share a little about the work you do.
                    </p>
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className={`${INPUT_CLASS} resize-y`}
                    rows={4}
                    placeholder="Describe your rescue services, experience, treatment facilities or support activities..."
                  />
                </div>
              </section>

              {/* SUBMIT */}
              <div className="rounded-2xl bg-[#F5F5EF] p-5 sm:p-6">
                <p className="text-xs leading-6 text-[#78847A]">
                  By submitting, your details will be sent to the
                  PawsomeAdapt admin team for verification. You can
                  receive rescue assignments after approval.
                </p>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-5 flex w-full items-center justify-center gap-3 rounded-full bg-[#36594A] px-7 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#263B32] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Submitting Application...
                    </>
                  ) : (
                    <>
                      Submit Provider Application
                      <span>→</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>

          {/* SIDE INFORMATION */}
          <aside className="space-y-5 lg:sticky lg:top-24">

            <div className="rounded-3xl bg-[#E8EEE5] p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl font-bold text-[#36594A]">
                01
              </div>

              <h3 className="mt-5 text-lg font-bold text-[#263B32]">
                Submit your details
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#718075]">
                Complete the registration form with your provider,
                contact and service information.
              </p>
            </div>

            <div className="rounded-3xl bg-[#F0E2D8] p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl font-bold text-[#A66A4B]">
                02
              </div>

              <h3 className="mt-5 text-lg font-bold text-[#263B32]">
                Admin verification
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#856C5E]">
                Your application will be reviewed by the
                PawsomeAdapt administrator.
              </p>
            </div>

            <div className="rounded-3xl bg-[#263B32] p-6 text-white">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D6A17F]">
                Our mission
              </p>

              <h3 className="mt-3 text-xl font-bold leading-snug">
                Better care begins with people who care.
              </h3>

              <p className="mt-3 text-sm leading-6 text-[#D1DAD2]">
                Every verified provider strengthens the rescue
                network and helps vulnerable animals receive
                the support they need.
              </p>
            </div>

          </aside>
        </div>
      </main>
    </div>
  );
}

export default ProviderRegistration;
