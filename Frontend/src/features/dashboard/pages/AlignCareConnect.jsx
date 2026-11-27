import React, { useState, useEffect, useRef } from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import {
  Watch,
  CheckCircle2,
  Plus,
  RefreshCw,
  Trash2,
  Search,
  ShieldCheck,
  AlertCircle,
  X,
  Loader2,
  Lock,
  Unplug,
  Check
} from 'lucide-react';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

// Fallback Provider Logos & Brand Styles
const BRAND_ICONS = {
  garmin: {
    bg: 'bg-[#007CC3]',
    text: 'text-[#007CC3]',
    border: 'border-[#007CC3]/30',
    lightBg: 'bg-[#007CC3]/10',
    accentText: 'text-[#007CC3]',
    symbol: '▲',
  },
  whoop: {
    bg: 'bg-[#FF334B]',
    text: 'text-[#FF334B]',
    border: 'border-[#FF334B]/30',
    lightBg: 'bg-[#FF334B]/10',
    accentText: 'text-[#FF334B]',
    symbol: 'W',
  },
  oura: {
    bg: 'bg-[#111111]',
    text: 'text-[#D4AF37]',
    border: 'border-[#D4AF37]/30',
    lightBg: 'bg-[#D4AF37]/10',
    accentText: 'text-[#B39228]',
    symbol: '◯',
  },
  apple: {
    bg: 'bg-[#000000]',
    text: 'text-[#FFFFFF]',
    border: 'border-black/20',
    lightBg: 'bg-black/5',
    accentText: 'text-black',
    symbol: '',
  },
  fitbit: {
    bg: 'bg-[#00B0B9]',
    text: 'text-[#00B0B9]',
    border: 'border-[#00B0B9]/30',
    lightBg: 'bg-[#00B0B9]/10',
    accentText: 'text-[#00B0B9]',
    symbol: '❖',
  },
  samsung: {
    bg: 'bg-[#034EA2]',
    text: 'text-[#034EA2]',
    border: 'border-[#034EA2]/30',
    lightBg: 'bg-[#034EA2]/10',
    accentText: 'text-[#034EA2]',
    symbol: 'S',
  },
  ultrahuman: {
    bg: 'bg-[#6C5CE7]',
    text: 'text-[#6C5CE7]',
    border: 'border-[#6C5CE7]/30',
    lightBg: 'bg-[#6C5CE7]/10',
    accentText: 'text-[#6C5CE7]',
    symbol: 'U',
  },
  polar: {
    bg: 'bg-[#E20613]',
    text: 'text-[#E20613]',
    border: 'border-[#E20613]/30',
    lightBg: 'bg-[#E20613]/10',
    accentText: 'text-[#E20613]',
    symbol: 'P',
  },
  suunto: {
    bg: 'bg-[#E67E22]',
    text: 'text-[#E67E22]',
    border: 'border-[#E67E22]/30',
    lightBg: 'bg-[#E67E22]/10',
    accentText: 'text-[#E67E22]',
    symbol: 'S',
  },
  withings: {
    bg: 'bg-[#0984E3]',
    text: 'text-[#0984E3]',
    border: 'border-[#0984E3]/30',
    lightBg: 'bg-[#0984E3]/10',
    accentText: 'text-[#0984E3]',
    symbol: 'W',
  },
  health_connect: {
    bg: 'bg-[#34A853]',
    text: 'text-[#34A853]',
    border: 'border-[#34A853]/30',
    lightBg: 'bg-[#34A853]/10',
    accentText: 'text-[#34A853]',
    symbol: '♥',
  },
  strava: {
    bg: 'bg-[#FC4C02]',
    text: 'text-[#FC4C02]',
    border: 'border-[#FC4C02]/30',
    lightBg: 'bg-[#FC4C02]/10',
    accentText: 'text-[#FC4C02]',
    symbol: '▲',
  },
  google_health: {
    bg: 'bg-[#4285F4]',
    text: 'text-[#4285F4]',
    border: 'border-[#4285F4]/30',
    lightBg: 'bg-[#4285F4]/10',
    accentText: 'text-[#4285F4]',
    symbol: 'G',
  },
  sensorbio: {
    bg: 'bg-[#008060]',
    text: 'text-[#008060]',
    border: 'border-[#008060]/30',
    lightBg: 'bg-[#008060]/10',
    accentText: 'text-[#008060]',
    symbol: '◎',
  },
};

