
import React, { useState, useEffect } from 'react';

const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://paw-some-pet.onrender.com'
).replace(/\/+$/, '');

const API_URL = `${API_BASE}/api/providers`;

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
      <div className="max-w-xl mx-auto bg-white rounded-2xl shadow p-6">
        <h2 className="text-xl font-bold text-red-600">
          Access Denied
        </h2>
        <p className="text-slate-600 mt-2">
          Only Rescuer and Animal Shelter accounts can register as rescue providers.
        </p>
      </div>
    );
  }

  if (checking) {
    return <p className="text-center p-8">Checking your application...</p>;
  }

  if (application) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow p-6">
        <h2 className="text-2xl font-bold text-slate-900">
          Provider Application
        </h2>

        <div className="mt-5 bg-slate-50 border rounded-xl p-5">
          <p className="font-bold text-lg">
            {application.organizationName}
          </p>

          <p className="text-sm text-slate-600 mt-2">
            Provider Type: {application.providerType}
          </p>

          <p className="text-sm mt-3">
            Verification Status:
            <span className="font-bold text-orange-600 ml-2">
              {application.verificationStatus || 'Pending'}
            </span>
          </p>
        </div>

        <p className="text-sm text-slate-600 mt-4">
          Your application has been submitted. The admin will review it.
          You can receive rescue assignments after verification.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-6 md:p-8">
      <h2 className="text-2xl font-black text-slate-900">
        Register as Rescue Provider
      </h2>

      <p className="text-sm text-slate-500 mt-2 mb-6">
        Submit your details to become a verified rescue partner of PawsomeAdapt.
      </p>

      {error && (
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3 mb-4 text-sm">
          {error}
        </div>
      )}

      {message && (
        <div className="bg-green-50 text-green-700 border border-green-200 rounded-lg p-3 mb-4 text-sm">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">

        <div>
          <label className="block text-sm font-semibold mb-1">
            Provider Type
          </label>
          <select
            name="providerType"
            value={formData.providerType}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
            required
          >
            <option value="Rescuer">Rescuer</option>
            <option value="Animal Shelter">Animal Shelter</option>
            <option value="NGO">NGO</option>
            <option value="Veterinarian">Veterinarian</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">
            Organization / Provider Name
          </label>
          <input
            name="organizationName"
            value={formData.organizationName}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
            placeholder="Enter organization or provider name"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">
            Contact Person
          </label>
          <input
            name="contactPerson"
            value={formData.contactPerson}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
            placeholder="Enter contact person's name"
            required
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1">
              Phone Number
            </label>
            <input
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              placeholder="10-digit phone number"
              maxLength={10}
              inputMode="numeric"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              placeholder="Enter email"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">
            Service Location / Address
          </label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
            rows={3}
            placeholder="Enter your service area address"
            required
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1">
              Latitude (Optional)
            </label>
            <input
              type="number"
              step="any"
              name="latitude"
              value={formData.latitude}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              placeholder="e.g. 12.9716"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">
              Longitude (Optional)
            </label>
            <input
              type="number"
              step="any"
              name="longitude"
              value={formData.longitude}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              placeholder="e.g. 77.5946"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">
            Service Radius (km)
          </label>
          <input
            type="number"
            name="serviceRadius"
            min="1"
            max="200"
            value={formData.serviceRadius}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
            rows={4}
            placeholder="Describe your rescue services (optional)"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg disabled:opacity-60"
        >
          {loading ? 'Submitting...' : 'Submit Provider Application'}
        </button>

      </form>
    </div>
  );
}

export default ProviderRegistration;