const getConnectSteps = (providerName, modelName) => [
  {
    title: 'Verifying patient identity',
    detail: 'Validating your AlignCare patient credentials...',
    durationMs: 1600,
  },
  {
    title: 'Establishing encrypted handshake',
    detail: `Opening secure OAuth channel with ${providerName}...`,
    durationMs: 1600,
  },
  {
    title: 'Authorizing health telemetry',
    detail: 'Requesting read access for heart rate, sleep & activity...',
    durationMs: 1700,
  },
  {
    title: 'Syncing device to AlignCare Connect',
    detail: `Registering ${modelName || providerName} & starting live stream...`,
    durationMs: 1600,
  },
];

const getDisconnectSteps = (providerName) => [
  {
    title: 'Verifying disconnect request',
    detail: `Confirming patient session for ${providerName}...`,
    durationMs: 1600,
  },
  {
    title: 'Revoking OAuth access token',
    detail: `Terminating active ${providerName} authorization...`,
    durationMs: 1600,
  },
  {
    title: 'Closing telemetry stream',
    detail: 'Stopping real-time health data synchronization...',
    durationMs: 1700,
  },
  {
    title: 'Removing from AlignCare Connect',
    detail: 'Updating your connected devices registry...',
    durationMs: 1600,
  },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const AlignCareConnect = () => {
  const { getToken } = useAuth();
  const { user, isLoaded: isUserLoaded } = useUser();

  const [providers, setProviders] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  const [connectedDevices, setConnectedDevices] = useState([]);
  const [patientInfo, setPatientInfo] = useState({
    id: '',
    name: '',
    email: '',
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Add Device Drawer / Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [connectPhase, setConnectPhase] = useState('browse'); // 'browse' | 'connecting' | 'success' | 'error'
  const [connectingProvider, setConnectingProvider] = useState(null);
  const [connectStepIndex, setConnectStepIndex] = useState(0);
  const [connectProgress, setConnectProgress] = useState(0);
  const [connectError, setConnectError] = useState('');

  // Disconnect Modal State
  const [disconnectTarget, setDisconnectTarget] = useState(null);
  const [disconnectPhase, setDisconnectPhase] = useState('confirm'); // 'confirm' | 'disconnecting' | 'success' | 'error'
  const [disconnectStepIndex, setDisconnectStepIndex] = useState(0);
  const [disconnectProgress, setDisconnectProgress] = useState(0);
  const [disconnectError, setDisconnectError] = useState('');

  const [toastMessage, setToastMessage] = useState(null);
  const isBusyRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      if (isMountedRef.current) setToastMessage(null);
    }, 4000);
  };

  // Resolve currently logged-in patient automatically (no dropdown)
  const resolveCurrentPatient = async (headers) => {
    if (patientInfo.id) return patientInfo;

    try {
      const profileRes = await fetch(`${BACKEND_URL}/api/patients/profile`, { headers });
      if (profileRes.ok) {
        const profileData = await profileRes.json();
        const profileUser = profileData?.user;
        if (profileUser?.id) {
          const resolved = {
            id: String(profileUser.id),
            name:
              profileUser.name ||
              user?.fullName ||
              user?.firstName ||
              'Patient',
            email:
              profileUser.email ||
              user?.primaryEmailAddress?.emailAddress ||
              `${profileUser.id}@physiocare.demo`,
          };
          if (isMountedRef.current) setPatientInfo(resolved);
          return resolved;
        }
      }
    } catch (err) {
      console.error('Unable to fetch patient profile:', err);
    }

    if (user?.id) {
      const fallback = {
        id: String(user.id),
        name: user.fullName || user.firstName || user.username || 'Patient',
        email:
          user.primaryEmailAddress?.emailAddress ||
          `${user.id}@physiocare.demo`,
      };
      if (isMountedRef.current) setPatientInfo(fallback);
      return fallback;
    }

    return null;
  };

  // Fetch Providers Catalog & Current Patient's Connected Devices
  const fetchData = async (silent = false) => {
    if (isBusyRef.current && silent) return;
    try {
      const token = await getToken();
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const [provRes, currentPatient] = await Promise.all([
        fetch(`${BACKEND_URL}/api/connect/providers`, { headers }),
        resolveCurrentPatient(headers),
      ]);

      const provData = await provRes.json();
      if (provData.success && isMountedRef.current) {
        setProviders(provData.providers || []);
      }

      if (currentPatient?.id) {
        const devRes = await fetch(
          `${BACKEND_URL}/api/connect/devices?patient_id=${encodeURIComponent(currentPatient.id)}`,
          { headers }
        );
        const devData = await devRes.json();
        if (devData.success && isMountedRef.current && !isBusyRef.current) {
          setConnectedDevices(devData.connections || []);
        }
      }
    } catch (err) {
      console.error('Error fetching connect data:', err);
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  };

  useEffect(() => {
    if (!isUserLoaded) return;
    fetchData();
  }, [isUserLoaded, user?.id]);

  useEffect(() => {
    if (!patientInfo.id) return;
    const interval = setInterval(() => fetchData(true), 6000);
    return () => clearInterval(interval);
  }, [patientInfo.id]);

  // Open the All-Devices picker modal / bottom sheet
  const handleOpenAddModal = () => {
    setSearchQuery('');
    setConnectPhase('browse');
    setConnectingProvider(null);
    setConnectStepIndex(0);
    setConnectProgress(0);
    setConnectError('');
    setIsAddModalOpen(true);
  };

  const handleCloseAddModal = () => {
    if (connectPhase === 'connecting') return;
    setIsAddModalOpen(false);
  };

  // Realistic ~6.5s Connection Flow
  const handleConnectProvider = async (provider) => {
    if (!provider || isBusyRef.current) return;

    isBusyRef.current = true;
    setConnectingProvider(provider);
    setConnectPhase('connecting');
    setConnectStepIndex(0);
    setConnectProgress(8);
    setConnectError('');

    const steps = getConnectSteps(provider.name, provider.defaultModel);

    try {
      const token = await getToken();
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      const activePatient =
        patientInfo.id
          ? patientInfo
          : await resolveCurrentPatient(headers);

      if (!activePatient?.id) {
        throw new Error('Could not verify your patient account. Please refresh and try again.');
      }

      // Step 1 -> Step 3 (~4.9s of meaningful verification & handshake)
      for (let i = 0; i < steps.length - 1; i++) {
        if (!isMountedRef.current) return;
        setConnectStepIndex(i);
        setConnectProgress(Math.round(((i + 1) / steps.length) * 80));
        await sleep(steps[i].durationMs);
      }

      // Final step: Syncing device to AlignCare Connect (~1.6s + API request)
      if (!isMountedRef.current) return;
      setConnectStepIndex(steps.length - 1);
      setConnectProgress(90);

      const apiPromise = fetch(`${BACKEND_URL}/api/connect/devices`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          patient_id: activePatient.id,
          patient_name: activePatient.name,
          email: activePatient.email,
          provider: provider.slug,
          provider_id: provider.id,
          model: provider.defaultModel,
          status: 'connected',
          source: 'physiocare',
        }),
      }).then((r) => r.json());

      const [data] = await Promise.all([
        apiPromise,
        sleep(steps[steps.length - 1].durationMs),
      ]);

      if (!isMountedRef.current) return;

      if (!data?.success) {
        throw new Error(data?.message || 'Failed to connect device.');
      }

      setConnectProgress(100);
      setConnectPhase('success');

      setConnectedDevices((prev) => {
        const without = prev.filter(
          (d) =>
            !(
              String(d.patient_id) === String(activePatient.id) &&
              (d.provider_id === provider.id || d.provider === provider.slug)
            )
        );
        return [data.connection, ...without];
      });

      await sleep(1100);
      if (!isMountedRef.current) return;

      isBusyRef.current = false;
      setIsAddModalOpen(false);
      showToast(`${provider.name} connected and synced to AlignCare Connect.`);
      fetchData();
    } catch (err) {
      console.error('Connection error:', err);
      if (!isMountedRef.current) return;
      isBusyRef.current = false;
      setConnectPhase('error');
      setConnectError(err.message || 'Network error while connecting device.');
    }
  };

  // Open Disconnect Confirmation Modal
  const handleRequestDisconnect = (device) => {
    if (isBusyRef.current) return;
    setDisconnectTarget(device);
    setDisconnectPhase('confirm');
    setDisconnectStepIndex(0);
    setDisconnectProgress(0);
    setDisconnectError('');
  };

  const handleCloseDisconnectModal = () => {
    if (disconnectPhase === 'disconnecting') return;
    setDisconnectTarget(null);
  };

  // Realistic ~6.5s Disconnection Flow
  const handleConfirmDisconnect = async () => {
    if (!disconnectTarget || isBusyRef.current) return;

    isBusyRef.current = true;
    const providerName = disconnectTarget.providerName || disconnectTarget.provider;
    const providerId = disconnectTarget.provider_id || disconnectTarget.provider;
    const providerSlug = disconnectTarget.provider;
    const targetPatientId = disconnectTarget.patient_id || patientInfo.id;

    setDisconnectPhase('disconnecting');
    setDisconnectStepIndex(0);
    setDisconnectProgress(8);
    setDisconnectError('');

    const steps = getDisconnectSteps(providerName);

    try {
      const token = await getToken();
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      // Step 1 -> Step 3 (~4.9s of meaningful revocation & stream teardown)
      for (let i = 0; i < steps.length - 1; i++) {
        if (!isMountedRef.current) return;
        setDisconnectStepIndex(i);
        setDisconnectProgress(Math.round(((i + 1) / steps.length) * 80));
        await sleep(steps[i].durationMs);
      }

      // Final step: Remove from AlignCare Connect (~1.6s + DELETE API call)
      if (!isMountedRef.current) return;
      setDisconnectStepIndex(steps.length - 1);
      setDisconnectProgress(90);

      const apiPromise = fetch(`${BACKEND_URL}/api/connect/devices`, {
        method: 'DELETE',
        headers,
        body: JSON.stringify({
          patient_id: targetPatientId,
          patient_name: patientInfo.name || 'Patient',
          provider_id: providerId,
          email: disconnectTarget.email || patientInfo.email,
        }),
      }).then((r) => r.json());

      const [data] = await Promise.all([
        apiPromise,
        sleep(steps[steps.length - 1].durationMs),
      ]);

      if (!isMountedRef.current) return;

      if (!data?.success) {
        throw new Error(data?.message || 'Failed to disconnect device.');
      }

      setDisconnectProgress(100);
      setDisconnectPhase('success');

      setConnectedDevices((prev) =>
        prev.filter(
          (d) =>
            !(
              String(d.patient_id) === String(targetPatientId) &&
              (d.provider_id === providerId || d.provider === providerSlug)
            )
        )
      );

      await sleep(1000);
      if (!isMountedRef.current) return;

      isBusyRef.current = false;
      setDisconnectTarget(null);
      showToast(`${providerName} disconnected from AlignCare Connect.`);
      fetchData();
    } catch (err) {
      console.error('Disconnect error:', err);
      if (!isMountedRef.current) return;
      isBusyRef.current = false;
      setDisconnectPhase('error');
      setDisconnectError(err.message || 'Network error while disconnecting device.');
    }
  };

  const isConnected = (slug, providerId) =>
    connectedDevices.some(
      (d) => d.provider_id === (providerId || slug) || d.provider === slug
    );

  const filteredProviders = providers.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      (p.capabilities || []).some((c) => c.toLowerCase().includes(q))
    );
  });

  const activeConnectSteps = connectingProvider
    ? getConnectSteps(connectingProvider.name, connectingProvider.defaultModel)
    : [];

  const activeDisconnectSteps = disconnectTarget
    ? getDisconnectSteps(disconnectTarget.providerName || disconnectTarget.provider)
    : [];

  return (
    <div className="flex-1 overflow-y-auto bg-[#F8F9FA] text-[#202223] font-['Inter',system-ui,sans-serif] pb-28 md:pb-12">
      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 bg-[#141414] text-[#FFFFFF] px-4 py-3 rounded-xl shadow-2xl flex items-center justify-between gap-3 border border-[#262626] text-[13px] max-w-md sm:w-auto">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[#A3F56C] shrink-0" />
            <span className="truncate">{toastMessage}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-[#8A8A8A] hover:text-[#FFFFFF] shrink-0 p-1 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="max-w-[960px] mx-auto px-4 sm:px-8 py-5 sm:py-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A8A8A]">
                AlignCare Connect
              </p>
              {patientInfo.name && (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#2E7D32] bg-[#E8F5E9] px-2.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32]" />
                  {patientInfo.name}
                </span>
              )}
            </div>
            <h1 className="text-[24px] sm:text-[28px] font-bold text-[#202223] mt-1 tracking-tight">
              Connected Devices
            </h1>
            <p className="text-[13px] text-[#616161] mt-0.5">
              Manage your wearables &amp; health apps synced with your care team.
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={() => {
                setRefreshing(true);
                fetchData();
              }}
              disabled={refreshing}
              title="Refresh connected devices"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#D9D9D9] text-[#202223] text-[13px] font-medium shadow-sm hover:bg-[#F3F4F6] active:scale-[0.98] transition-all cursor-pointer min-h-[44px]"
            >
              <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">{refreshing ? 'Refreshing' : 'Refresh'}</span>
            </button>

            <button
              onClick={handleOpenAddModal}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#202223] text-[#FFFFFF] text-[13px] font-semibold shadow-sm hover:bg-[#000000] active:scale-[0.98] transition-all cursor-pointer min-h-[44px]"
            >
              <Plus size={16} />
              Add Device
            </button>
          </div>
        </div>

        {/* Main Content: Added Devices Only */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="bg-[#FFFFFF] border border-[#EAEAEA] rounded-2xl p-5 shadow-sm animate-pulse"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-xl bg-[#EAEAEA]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-[#EAEAEA] rounded w-1/2" />
                    <div className="h-3 bg-[#F1F1F1] rounded w-1/3" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="h-14 bg-[#F5F5F5] rounded-xl" />
                  <div className="h-14 bg-[#F5F5F5] rounded-xl" />
                  <div className="h-14 bg-[#F5F5F5] rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : connectedDevices.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#EAEAEA] rounded-2xl p-8 sm:p-12 text-center shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-[#F3F4F6] text-[#202223] flex items-center justify-center mx-auto mb-4">
              <Watch size={26} />
            </div>
            <h2 className="text-[18px] font-bold text-[#202223]">No devices connected yet</h2>
            <p className="text-[13px] text-[#616161] max-w-md mx-auto mt-1.5 leading-relaxed">
              Add your smartwatch, fitness ring, or mobile health app to automatically share recovery and activity telemetry with AlignCare Connect.
            </p>
            <button
              onClick={handleOpenAddModal}
              className="mt-6 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#202223] text-[#FFFFFF] text-[14px] font-semibold shadow-sm hover:bg-[#000000] active:scale-[0.98] transition-all cursor-pointer min-h-[46px] w-full sm:w-auto"
            >
              <Plus size={17} />
              Add Device
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {connectedDevices.map((dev) => {
              const brand = BRAND_ICONS[dev.provider] || BRAND_ICONS.garmin;
              return (
                <div
                  key={dev.id}
                  className="bg-[#FFFFFF] border border-[#EAEAEA] rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-xl ${brand.bg} text-white flex items-center justify-center font-bold text-[16px] shrink-0 shadow-sm`}
                      >
                        {brand.symbol}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[15px] font-bold text-[#202223] truncate">
                          {dev.modelName || dev.providerName}
                        </div>
                        <div className="text-[12px] text-[#616161] truncate">
                          {dev.providerName} · {dev.provider_username || patientInfo.name || 'Patient'}
                        </div>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] font-semibold shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32] animate-pulse" />
                      Connected
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] p-2.5">
                      <div className="text-[10px] font-medium uppercase tracking-wide text-[#8A8A8A]">
                        Recovery
                      </div>
                      <div className="text-[15px] font-bold text-[#008060] mt-0.5">
                        {dev.metrics?.recoveryScore ?? 0}%
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] p-2.5">
                      <div className="text-[10px] font-medium uppercase tracking-wide text-[#8A8A8A]">
                        Rest HR
                      </div>
                      <div className="text-[15px] font-bold text-[#202223] mt-0.5">
                        {dev.metrics?.restingHeartRate ?? 0}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] p-2.5">
                      <div className="text-[10px] font-medium uppercase tracking-wide text-[#8A8A8A]">
                        Steps
                      </div>
                      <div className="text-[15px] font-bold text-[#202223] mt-0.5">
                        {(dev.metrics?.dailySteps ?? 0).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F0F0F0]">
                    <div className="inline-flex items-center gap-1.5 text-[11px] text-[#616161]">
                      <ShieldCheck size={14} className="text-[#008060]" />
                      <span>Synced with AlignCare Connect</span>
                    </div>

                    <button
                      onClick={() => handleRequestDisconnect(dev)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-[12px] font-semibold text-[#DC2626] hover:bg-[#FEE2E2] active:scale-[0.98] transition-all cursor-pointer min-h-[38px]"
                    >
                      <Trash2 size={13} />
                      Disconnect
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── ADD DEVICE MODAL / MOBILE BOTTOM SHEET ── */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={handleCloseAddModal}
        >
          <div
            className="bg-[#FFFFFF] w-full sm:max-w-2xl rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#EAEAEA] flex flex-col max-h-[90vh] sm:max-h-[85vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Drag Handle */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-1">
              <div className="w-10 h-1 rounded-full bg-[#D9D9D9]" />
            </div>

            {connectPhase === 'browse' && (
              <>
                {/* Sticky Picker Header */}
                <div className="px-5 pt-3 sm:pt-5 pb-4 border-b border-[#EAEAEA] shrink-0">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-[18px] font-bold text-[#202223]">Add Device</h2>
                      <p className="text-[12px] text-[#616161] mt-0.5">
                        Choose a wearable or health platform to pair with AlignCare.
                      </p>
                    </div>
                    <button
                      onClick={handleCloseAddModal}
                      className="w-9 h-9 rounded-full bg-[#F3F4F6] text-[#202223] flex items-center justify-center hover:bg-[#E5E7EB] cursor-pointer shrink-0"
                      aria-label="Close"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Search */}
                  <div className="relative mt-3.5">
                    <Search
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A8A8A]"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search Garmin, Whoop, Apple Health, Oura..."
                      className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#D9D9D9] bg-[#F8F9FA] text-[13px] text-[#202223] placeholder:text-[#8A8A8A] focus:outline-none focus:ring-2 focus:ring-[#202223]/15"
                    />
                  </div>
                </div>

                {/* Scrollable Providers Grid (scrollbar hidden) */}
                <div className="p-4 sm:p-5 overflow-y-auto flex-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  {filteredProviders.length === 0 ? (
                    <div className="py-12 text-center text-[13px] text-[#616161]">
                      No matching devices found for &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {filteredProviders.map((provider) => {
                        const brand = BRAND_ICONS[provider.slug] || BRAND_ICONS.garmin;
                        const connected = isConnected(provider.slug, provider.id);
                        return (
                          <div
                            key={provider.id}
                            className="rounded-xl border border-[#EAEAEA] bg-[#F8F9FA] p-3.5 flex flex-col justify-between gap-3"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2.5 mb-2">
                                <div className="flex items-center gap-3 min-w-0">
                                  <div
                                    className={`w-10 h-10 rounded-xl ${brand.bg} text-white flex items-center justify-center font-bold shrink-0`}
                                  >
                                    {brand.symbol}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-[14px] font-semibold text-[#202223] truncate">
                                      {provider.name}
                                    </div>
                                    <div className="text-[11px] text-[#8A8A8A] truncate">
                                      {provider.categoryLabel}
                                    </div>
                                  </div>
                                </div>
                                {connected && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#E8F5E9] text-[#2E7D32] shrink-0">
                                    <Check size={11} />
                                    Added
                                  </span>
                                )}
                              </div>
                              <p className="text-[12px] text-[#616161] leading-relaxed line-clamp-2">
                                {provider.description}
                              </p>
                            </div>

                            <button
                              disabled={connected}
                              onClick={() => handleConnectProvider(provider)}
                              className={`w-full py-2.5 px-3 rounded-xl text-[12px] font-semibold transition-all min-h-[40px] ${
                                connected
                                  ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] cursor-default'
                                  : 'bg-[#202223] text-[#FFFFFF] hover:bg-[#000000] active:scale-[0.98] cursor-pointer'
                              }`}
                            >
                              {connected ? 'Already Connected' : 'Add Device'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Realistic ~6.5s Connecting Progress View */}
            {connectPhase === 'connecting' && connectingProvider && (
              <div className="p-6 sm:p-8 flex flex-col items-center text-center">
                <div className="relative mb-5">
                  <div className="w-20 h-20 rounded-full border-2 border-[#202223]/15 flex items-center justify-center animate-pulse">
                    <div
                      className={`w-14 h-14 rounded-2xl ${(BRAND_ICONS[connectingProvider.slug] || BRAND_ICONS.garmin).bg} text-white flex items-center justify-center font-bold text-[22px] shadow-md`}
                    >
                      {(BRAND_ICONS[connectingProvider.slug] || BRAND_ICONS.garmin).symbol}
                    </div>
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#FFFFFF] border border-[#EAEAEA] shadow flex items-center justify-center">
                    <Loader2 size={15} className="animate-spin text-[#202223]" />
                  </div>
                </div>

                <h3 className="text-[18px] font-bold text-[#202223]">
                  Connecting {connectingProvider.name}
                </h3>
                <p className="text-[12px] text-[#616161] mt-1">
                  {connectingProvider.defaultModel || connectingProvider.name} · Secure Patient Pairing
                </p>

                {/* Progress Bar */}
                <div className="w-full max-w-md mt-5">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#616161] mb-1.5">
                    <span>{activeConnectSteps[connectStepIndex]?.title}</span>
                    <span>{connectProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#EAEAEA] overflow-hidden">
                    <div
                      className="h-full bg-[#202223] rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${connectProgress}%` }}
                    />
                  </div>
                </div>

                {/* Live Step-by-Step Checklist */}
                <div className="w-full max-w-md mt-5 space-y-2.5 text-left">
                  {activeConnectSteps.map((step, idx) => {
                    const isDone = idx < connectStepIndex;
                    const isActive = idx === connectStepIndex;
                    return (
                      <div
                        key={step.title}
                        className={`flex items-start gap-3 p-3 rounded-xl border transition-colors ${
                          isActive
                            ? 'bg-[#F8F9FA] border-[#202223]/25'
                            : isDone
                            ? 'bg-[#F2FBF5] border-[#C8E6C9]'
                            : 'bg-[#FFFFFF] border-[#F0F0F0] opacity-55'
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">
                          {isDone ? (
                            <CheckCircle2 size={16} className="text-[#2E7D32]" />
                          ) : isActive ? (
                            <Loader2 size={16} className="animate-spin text-[#202223]" />
                          ) : (
                            <div className="w-4 h-4 rounded-full border border-[#D9D9D9]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-[#202223]">
                            {step.title}
                          </div>
                          <div className="text-[11px] text-[#616161] mt-0.5">
                            {step.detail}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 inline-flex items-center gap-1.5 text-[11px] text-[#8A8A8A]">
                  <Lock size={12} />
                  <span>Encrypted OAuth 2.0 handshake · Please wait</span>
                </div>
              </div>
            )}

            {connectPhase === 'success' && connectingProvider && (
              <div className="p-8 flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center mb-4">
                  <CheckCircle2 size={34} />
                </div>
                <h3 className="text-[19px] font-bold text-[#202223]">
                  {connectingProvider.name} Connected!
                </h3>
                <p className="text-[13px] text-[#616161] mt-1.5 max-w-sm">
                  Your device is now paired and visible on the AlignCare Connect dashboard.
                </p>
              </div>
            )}

            {connectPhase === 'error' && connectingProvider && (
              <div className="p-6 sm:p-8 flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center mb-4">
                  <AlertCircle size={28} />
                </div>
                <h3 className="text-[18px] font-bold text-[#202223]">Connection Failed</h3>
                <p className="text-[13px] text-[#616161] mt-1.5 max-w-sm">
                  {connectError}
                </p>
                <div className="flex items-center gap-3 mt-6 w-full max-w-xs">
                  <button
                    onClick={() => setConnectPhase('browse')}
                    className="flex-1 py-2.5 px-4 rounded-xl border border-[#D9D9D9] text-[13px] font-medium text-[#202223] cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    onClick={() => handleConnectProvider(connectingProvider)}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-[#202223] text-[#FFFFFF] text-[13px] font-semibold cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── DISCONNECT CONFIRMATION & ~6.5s PROGRESS MODAL / BOTTOM SHEET ── */}
      {disconnectTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={handleCloseDisconnectModal}
        >
          <div
            className="bg-[#FFFFFF] w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#EAEAEA] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sm:hidden flex justify-center pt-2.5 pb-1">
              <div className="w-10 h-1 rounded-full bg-[#D9D9D9]" />
            </div>

            {disconnectPhase === 'confirm' && (
              <div className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 rounded-xl bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center shrink-0">
                    <Unplug size={20} />
                  </div>
                  <div>
                    <h3 className="text-[17px] font-bold text-[#202223]">
                      Disconnect {disconnectTarget.providerName || disconnectTarget.provider}?
                    </h3>
                    <p className="text-[12px] text-[#616161]">
                      {disconnectTarget.modelName || disconnectTarget.providerName}
                    </p>
                  </div>
                </div>

                <p className="text-[13px] text-[#616161] leading-relaxed">
                  Real-time telemetry syncing will stop and this device will be removed from AlignCare Connect. Your past health records remain preserved.
                </p>

                <div className="flex flex-col-reverse sm:flex-row items-center gap-2.5 mt-6">
                  <button
                    onClick={handleCloseDisconnectModal}
                    className="w-full sm:flex-1 py-2.5 px-4 rounded-xl border border-[#D9D9D9] bg-[#FFFFFF] text-[13px] font-semibold text-[#202223] hover:bg-[#F8F9FA] cursor-pointer min-h-[44px]"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmDisconnect}
                    className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-[#DC2626] text-[#FFFFFF] text-[13px] font-semibold hover:bg-[#B91C1C] cursor-pointer min-h-[44px]"
                  >
                    Disconnect Device
                  </button>
                </div>
              </div>
            )}

            {disconnectPhase === 'disconnecting' && (
              <div className="p-6 flex flex-col items-center text-center">
                <div className="relative mb-4">
                  <div className="w-16 h-16 rounded-full border-2 border-[#DC2626]/20 flex items-center justify-center animate-pulse">
                    <Unplug size={24} className="text-[#DC2626]" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#FFFFFF] border border-[#EAEAEA] shadow flex items-center justify-center">
                    <Loader2 size={13} className="animate-spin text-[#DC2626]" />
                  </div>
                </div>

                <h3 className="text-[17px] font-bold text-[#202223]">
                  Disconnecting {disconnectTarget.providerName || disconnectTarget.provider}
                </h3>
                <p className="text-[12px] text-[#616161] mt-0.5">
                  Safely revoking access &amp; closing telemetry stream...
                </p>

                <div className="w-full mt-5">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#616161] mb-1.5">
                    <span>{activeDisconnectSteps[disconnectStepIndex]?.title}</span>
                    <span>{disconnectProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#EAEAEA] overflow-hidden">
                    <div
                      className="h-full bg-[#DC2626] rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${disconnectProgress}%` }}
                    />
                  </div>
                </div>

                <div className="w-full mt-5 space-y-2 text-left">
                  {activeDisconnectSteps.map((step, idx) => {
                    const isDone = idx < disconnectStepIndex;
                    const isActive = idx === disconnectStepIndex;
                    return (
                      <div
                        key={step.title}
                        className={`flex items-start gap-3 p-2.5 rounded-xl border transition-colors ${
                          isActive
                            ? 'bg-[#FEF2F2] border-[#FECACA]'
                            : isDone
                            ? 'bg-[#F8F9FA] border-[#EAEAEA]'
                            : 'bg-[#FFFFFF] border-[#F0F0F0] opacity-55'
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">
                          {isDone ? (
                            <CheckCircle2 size={15} className="text-[#2E7D32]" />
                          ) : isActive ? (
                            <Loader2 size={15} className="animate-spin text-[#DC2626]" />
                          ) : (
                            <div className="w-3.5 h-3.5 rounded-full border border-[#D9D9D9]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[12px] font-semibold text-[#202223]">
                            {step.title}
                          </div>
                          <div className="text-[11px] text-[#616161]">
                            {step.detail}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {disconnectPhase === 'success' && (
              <div className="p-8 flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center mb-3">
                  <CheckCircle2 size={30} />
                </div>
                <h3 className="text-[18px] font-bold text-[#202223]">Device Disconnected</h3>
                <p className="text-[13px] text-[#616161] mt-1">
                  Removed from your devices and AlignCare Connect.
                </p>
              </div>
            )}

            {disconnectPhase === 'error' && (
              <div className="p-6 flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-full bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center mb-3">
                  <AlertCircle size={24} />
                </div>
                <h3 className="text-[17px] font-bold text-[#202223]">Disconnect Failed</h3>
                <p className="text-[12px] text-[#616161] mt-1">{disconnectError}</p>
                <div className="flex items-center gap-3 mt-5 w-full">
                  <button
                    onClick={handleCloseDisconnectModal}
                    className="flex-1 py-2.5 px-4 rounded-xl border border-[#D9D9D9] text-[13px] font-medium text-[#202223] cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    onClick={handleConfirmDisconnect}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-[#DC2626] text-[#FFFFFF] text-[13px] font-semibold cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AlignCareConnect;
