// MediSync AI - Comprehensive Client-Side Application & 16-Slide Showcase Engine

const API_BASE_URL_KEY = 'medisync.apiBaseUrl';
const originalFetch = window.fetch.bind(window);
let lastApiErrorNotification = 0;

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function reportApiFailure(error) {
  const now = Date.now();
  if (now - lastApiErrorNotification < 5000) return;
  lastApiErrorNotification = now;
  const message = error && error.message && error.message.startsWith('Configure the HTTPS API')
    ? error.message
    : 'The MediSync API request failed. Check the server and network connection.';
  showToast(message, 'amber');
}

function getApiBaseUrl() {
  const savedUrl = localStorage.getItem(API_BASE_URL_KEY);
  if (savedUrl) return savedUrl.replace(/\/+$/, '');
  return new URLSearchParams(window.location.search).get('android') === '1'
    ? ''
    : window.location.origin;
}

function getApiUrl(path) {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) throw new Error('Configure the HTTPS API server before using MediSync.');
  return `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
}

window.fetch = (input, options) => {
  if (typeof input === 'string' && input.startsWith('/api/')) {
    try {
      return originalFetch(getApiUrl(input), options)
        .then((response) => {
          if (response.status >= 500) {
            setBackendConnectionStatus(`API error · HTTP ${response.status}`);
            reportApiFailure(new Error(`HTTP ${response.status}`));
          }
          return response;
        })
        .catch((error) => {
          setBackendConnectionStatus('Backend unreachable');
          reportApiFailure(error);
          throw error;
        });
    } catch (error) {
      return Promise.reject(error);
    }
  }
  return originalFetch(input, options);
};

function openBackendSettings(canCancel = true, message = '') {
  const modal = document.getElementById('backend-setup-modal');
  const input = document.getElementById('backend-url-input');
  const cancelButton = document.getElementById('backend-cancel-button');
  const error = document.getElementById('backend-setup-error');
  input.value = getApiBaseUrl();
  error.textContent = message;
  error.classList.toggle('hidden', !message);
  cancelButton.classList.toggle('hidden', !canCancel);
  modal.classList.remove('hidden');
  input.focus();
}

async function saveBackendSettings() {
  const input = document.getElementById('backend-url-input');
  const button = document.getElementById('backend-save-button');
  const error = document.getElementById('backend-setup-error');
  let url;

  try {
    url = new URL(input.value.trim());
  } catch {
    error.textContent = 'Enter a valid HTTPS server address.';
    error.classList.remove('hidden');
    return;
  }

  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    error.textContent = 'Use the HTTPS origin only, without credentials, a path, query, or fragment.';
    error.classList.remove('hidden');
    return;
  }

  button.disabled = true;
  button.textContent = 'Connecting...';
  error.classList.add('hidden');

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 12000);
  try {
    const response = await originalFetch(`${url.origin}/api/analytics`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`The server returned HTTP ${response.status}.`);
    const analytics = await response.json();
    if (!Number.isFinite(analytics.total_patients)) {
      throw new Error('The address responded, but it is not the MediSync API.');
    }

    localStorage.setItem(API_BASE_URL_KEY, url.origin);
    window.location.reload();
  } catch (connectionError) {
    error.textContent = connectionError.name === 'AbortError'
      ? 'Connection timed out. Check the server address and network, then try again.'
      : connectionError.message || 'Could not connect to the MediSync API.';
    error.classList.remove('hidden');
  } finally {
    window.clearTimeout(timeoutId);
    button.disabled = false;
    button.textContent = 'Connect to server';
  }
}

function closeBackendSettings() {
  if (getApiBaseUrl()) {
    document.getElementById('backend-setup-modal').classList.add('hidden');
  }
}

let currentSlide = 0;
let currentPatient = null;
let currentMedicines = [];
let currentPrescriptions = [];
let analyticsSnapshot = null;
let selectedRxForDispense = null;
let opdChart = null;
let medCategoryChart = null;
let rxItemsBuilder = [];

// =========================================================================
// WEB AUDIO SYNTHESIZER (Card Tap, Barcode Beep, Dispense Chime)
// =========================================================================
let audioCtx = null;
function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playSound(type) {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'tap') {
      // Pleasant dual tone RFID tap
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(1760, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    } else if (type === 'beep') {
      // High frequency sharp barcode scanner beep
      osc.type = 'square';
      osc.frequency.setValueAtTime(2400, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.09);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.09);
    } else if (type === 'success') {
      // Major chord dispensing success chime
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2); // G5
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.45);
    }
  } catch (e) {
    // Audio context fallback
  }
}

// =========================================================================
// 16-SLIDE TECHNICAL SHOWCASE DEFINITIONS
// =========================================================================
const slidesData = [
  {
    number: 1,
    title: "AI-Enabled Healthcare Management & Pharmacy Inventory System",
    category: "HACKATHON TECHNICAL SHOWCASE • TITLE SLIDE",
    notes: "Introducing MediSync AI, an end-to-end digital health and pharmacy ecosystem designed for Primary Healthcare Centres (PHCs) and Government Hospitals. Built to eliminate paper bottlenecks, prevent dispensing errors, and stop stockouts before they happen.",
    render: () => `
      <div class="h-full flex flex-col justify-between p-6 bg-slate-900 text-white rounded-xl">
        <div class="flex items-center justify-between border-b border-slate-800 pb-3">
          <span class="px-3 py-1 rounded-full bg-teal-900/80 text-teal-300 font-bold text-xs border border-teal-500/30">⚡ NATIONAL HEALTHTECH HACKATHON 2026</span>
          <span class="text-xs text-slate-400 font-mono">16:9 WIDESCREEN TECHNICAL DECK</span>
        </div>
        <div class="my-auto py-4">
          <h1 class="text-3xl lg:text-4xl font-black tracking-tight text-white leading-tight">
            AI-Enabled Healthcare Management<br>& Pharmacy Inventory System
          </h1>
          <p class="text-slate-300 text-sm mt-3 max-w-3xl leading-relaxed">
            An intelligent, end-to-end digital health platform featuring 6-digit RFID/QR patient identification, real-time doctor-pharmacist prescription sync, AI OCR challan ingestion, and predictive stockout forecasting.
          </p>
          <div class="grid grid-cols-4 gap-3 mt-6">
            <div class="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
              <div class="text-teal-400 font-bold text-xs">📱 6-Digit QR / RFID</div>
              <div class="text-[11px] text-slate-300 mt-1">&lt;0.5s patient tap-in & EHR retrieval</div>
            </div>
            <div class="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
              <div class="text-blue-400 font-bold text-xs">⚡ Real-Time Sync</div>
              <div class="text-[11px] text-slate-300 mt-1">&lt;200ms doctor-to-pharmacy dispatch</div>
            </div>
            <div class="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
              <div class="text-amber-400 font-bold text-xs">📄 AI OCR Ingestor</div>
              <div class="text-[11px] text-slate-300 mt-1">Automated parsing of Govt stock challans</div>
            </div>
            <div class="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
              <div class="text-emerald-400 font-bold text-xs">📈 Shortage Predictor</div>
              <div class="text-[11px] text-slate-300 mt-1">14-day proactive stockout warnings</div>
            </div>
          </div>
        </div>
        <div class="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <div><strong>Platform:</strong> MediSync AI (SwasthyaFlow PHC Suite) | <strong>Dept:</strong> Health & Family Welfare</div>
          <div><strong>Team:</strong> Lead Architect, AI/ML Specialist, Full-Stack Engineer, Clinical Lead</div>
        </div>
      </div>
    `
  },
  {
    number: 2,
    title: "Current Healthcare Management Challenges in Government Hospitals & PHCs",
    category: "PROBLEM CONTEXT & PUBLIC HEALTH BOTTLENECKS",
    notes: "Government hospitals and PHCs handle over 500+ OPD patients daily. Paper records cause long queues, handwriting illegibility leads to dangerous LASA errors, and drug stockouts leave vulnerable patients without essential medicines.",
    render: () => `
      <div class="h-full flex flex-col justify-between">
        <div class="grid grid-cols-3 gap-4 my-auto">
          <div class="p-4 rounded-xl bg-amber-50 border border-amber-200">
            <div class="font-bold text-xs text-amber-900 mb-1">🚨 Extreme OPD Overcrowding</div>
            <p class="text-xs text-amber-950 leading-relaxed">500+ daily OPD footfalls per PHC overwhelm staff. Manual paper tokens cause 2-3 hour wait times and 20% consultation dropouts.</p>
          </div>
          <div class="p-4 rounded-xl bg-blue-50 border border-blue-200">
            <div class="font-bold text-xs text-blue-900 mb-1">✍️ Illegible Handwritten Rx</div>
            <p class="text-xs text-blue-950 leading-relaxed">Ambiguous abbreviations cause dangerous Look-Alike Sound-Alike (LASA) dispensing errors and dosage misunderstandings.</p>
          </div>
          <div class="p-4 rounded-xl bg-rose-50 border border-rose-200">
            <div class="font-bold text-xs text-rose-900 mb-1">📦 Disconnected Stock & Stockouts</div>
            <p class="text-xs text-rose-950 leading-relaxed">Zero connection between doctor cabin and pharmacy shelf. Doctors unwittingly prescribe out-of-stock medicines.</p>
          </div>
          <div class="p-4 rounded-xl bg-amber-50 border border-amber-200">
            <div class="font-bold text-xs text-amber-900 mb-1">📑 Manual Paper Stock Challans</div>
            <p class="text-xs text-amber-950 leading-relaxed">Government drug shipments verified via physical registers. Takes 45+ minutes per batch with frequent ledger discrepancies.</p>
          </div>
          <div class="p-4 rounded-xl bg-blue-50 border border-blue-200">
            <div class="font-bold text-xs text-blue-900 mb-1">⏳ Zero Automated Guidance</div>
            <p class="text-xs text-blue-950 leading-relaxed">Patients receive no digital dosage schedules or pickup queue alerts, resulting in poor treatment adherence.</p>
          </div>
          <div class="p-4 rounded-xl bg-teal-50 border border-teal-200">
            <div class="font-bold text-xs text-teal-900 mb-1">🔒 Governance & Audit Gaps</div>
            <p class="text-xs text-teal-950 leading-relaxed">No digital timestamps or verification hashes, making drug recall tracking and HMIS tallying error-prone.</p>
          </div>
        </div>
      </div>
    `
  },
  {
    number: 3,
    title: "Current Manual Process: Vulnerabilities Across the Care Pathway",
    category: "EXISTING WORKFLOW & FRICTION POINTS",
    notes: "Reviewing the current manual pathway step-by-step: physical tokens, paper cards, handwritten notes, physical walk to pharmacy, manual pill counting, and end-of-day ledger entries.",
    render: () => `
      <div class="h-full flex flex-col justify-between">
        <div class="grid grid-cols-3 gap-3 my-auto">
          <div class="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div class="text-[11px] font-bold text-slate-400">STEP 1</div>
            <div class="font-bold text-xs text-slate-900 mt-0.5">Manual Registration</div>
            <p class="text-[11px] text-slate-600 mt-1">Paper token issued; high risk of duplicate records and lost registration cards.</p>
            <span class="inline-block mt-2 px-2 py-0.5 bg-amber-50 text-amber-700 text-[10px] font-bold rounded">🔴 15-30 min wait</span>
          </div>
          <div class="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div class="text-[11px] font-bold text-slate-400">STEP 2</div>
            <div class="font-bold text-xs text-slate-900 mt-0.5">Paper Medical Records</div>
            <p class="text-[11px] text-slate-600 mt-1">Physical OPD card carried by hand; past allergies and history inaccessible.</p>
            <span class="inline-block mt-2 px-2 py-0.5 bg-amber-50 text-amber-700 text-[10px] font-bold rounded">🔴 Zero historical data</span>
          </div>
          <div class="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div class="text-[11px] font-bold text-slate-400">STEP 3</div>
            <div class="font-bold text-xs text-slate-900 mt-0.5">Handwritten Prescription</div>
            <p class="text-[11px] text-slate-600 mt-1">Doctor writes brand names; no live visibility of pharmacy shelf availability.</p>
            <span class="inline-block mt-2 px-2 py-0.5 bg-rose-50 text-rose-700 text-[10px] font-bold rounded">🔴 Prescribes stockouts</span>
          </div>
          <div class="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div class="text-[11px] font-bold text-slate-400">STEP 4</div>
            <div class="font-bold text-xs text-slate-900 mt-0.5">Pharmacy Handoff</div>
            <p class="text-[11px] text-slate-600 mt-1">Patient physically stands in unmanaged queue; paper slip prone to damage.</p>
            <span class="inline-block mt-2 px-2 py-0.5 bg-amber-50 text-amber-700 text-[10px] font-bold rounded">🔴 45-60 min queue</span>
          </div>
          <div class="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div class="text-[11px] font-bold text-slate-400">STEP 5</div>
            <div class="font-bold text-xs text-slate-900 mt-0.5">Manual Dispensing</div>
            <p class="text-[11px] text-slate-600 mt-1">Pharmacist deciphers handwriting; manual pill counting causes cognitive fatigue.</p>
            <span class="inline-block mt-2 px-2 py-0.5 bg-rose-50 text-rose-700 text-[10px] font-bold rounded">🔴 Dispensing error risk</span>
          </div>
          <div class="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div class="text-[11px] font-bold text-slate-400">STEP 6</div>
            <div class="font-bold text-xs text-slate-900 mt-0.5">End-of-Day Stock Ledger</div>
            <p class="text-[11px] text-slate-600 mt-1">Stock deducted via paper registers; discrepancies discovered weeks later.</p>
            <span class="inline-block mt-2 px-2 py-0.5 bg-amber-50 text-amber-700 text-[10px] font-bold rounded">🔴 Delayed reporting</span>
          </div>
        </div>
      </div>
    `
  },
  {
    number: 4,
    title: "Integrated Digital Healthcare Platform Overview",
    category: "SYSTEM ARCHITECTURE & VALUE PROPOSITION",
    notes: "MediSync AI connects Reception, Doctor Cabins, AI Engine, Pharmacy, and Patient Mobile Channels into one unified real-time loop.",
    render: () => `
      <div class="h-full flex flex-col justify-between">
        <div class="grid grid-cols-3 gap-4 my-auto">
          <div class="p-4 bg-teal-50/70 border border-teal-200 rounded-xl">
            <div class="font-bold text-xs text-teal-900 mb-2">1. SMART PATIENT IDENTIFIER</div>
            <ul class="text-xs text-slate-700 space-y-2">
              <li>✓ <strong>6-Digit Short Code</strong> for fast verbal lookup</li>
              <li>✓ <strong>13.56 MHz RFID/NFC</strong> sub-second tap-in</li>
              <li>✓ <strong>Dynamic 2D QR</strong> on physical/digital card</li>
              <li>✓ Instant retrieval of chronic conditions & allergies</li>
            </ul>
          </div>
          <div class="p-4 bg-blue-50/70 border border-blue-200 rounded-xl">
            <div class="font-bold text-xs text-blue-900 mb-2">2. CLINICAL & DISPENSING SYNC</div>
            <ul class="text-xs text-slate-700 space-y-2">
              <li>✓ <strong>Structured E-Rx Builder</strong> with generic auto-fill</li>
              <li>✓ <strong>Live Pharmacy Stock Checker</strong> inside doctor UI</li>
              <li>✓ <strong>&lt;200ms WebSocket Dispatch</strong> to pharmacy</li>
              <li>✓ <strong>Barcode Double-Confirmation</strong> before handover</li>
            </ul>
          </div>
          <div class="p-4 bg-amber-50/70 border border-amber-200 rounded-xl">
            <div class="font-bold text-xs text-amber-900 mb-2">3. AI BACKEND INTELLIGENCE</div>
            <ul class="text-xs text-slate-700 space-y-2">
              <li>✓ <strong>AI Model 1:</strong> Prescription NER Structurer</li>
              <li>✓ <strong>AI Model 2:</strong> Brand-to-Generic Matcher</li>
              <li>✓ <strong>AI Model 3:</strong> Govt Challan & Invoice OCR</li>
              <li>✓ <strong>AI Model 4:</strong> 14-Day Shortage Forecaster</li>
            </ul>
          </div>
        </div>
      </div>
    `
  },
  {
    number: 5,
    title: "Six-Digit Patient ID with QR and RFID/NFC Integration",
    category: "PATIENT IDENTITY & ACCESS LAYER",
    notes: "A unified 6-digit identifier e.g. 849201 ensures elderly and rural patients never get confused, while contactless RFID and 2D QR provide instant machine validation.",
    render: () => `
      <div class="h-full flex flex-col justify-between">
        <div class="grid grid-cols-12 gap-6 my-auto items-center">
          <div class="col-span-7 space-y-3">
            <div class="p-3.5 bg-white border border-slate-200 rounded-xl">
              <div class="font-bold text-xs text-blue-900">🔢 6-Digit Short Code (e.g. 849201)</div>
              <p class="text-xs text-slate-600 mt-0.5">Easy for rural patients to remember. Rapid 2-second lookup at reception without searching physical paper files.</p>
            </div>
            <div class="p-3.5 bg-white border border-slate-200 rounded-xl">
              <div class="font-bold text-xs text-teal-900">📷 Dynamic 2D QR Code on Health Card</div>
              <p class="text-xs text-slate-600 mt-0.5">Contains encrypted patient UUID, blood group, emergency contact, and chronic flags. Scannable via any USB scanner or smartphone.</p>
            </div>
            <div class="p-3.5 bg-white border border-slate-200 rounded-xl">
              <div class="font-bold text-xs text-indigo-900">💳 Contactless 13.56 MHz RFID / NFC Tap</div>
              <p class="text-xs text-slate-600 mt-0.5">Zero-touch tap-in at doctor cabin and pharmacy counter. Sub-500ms latency with offline caching support.</p>
            </div>
          </div>
          <div class="col-span-5">
            <div class="bg-slate-900 text-white p-5 rounded-2xl border border-teal-500/40 shadow-lg">
              <div class="text-[10px] text-teal-400 font-bold tracking-wider uppercase">NATIONAL HEALTHCARE CARD (PHC)</div>
              <div class="text-2xl font-black mt-2 text-white font-mono">ID: 849201</div>
              <div class="mt-2 text-xs text-slate-300 space-y-1">
                <div>Name: <strong>Ramesh Kumar</strong> (48 / M)</div>
                <div>Blood Group: <span class="text-rose-400 font-bold">O+</span> | Type 2 Diabetes</div>
                <div class="text-[10px] text-slate-400 font-mono">RFID UID: E280-1160-7A89</div>
              </div>
              <div class="mt-4 pt-3 border-t border-slate-800 text-[10px] text-teal-300 flex items-center justify-between">
                <span>ABHA Linked: Active</span>
                <span>Offline Cached: Yes</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `
  },
  {
    number: 6,
    title: "Doctor Prescription Workflow: Clinical Decision Support & Live Stock",
    category: "DOCTOR CONSULTATION STATION",
    notes: "Doctors maintain complete clinical authority. The system assists them with live stock indicator chips, auto-complete generic formulations, and allergy safety cross-checks.",
    render: () => `
      <div class="h-full flex flex-col justify-between">
        <div class="grid grid-cols-5 gap-3 my-auto">
          <div class="p-3 bg-white border border-slate-200 rounded-xl">
            <div class="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded mb-2">1. Tap / Scan Card</div>
            <p class="text-xs text-slate-700">Patient taps RFID. Full profile, chronic conditions, and allergy alerts pop up in &lt;0.3s.</p>
          </div>
          <div class="p-3 bg-white border border-slate-200 rounded-xl">
            <div class="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded mb-2">2. Generic Rx Builder</div>
            <p class="text-xs text-slate-700">Doctor selects standardized NLEM generic drug with pre-filled dosage templates.</p>
          </div>
          <div class="p-3 bg-white border border-slate-200 rounded-xl">
            <div class="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded mb-2">3. Live Stock Check</div>
            <p class="text-xs text-slate-700">Screen displays real-time pharmacy shelf quantity. Prevents prescribing unavailable drugs.</p>
          </div>
          <div class="p-3 bg-white border border-slate-200 rounded-xl">
            <div class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded mb-2">4. Clinical Safety</div>
            <p class="text-xs text-slate-700">Automated validation for drug interactions, pediatric dosage, and allergy conflicts.</p>
          </div>
          <div class="p-3 bg-white border border-slate-200 rounded-xl">
            <div class="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded mb-2">5. Sign & Dispatch</div>
            <p class="text-xs text-slate-700">1-Click digital signature. Dispatched via WebSockets to pharmacy in &lt;200ms.</p>
          </div>
        </div>
      </div>
    `
  },
  {
    number: 7,
    title: "Automatic Daily Patient and Prescription Count Tracking",
    category: "REAL-TIME OPD ANALYTICS & MONITORING",
    notes: "Eliminates all end-of-day register tallying. Provides live counts of total registered, consulted, and dispensed patients with automated HMIS export.",
    render: () => `
      <div class="h-full flex flex-col justify-between">
        <div class="grid grid-cols-4 gap-3 mb-4">
          <div class="p-3.5 bg-blue-50 border border-blue-200 rounded-xl">
            <div class="text-[10px] font-bold text-blue-700">TOTAL OPD TODAY</div>
            <div class="text-2xl font-black text-blue-900 mt-1">542</div>
            <div class="text-[10px] text-blue-600 font-semibold">+14% vs yesterday</div>
          </div>
          <div class="p-3.5 bg-teal-50 border border-teal-200 rounded-xl">
            <div class="text-[10px] font-bold text-teal-700">PRESCRIPTIONS SIGNED</div>
            <div class="text-2xl font-black text-teal-900 mt-1">518</div>
            <div class="text-[10px] text-teal-600 font-semibold">95.6% consultation rate</div>
          </div>
          <div class="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl">
            <div class="text-[10px] font-bold text-emerald-700">MEDICINES DISPENSED</div>
            <div class="text-2xl font-black text-emerald-900 mt-1">1,840</div>
            <div class="text-[10px] text-emerald-600 font-semibold">Avg 3.5 items / patient</div>
          </div>
          <div class="p-3.5 bg-amber-50 border border-amber-200 rounded-xl">
            <div class="text-[10px] font-bold text-amber-700">AVG PHARMACY WAIT</div>
            <div class="text-2xl font-black text-amber-900 mt-1">3.2 min</div>
            <div class="text-[10px] text-amber-600 font-semibold">Down from 45 mins</div>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="p-4 bg-white border border-slate-200 rounded-xl">
            <div class="font-bold text-xs text-slate-900 mb-2">📊 Peak Surge & Queue Triage</div>
            <p class="text-xs text-slate-600 leading-relaxed">Identifies peak 09:00 - 11:30 AM surge automatically; alerts PHC supervisor to open backup dispensing counters.</p>
          </div>
          <div class="p-4 bg-white border border-slate-200 rounded-xl">
            <div class="font-bold text-xs text-slate-900 mb-2">📋 Automated Government HMIS Reporting</div>
            <p class="text-xs text-slate-600 leading-relaxed">1-Click generation of Ministry of Health daily reports. Tracks syndromic fever/respiratory spikes for early epidemic alerts.</p>
          </div>
        </div>
      </div>
    `
  },
  {
    number: 8,
    title: "Doctor-to-Pharmacist Prescription Sharing: Real-Time Synchronization",
    category: "COMMUNICATION & CONCURRENCY ARCHITECTURE",
    notes: "Event-driven WebSocket architecture transfers the prescription payload to the pharmacy in under 200ms. Zero paper handoff required.",
    render: () => `
      <div class="h-full flex flex-col justify-between">
        <div class="grid grid-cols-3 gap-4 my-auto items-center">
          <div class="p-4 bg-white border border-slate-200 rounded-xl text-center shadow-sm">
            <div class="w-10 h-10 mx-auto rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold mb-2">👨‍⚕️</div>
            <div class="font-bold text-xs text-slate-900">Doctor Consultation</div>
            <p class="text-[11px] text-slate-600 mt-1">Signs prescription electronically; generates encrypted JSON payload.</p>
          </div>
          <div class="p-4 bg-slate-900 text-white rounded-xl text-center border border-teal-500 shadow-md">
            <div class="w-10 h-10 mx-auto rounded-full bg-teal-800 text-teal-300 flex items-center justify-center font-bold mb-2">⚡</div>
            <div class="font-bold text-xs text-teal-400">WebSocket Pub/Sub Broker</div>
            <p class="text-[11px] text-slate-300 mt-1">&lt;200ms latency | Atomic stock lock | SHA-256 tamper-proof ledger.</p>
          </div>
          <div class="p-4 bg-white border border-slate-200 rounded-xl text-center shadow-sm">
            <div class="w-10 h-10 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold mb-2">💊</div>
            <div class="font-bold text-xs text-slate-900">Pharmacy Terminal</div>
            <p class="text-[11px] text-slate-600 mt-1">Live queue pings; items pre-staged 5 minutes before patient reaches window.</p>
          </div>
        </div>
      </div>
    `
  },
  {
    number: 9,
    title: "Pharmacy Confirmation and Medicine Dispensing Workflow",
    category: "PHARMACY DISPENSING COUNTER",
    notes: "Step-by-step dispensing workflow: patient card tap, prescription review, barcode strip scan, 1-click confirmation, and automated bilingual dosage schedule dispatch.",
    render: () => `
      <div class="h-full flex flex-col justify-between">
        <div class="grid grid-cols-5 gap-3 my-auto">
          <div class="p-3 bg-white border border-slate-200 rounded-xl">
            <div class="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded mb-2">1. Patient Tap-In</div>
            <p class="text-xs text-slate-700">Patient taps card or presents 6-digit ID; active Rx pops up automatically.</p>
          </div>
          <div class="p-3 bg-white border border-slate-200 rounded-xl">
            <div class="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded mb-2">2. Rx Review</div>
            <p class="text-xs text-slate-700">Pharmacist views prescribed dosages and shelf rack location (e.g. Rack A-01).</p>
          </div>
          <div class="p-3 bg-white border border-slate-200 rounded-xl">
            <div class="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded mb-2">3. Barcode Scan</div>
            <p class="text-xs text-slate-700">Scans medicine strip; verifies drug match, batch ID, and expiry date &gt;60 days.</p>
          </div>
          <div class="p-3 bg-white border border-slate-200 rounded-xl">
            <div class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded mb-2">4. FEFO Deduct</div>
            <p class="text-xs text-slate-700">1-Click confirm; inventory is deducted automatically with nearest expiry prioritized.</p>
          </div>
          <div class="p-3 bg-white border border-slate-200 rounded-xl">
            <div class="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded mb-2">5. Label & SMS</div>
            <p class="text-xs text-slate-700">Bilingual dosage slip printed and SMS schedule sent to patient phone.</p>
          </div>
        </div>
      </div>
    `
  },
  {
    number: 10,
    title: "Real-Time Medicine Stock and Dispensing Count Tracking",
    category: "INVENTORY INTELLIGENCE & FEFO MANAGEMENT",
    notes: "FEFO (First-Expiry-First-Out) ensures oldest batches are dispensed first. Live database matrix shows healthy, low-stock, and critical reorder items.",
    render: () => `
      <div class="h-full flex flex-col justify-between">
        <div class="border border-slate-200 rounded-xl overflow-hidden mb-3 bg-white">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-900 text-white font-bold">
              <tr>
                <th class="p-2.5">Medicine Name</th>
                <th class="p-2.5">Category</th>
                <th class="p-2.5">Batch ID</th>
                <th class="p-2.5">Expiry (FEFO)</th>
                <th class="p-2.5">Current Stock</th>
                <th class="p-2.5">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr>
                <td class="p-2 font-bold">Paracetamol 500mg Tab</td>
                <td class="p-2">Analgesic</td>
                <td class="p-2 font-mono">BTH-2026-08A</td>
                <td class="p-2">12/2027</td>
                <td class="p-2 font-bold">4,250 Units</td>
                <td class="p-2"><span class="badge-green px-1.5 py-0.5 rounded text-[10px] font-bold">● Healthy</span></td>
              </tr>
              <tr>
                <td class="p-2 font-bold">Amoxicillin 500mg Cap</td>
                <td class="p-2">Antibiotic</td>
                <td class="p-2 font-mono">BTH-2025-11F</td>
                <td class="p-2">06/2026</td>
                <td class="p-2 font-bold">180 Units</td>
                <td class="p-2"><span class="badge-amber px-1.5 py-0.5 rounded text-[10px] font-bold">▲ Low Stock</span></td>
              </tr>
              <tr>
                <td class="p-2 font-bold">Cetirizine 10mg Tab</td>
                <td class="p-2">Antihistamine</td>
                <td class="p-2 font-mono">BTH-2025-09B</td>
                <td class="p-2">03/2026</td>
                <td class="p-2 font-bold text-rose-600">45 Units</td>
                <td class="p-2"><span class="badge-rose px-1.5 py-0.5 rounded text-[10px] font-bold">✖ Critical Alert</span></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="p-3 bg-teal-50 border border-teal-200 rounded-xl text-xs text-teal-950">
          <strong>Key Benefit:</strong> FEFO priority prevents medicine expiry waste by 40%, saving valuable public health funds.
        </div>
      </div>
    `
  },
  {
    number: 11,
    title: "AI OCR for Government Stock Papers and Invoices",
    category: "AUTOMATED INVENTORY INGESTION",
    notes: "Multi-engine OCR pipeline processes distorted, stamped, or thermal paper challans. Extracts medicine, batch, quantity, and expiry in seconds.",
    render: () => `
      <div class="h-full flex flex-col justify-between">
        <div class="grid grid-cols-2 gap-4 my-auto">
          <div class="p-4 bg-white border border-slate-200 rounded-xl">
            <div class="font-bold text-xs text-slate-900 mb-2">📑 OCR Extraction Pipeline</div>
            <ul class="text-xs text-slate-700 space-y-2">
              <li>1. <strong>Image De-skewing:</strong> Corrects rotated phone photos.</li>
              <li>2. <strong>Layout Segmentation:</strong> Identifies complex challan tables.</li>
              <li>3. <strong>Alphanumeric OCR:</strong> Extracts Batch, Qty, Mfr, and Expiry.</li>
              <li>4. <strong>Checksum Validation:</strong> Rate × Quantity = Total Value.</li>
            </ul>
          </div>
          <div class="p-4 bg-white border border-slate-200 rounded-xl">
            <div class="font-bold text-xs text-slate-900 mb-2">⚡ Quantifiable Value</div>
            <ul class="text-xs text-slate-700 space-y-2">
              <li>✓ <strong>92% Time Savings:</strong> Reduces entry time from 45 min to 40 sec.</li>
              <li>✓ <strong>Zero Typo Errors:</strong> Eliminates inverted batch/month codes.</li>
              <li>✓ <strong>Human-in-the-Loop UI:</strong> Pharmacist reviews side-by-side.</li>
              <li>✓ <strong>Auditable Record:</strong> Encrypted image linked to batch ledger.</li>
            </ul>
          </div>
        </div>
      </div>
    `
  },
  {
    number: 12,
    title: "AI Model 1: Prescription Structuring & AI Model 2: Medicine Name Matching",
    category: "AI ARCHITECTURE • MODELS 1 & 2",
    notes: "Model 1 uses Clinical NER to structure doctor shorthand notes into FHIR JSON. Model 2 uses fuzzy phonetic embeddings to resolve brand names to NLEM generics.",
    render: () => `
      <div class="h-full flex flex-col justify-between">
        <div class="grid grid-cols-2 gap-4 my-auto">
          <div class="p-4 bg-blue-50/70 border border-blue-200 rounded-xl">
            <div class="text-[10px] font-bold text-blue-700">AI MODEL 1: CLINICAL NLP</div>
            <div class="font-bold text-xs text-blue-950 mt-1">Prescription NER Structurer</div>
            <p class="text-xs text-slate-700 mt-2 leading-relaxed">
              • <strong>Input:</strong> Unstructured doctor notes/speech (e.g. <em>'PCM 500 tid 3d after food'</em>).<br>
              • <strong>Entities Extracted:</strong> Drug, Dose, Route, Frequency, Duration.<br>
              • <strong>Output:</strong> FHIR R4 JSON schema for pharmacy dispensing engine.
            </p>
          </div>
          <div class="p-4 bg-teal-50/70 border border-teal-200 rounded-xl">
            <div class="text-[10px] font-bold text-teal-700">AI MODEL 2: KNOWLEDGE GRAPH</div>
            <div class="font-bold text-xs text-teal-950 mt-1">Fuzzy Generic Matcher & LASA Resolver</div>
            <p class="text-xs text-slate-700 mt-2 leading-relaxed">
              • <strong>Input:</strong> Commercial brand name (e.g. <em>'Dolo 650'</em>, <em>'Calpol'</em>).<br>
              • <strong>Resolves to:</strong> Standard NLEM generic <strong>Paracetamol (500mg/650mg)</strong>.<br>
              • <strong>LASA Safety:</strong> 99.4% accuracy distinguishing look-alike compounds.
            </p>
          </div>
        </div>
      </div>
    `
  },
  {
    number: 13,
    title: "AI Model 3: Invoice OCR & AI Model 4: Medicine Shortage Prediction",
    category: "AI ARCHITECTURE • MODELS 3 & 4",
    notes: "Model 3 parses complex paper invoices with Vision Transformers. Model 4 predicts 14-day stockouts using consumption run-rates, seasonality, and supplier lead times.",
    render: () => `
      <div class="h-full flex flex-col justify-between">
        <div class="grid grid-cols-2 gap-4 my-auto">
          <div class="p-4 bg-amber-50/70 border border-amber-200 rounded-xl">
            <div class="text-[10px] font-bold text-amber-700">AI MODEL 3: COMPUTER VISION</div>
            <div class="font-bold text-xs text-amber-950 mt-1">Govt Challan & Invoice OCR</div>
            <p class="text-xs text-slate-700 mt-2 leading-relaxed">
              • <strong>Architecture:</strong> LayoutLMv3 + CRNN table segmentation.<br>
              • <strong>Robustness:</strong> Handles crumpled paper, stamps, and thermal receipts.<br>
              • <strong>Verification:</strong> 1-Click commit directly into SQLite/Postgres inventory.
            </p>
          </div>
          <div class="p-4 bg-rose-50/70 border border-rose-200 rounded-xl">
            <div class="text-[10px] font-bold text-rose-700">AI MODEL 4: TIME-SERIES ML</div>
            <div class="font-bold text-xs text-rose-950 mt-1">Predictive Shortage Forecaster</div>
            <p class="text-xs text-slate-700 mt-2 leading-relaxed">
              • <strong>Architecture:</strong> Temporal Fusion Transformer + XGBoost.<br>
              • <strong>Signals:</strong> Daily dispensing velocity, disease seasonality, lead times.<br>
              • <strong>Proactive Indent:</strong> Alerts 14 days in advance of potential stockout.
            </p>
          </div>
        </div>
      </div>
    `
  },
  {
    number: 14,
    title: "Automated SMS and WhatsApp Patient Notifications",
    category: "PATIENT ENGAGEMENT & ADHERENCE LAYER",
    notes: "Multi-channel patient notifications ensure seamless pickup alerts, bilingual dosage schedules, and chronic refill reminders for basic phones and smartphones.",
    render: () => `
      <div class="h-full flex flex-col justify-between">
        <div class="grid grid-cols-2 gap-4 my-auto">
          <div class="p-3.5 bg-blue-50 border border-blue-200 rounded-xl">
            <div class="font-bold text-xs text-blue-900 mb-1">📱 1. Registration & 6-Digit ID</div>
            <p class="text-xs text-slate-700">SMS with 6-Digit ID (849201), OPD queue token, and link to digital health card.</p>
          </div>
          <div class="p-3.5 bg-teal-50 border border-teal-200 rounded-xl">
            <div class="font-bold text-xs text-teal-900 mb-1">🔔 2. Pharmacy Pickup Alert</div>
            <p class="text-xs text-slate-700">'Your medicines are ready at Counter 2.' Eliminates crowded waiting room bottlenecks.</p>
          </div>
          <div class="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl">
            <div class="font-bold text-xs text-emerald-900 mb-1">💊 3. Bilingual Dosage Schedule</div>
            <p class="text-xs text-slate-700">Clear Morning/Afternoon/Night breakdown in regional language (Hindi, Tamil, etc.).</p>
          </div>
          <div class="p-3.5 bg-amber-50 border border-amber-200 rounded-xl">
            <div class="font-bold text-xs text-amber-900 mb-1">⏰ 4. Chronic Refill Reminders</div>
            <p class="text-xs text-slate-700">Alerts 3 days before monthly diabetes/hypertension medicines run out.</p>
          </div>
        </div>
      </div>
    `
  },
  {
    number: 15,
    title: "Complete System Architecture & Microservices Blueprint",
    category: "TECHNICAL ARCHITECTURE & INTEGRATION SPECIFICATION",
    notes: "A modular, multi-tier architecture spanning Client Layer, Async Gateway, Core Microservices, AI Intelligence Suite, and Secure Data Store.",
    render: () => `
      <div class="h-full flex flex-col justify-between">
        <div class="space-y-2 my-auto">
          <div class="p-2.5 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between text-xs">
            <span class="font-bold text-blue-900 w-44">1. CLIENT LAYER</span>
            <span class="text-slate-700 flex-1">Doctor Station UI | Pharmacist Dispensing Terminal | Reception NFC Reader | Patient WhatsApp</span>
          </div>
          <div class="p-2.5 bg-teal-50 border border-teal-200 rounded-xl flex items-center justify-between text-xs">
            <span class="font-bold text-teal-900 w-44">2. GATEWAY & REALTIME</span>
            <span class="text-slate-700 flex-1">FastAPI Async Gateway | WebSocket Event Broker (&lt;200ms) | JWT Role Auth | ABHA Connector</span>
          </div>
          <div class="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
            <span class="font-bold text-emerald-900 w-44">3. CORE MICROSERVICES</span>
            <span class="text-slate-700 flex-1">Patient Identity Service | Prescription Engine | FEFO Inventory Manager | SMS Dispatcher</span>
          </div>
          <div class="p-2.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between text-xs">
            <span class="font-bold text-amber-900 w-44">4. AI INTELLIGENCE SUITE</span>
            <span class="text-slate-700 flex-1">LayoutLMv3 Challan OCR | Clinical NER Structurer | Fuzzy Generic Matcher | XGBoost Forecaster</span>
          </div>
          <div class="p-2.5 bg-indigo-50 border border-indigo-200 rounded-xl flex items-center justify-between text-xs">
            <span class="font-bold text-indigo-900 w-44">5. DATA LAYER</span>
            <span class="text-slate-700 flex-1">PostgreSQL / SQLite | Redis Cache | SHA-256 Prescription Audit Ledger | Govt HMIS Sink</span>
          </div>
        </div>
      </div>
    `
  },
  {
    number: 16,
    title: "Technology Stack & Project Value Summary",
    category: "IMPACT METRICS & DEPLOYMENT ROADMAP",
    notes: "Concluding with our modern tech stack and quantifiable public health outcomes: 75% wait time reduction, 100% elimination of illegibility errors, and 40% reduction in medicine waste.",
    render: () => `
      <div class="h-full flex flex-col justify-between">
        <div class="grid grid-cols-2 gap-4 my-auto">
          <div class="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div class="font-bold text-xs text-slate-900 mb-2">🛠️ Technology Stack</div>
            <ul class="text-xs text-slate-700 space-y-1.5">
              <li>• <strong>Frontend:</strong> Modern SPA, Tailwind CSS, Lucide, Chart.js</li>
              <li>• <strong>Backend:</strong> Python 3.14, FastAPI Async, Uvicorn ASGI</li>
              <li>• <strong>Real-Time:</strong> Full-Duplex WebSockets (&lt;200ms latency)</li>
              <li>• <strong>AI / ML:</strong> PyTorch, LayoutLMv3, Clinical NER, XGBoost</li>
              <li>• <strong>Hardware:</strong> 13.56 MHz RFID/NFC, 2D QR Scanners</li>
            </ul>
          </div>
          <div class="p-4 bg-teal-50 border border-teal-200 rounded-xl">
            <div class="font-bold text-xs text-teal-950 mb-2">🎯 Measurable Healthcare Impact</div>
            <ul class="text-xs text-slate-800 space-y-1.5">
              <li>✓ <strong>75% Reduction in Wait Time:</strong> Drops from 60+ min to &lt;5 min.</li>
              <li>✓ <strong>100% Elimination of LASA Errors:</strong> Validated generic Rx.</li>
              <li>✓ <strong>40% Reduction in Expiry Waste:</strong> FEFO priority tracking.</li>
              <li>✓ <strong>Scalable Deployment:</strong> Ready for 25,000+ rural PHCs.</li>
            </ul>
          </div>
        </div>
      </div>
    `
  }
];

// =========================================================================
// PRESENTATION ENGINE FUNCTIONS
// =========================================================================
function renderSlide(idx) {
  if (idx < 0) idx = 0;
  if (idx >= slidesData.length) idx = slidesData.length - 1;
  currentSlide = idx;

  const s = slidesData[currentSlide];
  document.getElementById('slide-counter-badge').innerText = `Slide ${s.number} of ${slidesData.length}`;
  document.getElementById('slide-picker').value = currentSlide;
  document.getElementById('speaker-notes-content').innerText = s.notes;

  const canvas = document.getElementById('slide-canvas');
  canvas.innerHTML = `
    <div class="flex items-center justify-between border-b border-slate-200 pb-2 mb-2">
      <div>
        <span class="text-[10px] font-bold text-teal-700 uppercase tracking-wider">${s.category}</span>
        <h2 class="text-lg font-black text-slate-900 tracking-tight">${s.title}</h2>
      </div>
      <span class="text-xs font-bold text-slate-400 font-mono">${s.number.toString().padStart(2, '0')}/16</span>
    </div>
    <div class="flex-1 overflow-hidden my-auto">
      ${s.render()}
    </div>
    <div class="border-t border-slate-100 pt-2 flex items-center justify-between text-[10px] text-slate-400 font-medium">
      <span>MediSync AI • Healthcare Management & Pharmacy Inventory System</span>
      <span>National HealthTech Hackathon 2026</span>
    </div>
  `;
  lucide.createIcons();
}

function nextSlide() {
  if (currentSlide < slidesData.length - 1) renderSlide(currentSlide + 1);
}

function prevSlide() {
  if (currentSlide > 0) renderSlide(currentSlide - 1);
}

function goToSlide(idx) {
  renderSlide(idx);
}

function populateSlidePicker() {
  const picker = document.getElementById('slide-picker');
  picker.innerHTML = slidesData.map((s, i) => `
    <option value="${i}">Slide ${s.number}: ${s.title.substring(0, 35)}...</option>
  `).join('');
}

// =========================================================================
// WEBSOCKET REAL-TIME SYNC
// =========================================================================
let ws = null;
function initWebSocket() {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return;
  const wsUrl = `${apiBaseUrl.replace(/^https:/, 'wss:').replace(/^http:/, 'ws:')}/ws/sync`;
  ws = new WebSocket(wsUrl);

  ws.onopen = () => setBackendConnectionStatus('Connected · live sync active');
  ws.onerror = () => setBackendConnectionStatus('Connected · live sync unavailable');

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      handleRealtimeEvent(data);
    } catch (e) {
      console.error("WS error:", e);
    }
  };

  ws.onclose = () => {
    setTimeout(initWebSocket, 2000);
  };
}

function handleRealtimeEvent(data) {
  if (data.event === "PRESCRIPTION_CREATED") {
    playSound('beep');
    showToast(`New prescription queued: ${data.patient_name} (${data.patient_id})`, "teal");
    loadPrescriptions();
    loadAnalytics();
    loadNotifications();
  } else if (data.event === "PRESCRIPTION_DISPENSED") {
    playSound('success');
    showToast(`✅ Dispensed for ${data.patient_id}. Live stock updated.`, "green");
    loadMedicines();
    loadPrescriptions();
    loadAnalytics();
    loadNotifications();
  } else if (data.event === "PATIENT_REGISTERED") {
    playSound('tap');
    showToast(`👤 Patient Registered: ${data.name} (6-Digit ID: ${data.patient_id})`, "blue");
    loadAnalytics();
  } else if (data.event === "INVENTORY_UPDATED") {
    showToast(`📦 Live Inventory Updated from Ingestion`, "teal");
    loadMedicines();
    loadAnalytics();
  }
}

function showToast(message, color = "teal") {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const bgClass = color === "green" ? "bg-emerald-600" : color === "blue" ? "bg-blue-600" : color === "amber" ? "bg-amber-600" : "bg-teal-600";
  toast.className = `${bgClass} text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-bold flex items-center space-x-2 transition-all duration-300 transform translate-y-2 opacity-0`;
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => toast.classList.remove('translate-y-2', 'opacity-0'), 10);
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// =========================================================================
// TAB SWITCHING
// =========================================================================
function switchTab(tabId) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
  document.querySelectorAll('.tab-btn').forEach(el => {
    el.classList.remove('bg-slate-900', 'text-white', 'shadow-sm');
    el.classList.add('text-slate-600');
  });

  const targetTab = document.getElementById(`tab-${tabId}`);
  const targetBtn = document.getElementById(`tab-btn-${tabId}`);
  if (targetTab && targetBtn) {
    targetTab.classList.remove('hidden');
    targetBtn.classList.add('bg-slate-900', 'text-white', 'shadow-sm');
    targetBtn.classList.remove('text-slate-600');
  }

  if (tabId === 'presentation') renderSlide(currentSlide);
  if (tabId === 'analytics') renderAnalyticsCharts();
  lucide.createIcons();
}

// =========================================================================
// PATIENT FETCH & RFID SIMULATION
// =========================================================================
async function fetchPatientDetails(idOrQuery = null) {
  const query = idOrQuery || document.getElementById('patient-search-input').value.trim();
  if (!query) return;
  const searchInput = document.getElementById('patient-search-input');
  if (searchInput && idOrQuery) searchInput.value = idOrQuery;

  currentPatient = null;
  document.getElementById('pat-name').innerText = 'Loading patient...';
  document.getElementById('pat-age-gender').innerText = '';
  ['pat-blood', 'pat-id', 'pat-phone'].forEach(id => document.getElementById(id).innerText = '—');
  ['pat-chronic', 'pat-allergies', 'pat-bp', 'pat-pulse', 'pat-spo2'].forEach(id => document.getElementById(id).innerText = '—');
  document.getElementById('patient-app-id').innerText = '—';
  document.getElementById('patient-app-name').innerText = 'No patient selected';
  document.getElementById('patient-app-abha').innerText = 'ABHA: —';
  playSound('tap');
  try {
    const res = await fetch(`/api/patients/${encodeURIComponent(query)}`);
    if (!res.ok) {
      document.getElementById('pat-name').innerText = 'No patient selected';
      showToast(res.status === 404 ? 'Patient not found.' : `Patient lookup failed (HTTP ${res.status}).`, 'amber');
      return;
    }
    const pat = await res.json();
    currentPatient = pat;

    document.getElementById('pat-name').innerText = pat.name;
    document.getElementById('pat-age-gender').innerText = `${pat.age} Y / ${pat.gender}`;
    document.getElementById('pat-blood').innerText = pat.blood_group;
    document.getElementById('pat-id').innerText = pat.patient_id;
    document.getElementById('pat-phone').innerText = pat.phone;
    document.getElementById('pat-chronic').innerText = pat.chronic_conditions || 'Not recorded';
    document.getElementById('pat-allergies').innerText = pat.allergies || 'Not recorded';
    document.getElementById('patient-app-id').innerText = pat.patient_id;
    document.getElementById('patient-app-name').innerText = `${pat.name} (${pat.age} / ${pat.gender})`;
    document.getElementById('patient-app-abha').innerText = `ABHA: ${pat.abha_id || 'Not recorded'}`;

    if (pat.vitals) {
      if (document.getElementById('pat-bp')) document.getElementById('pat-bp').innerText = pat.vitals.bp ?? 'Not recorded';
      if (document.getElementById('pat-pulse')) document.getElementById('pat-pulse').innerText = `${pat.vitals.pulse ?? 'Not recorded'}${pat.vitals.pulse == null ? '' : ' bpm'}`;
      if (document.getElementById('pat-spo2')) document.getElementById('pat-spo2').innerText = `${pat.vitals.spo2 ?? 'Not recorded'}${pat.vitals.spo2 == null ? '' : '%'}`;
    }

    showToast(`Loaded Patient Profile: ${pat.name}`, "teal");
  } catch (err) {
    console.error(err);
    document.getElementById('pat-name').innerText = 'No patient selected';
    showToast('Could not load the patient profile. Check the server connection.', 'amber');
  }
}

function quickSelectPatient(id) {
  document.getElementById('patient-search-input').value = id;
  fetchPatientDetails(id);
}

// =========================================================================
// MEDICINES & LIVE INVENTORY
// =========================================================================
async function loadMedicines() {
  try {
    const res = await fetch('/api/medicines');
    if (!res.ok) throw new Error(`Could not load medicines (HTTP ${res.status}).`);
    currentMedicines = await res.json();

    const medSelect = document.getElementById('rx-med-select');
    if (medSelect) {
      medSelect.innerHTML = currentMedicines.map(m => `
        <option value="${Number(m.id)}">${escapeHtml(m.generic_name)} (${escapeHtml(m.strength)}) - Stock: ${escapeHtml(m.current_stock)}</option>
      `).join('') || '<option value="">No medicine stock available</option>';
      onMedSelectChange();
    }
    renderInventoryTable(currentMedicines);
    renderAnalyticsCharts();
  } catch (err) {
    console.error(err);
    showToast(err.message || 'Could not load medicines.', 'amber');
  }
}

function onMedSelectChange() {
  const medSelect = document.getElementById('rx-med-select');
  const selId = parseInt(medSelect.value);
  const med = currentMedicines.find(m => m.id === selId);
  const indicator = document.getElementById('rx-live-stock-indicator');
  if (med && indicator) {
    const statusText = med.current_stock > med.buffer_threshold ? 'Available' : 'Low Stock Warning';
    indicator.innerHTML = `
      <i data-lucide="${med.current_stock > med.buffer_threshold ? 'check-circle-2' : 'alert-circle'}" class="w-3.5 h-3.5"></i>
      <span>Pharmacy Live Stock: <strong>${escapeHtml(med.current_stock)} Units (${escapeHtml(med.batch_no)}, Exp: ${escapeHtml(med.expiry_date)}) - ${statusText}</strong></span>
    `;
    lucide.createIcons();
  } else if (indicator) {
    indicator.textContent = currentMedicines.length ? 'Select a medicine to view current stock.' : 'No medicine stock data available.';
  }
}

function renderInventoryTable(meds) {
  const tbody = document.getElementById('inventory-table-body');
  if (!tbody) return;

  tbody.innerHTML = meds.map(m => {
    let statusChip = '<span class="badge-green px-2 py-0.5 rounded text-[10px] font-bold">● Healthy</span>';
    if (m.current_stock <= 50) {
      statusChip = '<span class="badge-rose px-2 py-0.5 rounded text-[10px] font-bold">✖ Critical</span>';
    } else if (m.current_stock <= m.buffer_threshold) {
      statusChip = '<span class="badge-amber px-2 py-0.5 rounded text-[10px] font-bold">▲ Low Stock</span>';
    }

    return `
      <tr>
        <td class="p-3 font-bold text-slate-900">${escapeHtml(m.generic_name)} <span class="text-[11px] text-slate-500 font-medium">(${escapeHtml(m.strength)})</span></td>
        <td class="p-3 text-slate-600">${escapeHtml(m.brand_names || 'No brand alias recorded')}</td>
        <td class="p-3 text-slate-600">${escapeHtml(m.category)}</td>
        <td class="p-3 font-mono text-[11px] text-slate-700">${escapeHtml(m.batch_no)}</td>
        <td class="p-3 text-slate-700 font-medium">${escapeHtml(m.expiry_date)}</td>
        <td class="p-3 font-black text-slate-900">${escapeHtml(m.current_stock)}</td>
        <td class="p-3 text-slate-500">${escapeHtml(m.buffer_threshold)}</td>
        <td class="p-3 text-slate-600 font-mono text-[11px]">${escapeHtml(m.rack_location)}</td>
        <td class="p-3">${statusChip}</td>
      </tr>
    `;
  }).join('');
}

function filterInventoryTable() {
  const q = document.getElementById('inv-search').value.toLowerCase();
  const filtered = currentMedicines.filter(m =>
    String(m.generic_name || '').toLowerCase().includes(q) ||
    String(m.category || '').toLowerCase().includes(q) ||
    String(m.batch_no || '').toLowerCase().includes(q) ||
    (m.brand_names && m.brand_names.toLowerCase().includes(q))
  );
  renderInventoryTable(filtered);
}

// =========================================================================
// PRESCRIPTION BUILDER & DOCTOR STATION
// =========================================================================
function initDefaultRxItems() {
  rxItemsBuilder = [];
  renderRxItemsTable();
}

function addRxItem() {
  const medSelect = document.getElementById('rx-med-select');
  const selId = parseInt(medSelect.value);
  const med = currentMedicines.find(m => m.id === selId);
  const dose = document.getElementById('rx-dose-input').value;
  const freq = document.getElementById('rx-freq-select').value;
  const dur = document.getElementById('rx-dur-input').value.trim();
  const totalQty = Number(document.getElementById('rx-qty-input').value);
  const instructions = document.getElementById('rx-instructions-input').value.trim();

  if (!med || !dose.trim() || !freq || !dur || !Number.isInteger(totalQty) || totalQty < 1) {
    showToast('Select a medicine and enter dose, schedule, duration, and total quantity.', 'amber');
    return;
  }

  rxItemsBuilder.push({
    drug_name: `${med.generic_name} ${med.strength} ${med.dosage_form}`,
    generic: med.generic_name,
    dose: dose.trim(),
    frequency: freq,
    duration: dur,
    total_qty: totalQty,
    instructions
  });

  renderRxItemsTable();
}

function removeRxItem(idx) {
  rxItemsBuilder.splice(idx, 1);
  renderRxItemsTable();
}

function renderRxItemsTable() {
  const tbody = document.getElementById('rx-items-table-body');
  if (!tbody) return;

  if (rxItemsBuilder.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="p-3 text-center text-slate-400">No medicines added yet. Select and click '+' above.</td></tr>`;
    return;
  }

  tbody.innerHTML = rxItemsBuilder.map((item, i) => `
    <tr>
      <td class="p-2.5 font-bold text-slate-900">${escapeHtml(item.drug_name)}</td>
      <td class="p-2.5 text-slate-700">${escapeHtml(item.dose)}</td>
      <td class="p-2.5 text-slate-700">${escapeHtml(item.frequency)}</td>
      <td class="p-2.5 text-slate-700">${escapeHtml(item.duration)}</td>
      <td class="p-2.5 font-bold text-teal-700">${escapeHtml(item.total_qty)}</td>
      <td class="p-2.5 text-slate-500 text-[11px]">${escapeHtml(item.instructions || '—')}</td>
      <td class="p-2.5 text-center">
        <button onclick="removeRxItem(${i})" class="text-rose-600 hover:text-rose-800 font-black">×</button>
      </td>
    </tr>
  `).join('');
}

async function signAndDispatchPrescription() {
  if (!currentPatient) {
    showToast("Please fetch/select a patient first", "amber");
    return;
  }
  if (rxItemsBuilder.length === 0) {
    showToast("Please add at least 1 medicine item", "amber");
    return;
  }

  const doctorName = document.getElementById('doctor-name-input').value.trim();
  const doctorCabin = document.getElementById('doctor-cabin-input').value.trim();
  const diagnosis = document.getElementById('rx-diagnosis-input').value.trim();
  if (!doctorName || !doctorCabin || !diagnosis) {
    showToast('Enter the prescriber, clinic/cabin, and diagnosis before submitting.', 'amber');
    return;
  }

  const payload = {
    patient_id: currentPatient.patient_id,
    doctor_name: doctorName,
    doctor_cabin: doctorCabin,
    diagnosis: diagnosis,
    items: rxItemsBuilder
  };

  try {
    const res = await fetch('/api/prescriptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || `Prescription submission failed (HTTP ${res.status}).`);
    playSound('success');
    showToast(`Prescription ${data.prescription_id} added to the pharmacy queue.`, 'teal');
    switchTab('pharmacy');
  } catch (err) {
    console.error(err);
    showToast(err.message || 'Could not submit the prescription.', 'amber');
  }
}

// =========================================================================
// PHARMACY DISPENSING STATION
// =========================================================================
async function loadPrescriptions() {
  try {
    const res = await fetch('/api/prescriptions');
    if (!res.ok) throw new Error(`Could not load prescriptions (HTTP ${res.status}).`);
    currentPrescriptions = await res.json();
    const selectedId = selectedRxForDispense && selectedRxForDispense.prescription_id;
    selectedRxForDispense = currentPrescriptions.find(p => p.prescription_id === selectedId) || null;

    const queueList = document.getElementById('pharmacy-queue-list');
    const badge = document.getElementById('pharmacy-badge');
    const pill = document.getElementById('queue-count-pill');

    const signedOnly = currentPrescriptions.filter(p => p.status === 'In Queue' || p.status === 'Signed');
    if (badge) {
      badge.innerText = signedOnly.length;
      badge.classList.toggle('hidden', signedOnly.length === 0);
    }
    if (pill) {
      pill.innerText = `${signedOnly.length} In Queue`;
    }

    if (queueList) {
      queueList.innerHTML = currentPrescriptions.map(p => {
        const isInQueue = p.status === 'In Queue' || p.status === 'Signed';
        const badgeClass = isInQueue ? 'badge-blue' : 'badge-green';
        const prescriptionId = encodeURIComponent(p.prescription_id).replace(/'/g, '%27');
        return `
          <div onclick="selectPrescriptionForDispensing(decodeURIComponent('${prescriptionId}'))" class="p-3.5 rounded-xl border border-slate-200 hover:border-teal-500 cursor-pointer transition ${selectedRxForDispense?.prescription_id === p.prescription_id ? 'bg-teal-50/60 border-teal-500 shadow-sm' : 'bg-white'}">
            <div class="flex items-center justify-between">
              <span class="font-bold text-xs text-slate-900">${escapeHtml(p.patient_name)} <span class="text-teal-700 font-mono">(${escapeHtml(p.patient_id)})</span></span>
              <span class="${badgeClass} px-2 py-0.5 rounded text-[10px] font-bold">${isInQueue ? 'In Queue' : escapeHtml(p.status)}</span>
            </div>
            <div class="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
              <span>${escapeHtml(p.prescription_id)} · ${escapeHtml(p.doctor_name)}</span>
              <span class="font-bold text-slate-700">${Array.isArray(p.items) ? p.items.length : 0} Medicines</span>
            </div>
          </div>
        `;
      }).join('');
    }

    if (currentPrescriptions.length > 0 && !selectedRxForDispense) {
      selectPrescriptionForDispensing(currentPrescriptions[0].prescription_id);
    } else if (currentPrescriptions.length === 0) {
      selectedRxForDispense = null;
      document.getElementById('disp-patient-title').innerText = 'No prescriptions in the queue';
      document.getElementById('disp-doctor-subtitle').innerText = '';
      document.getElementById('disp-status-chip').innerText = 'Queue empty';
      document.getElementById('disp-pat-name').innerText = '—';
      document.getElementById('disp-pat-id').innerText = '—';
      document.getElementById('disp-pat-allergies').innerText = '—';
      document.getElementById('dispense-items-table-body').innerHTML = '';
    }
  } catch (err) {
    console.error(err);
    showToast(err.message || 'Could not load prescriptions.', 'amber');
  }
}

function selectPrescriptionForDispensing(rxId) {
  const rx = currentPrescriptions.find(p => p.prescription_id === rxId);
  if (!rx) return;
  selectedRxForDispense = rx;

  document.getElementById('disp-patient-title').innerText = `Prescription: ${rx.prescription_id}`;
  document.getElementById('disp-doctor-subtitle').innerText = `Prescribed by ${rx.doctor_name} (${rx.doctor_cabin || 'OPD'}) • Diagnosis: ${rx.diagnosis}`;
  document.getElementById('disp-status-chip').innerText = rx.status === 'Dispensed' ? 'Dispensed' : 'In queue - ready for dispensing';
  document.getElementById('disp-status-chip').className = rx.status === 'Dispensed' ? 'badge-green px-3 py-1 rounded-full text-xs font-bold' : 'badge-blue px-3 py-1 rounded-full text-xs font-bold';

  document.getElementById('disp-pat-name').innerText = rx.patient_name;
  document.getElementById('disp-pat-id').innerText = rx.patient_id;
  document.getElementById('disp-pat-allergies').innerText = rx.allergies || 'Not recorded';

  const tbody = document.getElementById('dispense-items-table-body');
  tbody.innerHTML = rx.items.map(it => `
    <tr>
      <td class="p-2.5 font-bold text-slate-900">${escapeHtml(it.drug_name)}</td>
      <td class="p-2.5 text-slate-700">${escapeHtml(it.dose)} - ${escapeHtml(it.frequency)} (${escapeHtml(it.duration)})</td>
      <td class="p-2.5 font-bold text-teal-700">${escapeHtml(it.total_qty)}</td>
      <td class="p-2.5 text-slate-600">Selected by FEFO during dispense</td>
    </tr>
  `).join('');
}

async function confirmDispensingNow() {
  if (!selectedRxForDispense) return;
  if (selectedRxForDispense.status === 'Dispensed') {
    showToast("Prescription already dispensed.", "amber");
    return;
  }

  try {
    const res = await fetch('/api/dispense', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prescription_id: selectedRxForDispense.prescription_id,
        pharmacist_name: "Pharmacist"
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || `Dispensing failed (HTTP ${res.status}).`);
    playSound('success');
    showToast('Dispensing recorded and FEFO stock deducted. The patient notification remains queued.', 'green');
    await Promise.all([loadPrescriptions(), loadMedicines(), loadAnalytics(), loadNotifications()]);
  } catch (err) {
    console.error(err);
    showToast(err.message || 'Could not dispense this prescription.', 'amber');
  }
}

// =========================================================================
// AI INTELLIGENCE LAB DEMOS
// =========================================================================
async function runAINLPStructurer() {
  const text = document.getElementById('ai-nlp-input').value.trim();
  if (!text) {
    showToast('Enter explicit prescription fields first.', 'amber');
    return;
  }

  try {
    const res = await fetch('/api/ai/parse-prescription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    if (!res.ok) throw new Error(`Parser request failed (HTTP ${res.status}).`);
    const data = await res.json();
    if (data.extracted_items && data.extracted_items.length > 0) {
      rxItemsBuilder = data.extracted_items;
      renderRxItemsTable();
      showToast('Explicit fields parsed. Review all items before submitting.', 'teal');
    } else {
      showToast(data.rejected_lines?.[0]?.reason || 'No valid prescription items were parsed.', 'amber');
    }
  } catch (err) {
    console.error(err);
    showToast(err.message || 'Could not parse prescription fields.', 'amber');
  }
}

async function testModel1() {
  const text = document.getElementById('demo-nlp-text').value.trim();
  try {
    const res = await fetch('/api/ai/parse-prescription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || `Parser request failed (HTTP ${res.status}).`);
    document.getElementById('demo-nlp-result').innerText = JSON.stringify(data, null, 2);
  } catch (error) {
    console.error(error);
    showToast(error.message || 'Could not parse the text.', 'amber');
  }
}

async function testModel2() {
  const query = document.getElementById('demo-matcher-query').value;
  try {
    const res = await fetch('/api/ai/match-medicine', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || `Medicine lookup failed (HTTP ${res.status}).`);
    document.getElementById('demo-matcher-result').innerText = JSON.stringify(data, null, 2);
  } catch (error) {
    console.error(error);
    showToast(error.message || 'Could not look up the medicine.', 'amber');
  }
}

async function testModel3() {
  try {
    const res = await fetch('/api/challans');
    const data = await res.json();
    if (!res.ok) throw new Error(`Could not load challans (HTTP ${res.status}).`);
    document.getElementById('demo-ocr-result').innerText = JSON.stringify(data, null, 2);
  } catch (error) {
    console.error(error);
    showToast(error.message || 'Could not load stored challans.', 'amber');
  }
}

async function testModel4() {
  try {
    const res = await fetch('/api/ai/predict-shortage');
    const data = await res.json();
    if (!res.ok) throw new Error(`Could not check stock thresholds (HTTP ${res.status}).`);
    document.getElementById('demo-shortage-result').innerText = JSON.stringify(data, null, 2);
  } catch (error) {
    console.error(error);
    showToast(error.message || 'Could not check stock thresholds.', 'amber');
  }
}

// Stored challans from the backend API
let currentChallans = [];

function onChallanPresetChange() {
  const challanId = document.getElementById('challan-preset-select').value;
  const challan = currentChallans.find(item => item.challan_id === challanId);
  const box = document.getElementById('challan-preview-box');
  const table = document.getElementById('ocr-extracted-tbody');
  const commitButton = document.getElementById('commit-challan-button');
  const badge = document.getElementById('challan-status-badge');

  if (!challan) {
    box.textContent = 'No stored challan is available.';
    table.innerHTML = '';
    document.getElementById('ocr-summary-units').textContent = '—';
    document.getElementById('ocr-summary-val').textContent = '—';
    commitButton.disabled = true;
    badge.textContent = 'No challan selected';
    return;
  }

  const data = challan.ocr_data || {};
  const items = Array.isArray(data.items) ? data.items : [];
  const preview = [
    data.vendor || challan.source_dept,
    `Invoice: ${data.challan_no || challan.invoice_number}`,
    `Date: ${data.date || challan.date_received}`,
    '',
    ...items.map(item => `${item.drug_name} | ${item.batch} | Exp ${item.exp || '—'} | Qty ${item.qty}`)
  ];
  box.textContent = preview.join('\n');
  renderChallanExtractedTable(items);
  document.getElementById('ocr-summary-units').textContent = `${items.length} batches (${items.reduce((sum, item) => sum + Number(item.qty || 0), 0).toLocaleString()} units)`;
  document.getElementById('ocr-summary-val').textContent = `₹${Number(data.total_value ?? challan.total_amount ?? 0).toFixed(2)}`;
  badge.textContent = challan.status;
  commitButton.disabled = !items.length || challan.status === 'Committed';
}

function renderChallanExtractedTable(items) {
  const tbody = document.getElementById('ocr-extracted-tbody');
  tbody.innerHTML = '';
  items.forEach(item => {
    const row = document.createElement('tr');
    const values = [
      item.drug_name || '',
      item.batch || '',
      item.exp || '',
      Number(item.qty || 0).toLocaleString(),
      `₹${Number(item.rate || 0).toFixed(2)}`
    ];
    values.forEach((value, index) => {
      const cell = document.createElement('td');
      cell.className = ['p-2.5 font-bold text-slate-900', 'p-2.5 font-mono text-[11px] text-slate-700', 'p-2.5 text-slate-700', 'p-2.5 font-bold text-teal-700', 'p-2.5'][index];
      cell.textContent = value;
      row.appendChild(cell);
    });
    tbody.appendChild(row);
  });
}

async function loadChallans() {
  try {
    const response = await fetch('/api/challans');
    if (!response.ok) throw new Error(`Could not load challans (HTTP ${response.status}).`);
    currentChallans = await response.json();
    const select = document.getElementById('challan-preset-select');
    select.innerHTML = '';
    currentChallans.forEach(challan => {
      const option = document.createElement('option');
      option.value = challan.challan_id;
      option.textContent = `${challan.source_dept} · ${challan.invoice_number}`;
      select.appendChild(option);
    });
    if (!currentChallans.length) {
      select.innerHTML = '<option value="">No stored challans</option>';
    }
    onChallanPresetChange();
  } catch (error) {
    console.error(error);
    showToast(error.message || 'Could not load stored challans.', 'amber');
  }
}

async function commitChallanStock() {
  const challanId = document.getElementById('challan-preset-select').value;
  const challan = currentChallans.find(item => item.challan_id === challanId);
  if (!challan || !Array.isArray(challan.ocr_data?.items) || !challan.ocr_data.items.length) {
    showToast('Select a stored challan with items before approving.', 'amber');
    return;
  }

  try {
    const response = await fetch('/api/challans/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        challan_id: challan.challan_id,
        pharmacist_name: 'Pharmacist'
      })
    });
    if (!response.ok) throw new Error(`Could not approve challan (HTTP ${response.status}).`);
    playSound('success');
    showToast('Stored challan approved and inventory updated.', 'green');
    await loadChallans();
    await loadMedicines();
    switchTab('inventory');
  } catch (error) {
    console.error(error);
    showToast(error.message || 'Could not approve challan.', 'amber');
  }
}

// =========================================================================
// NOTIFICATIONS & PATIENT SIMULATOR
// =========================================================================
async function loadNotifications() {
  try {
    const res = await fetch('/api/notifications');
    if (!res.ok) throw new Error(`Could not load notifications (HTTP ${res.status}).`);
    const notifs = await res.json();

    const feed = document.getElementById('phone-notif-feed');
    if (feed) {
      feed.innerHTML = notifs.slice(0, 4).map(n => `
        <div class="p-2.5 bg-white rounded-xl border border-slate-200 shadow-xs text-xs">
          <div class="flex items-center justify-between text-[10px] text-slate-400 mb-1">
            <span class="font-bold text-teal-700">${escapeHtml(n.channel)} · ${escapeHtml(n.notification_type)}</span>
            <span>${escapeHtml(String(n.timestamp || '').split(' ')[1] || n.timestamp || '')}</span>
          </div>
          <p class="text-slate-800 text-[11px] leading-snug">${escapeHtml(n.message)}</p>
          <span class="mt-1 inline-block badge-amber px-1.5 py-0.5 rounded text-[10px] font-bold">${escapeHtml(n.status)}</span>
        </div>
      `).join('') || '<p class="text-xs text-slate-500">No queued notifications.</p>';
    }

    const logTbody = document.getElementById('notif-log-tbody');
    if (logTbody) {
      logTbody.innerHTML = notifs.map(n => `
        <tr>
          <td class="p-2 text-slate-500 text-[11px]">${escapeHtml(n.timestamp)}</td>
          <td class="p-2 font-bold">${escapeHtml(n.channel)}</td>
          <td class="p-2 font-mono text-[11px]">${escapeHtml(n.recipient_phone)}</td>
          <td class="p-2 text-slate-700 truncate max-w-xs">${escapeHtml(n.message)}</td>
          <td class="p-2"><span class="${n.status === 'Queued' ? 'badge-amber' : 'badge-slate'} px-1.5 py-0.5 rounded text-[10px] font-bold">${escapeHtml(n.status)}</span></td>
        </tr>
      `).join('') || '<tr><td class="p-3 text-slate-500" colspan="5">No notifications have been queued.</td></tr>';
    }
  } catch (err) {
    console.error(err);
    showToast(err.message || 'Could not load the notification queue.', 'amber');
  }
}

async function queuePatientNotification(type) {
  if (!currentPatient) {
    showToast('Load a patient profile before queuing a notification.', 'amber');
    return;
  }

  const message = type === 'PICKUP'
    ? 'Your prescription is ready for collection at the pharmacy counter.'
    : 'Follow the dosage instructions provided by your healthcare professional.';
  try {
    const response = await fetch('/api/notifications/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        patient_id: currentPatient.patient_id,
        recipient_phone: currentPatient.phone,
        channel: 'SMS',
        notification_type: type === 'PICKUP' ? 'PICKUP_READY' : 'DOSAGE_GUIDANCE',
        message
      })
    });
    if (!response.ok) throw new Error(`Could not queue notification (HTTP ${response.status}).`);
    showToast('Notification added to the backend queue. No delivery provider is configured.', 'amber');
    await loadNotifications();
  } catch (error) {
    console.error(error);
    showToast(error.message || 'Could not queue the notification.', 'amber');
  }
}

// =========================================================================
// ANALYTICS & CHARTS
// =========================================================================
async function loadAnalytics() {
  try {
    const res = await fetch('/api/analytics');
    if (!res.ok) throw new Error(`Could not load analytics (HTTP ${res.status}).`);
    const data = await res.json();
    analyticsSnapshot = data;

    if (document.getElementById('kpi-total-pat')) document.getElementById('kpi-total-pat').innerText = data.total_patients;
    if (document.getElementById('kpi-total-rx')) document.getElementById('kpi-total-rx').innerText = data.total_prescriptions;
    if (document.getElementById('kpi-dispensed')) document.getElementById('kpi-dispensed').innerText = data.prescriptions_dispensed;
    renderAnalyticsCharts();
  } catch (err) {
    console.error(err);
    showToast(err.message || 'Could not load analytics.', 'amber');
  }
}

function renderAnalyticsCharts() {
  if (!analyticsSnapshot) return;
  const ctx1 = document.getElementById('opdSurgeChart');
  const totalLabels = ['Patients', 'Prescriptions', 'Dispensed', 'Pending'];
  const totalValues = [
    analyticsSnapshot.total_patients,
    analyticsSnapshot.total_prescriptions,
    analyticsSnapshot.prescriptions_dispensed,
    analyticsSnapshot.pending_queue
  ];
  if (ctx1) {
    if (!opdChart) {
      opdChart = new Chart(ctx1, {
        type: 'bar',
        data: { labels: totalLabels, datasets: [{ label: 'Current totals', data: totalValues, backgroundColor: '#0D9488' }] },
        options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
      });
    } else {
      opdChart.data.labels = totalLabels;
      opdChart.data.datasets[0].data = totalValues;
      opdChart.update();
    }
  }

  const ctx2 = document.getElementById('medicineCategoryChart');
  const categoryTotals = new Map();
  currentMedicines.forEach(medicine => {
    const category = medicine.category || 'Uncategorized';
    categoryTotals.set(category, (categoryTotals.get(category) || 0) + Number(medicine.current_stock || 0));
  });
  if (ctx2 && categoryTotals.size) {
    const categoryLabels = Array.from(categoryTotals.keys());
    const categoryValues = Array.from(categoryTotals.values());
    const colors = ['#0D9488', '#2563EB', '#F59E0B', '#10B981', '#8B5CF6', '#EC4899', '#64748B'];
    if (!medCategoryChart) {
      medCategoryChart = new Chart(ctx2, {
        type: 'doughnut',
        data: { labels: categoryLabels, datasets: [{ data: categoryValues, backgroundColor: categoryLabels.map((_, index) => colors[index % colors.length]) }] },
        options: { responsive: true, plugins: { legend: { position: 'right' } } }
      });
    } else {
      medCategoryChart.data.labels = categoryLabels;
      medCategoryChart.data.datasets[0].data = categoryValues;
      medCategoryChart.data.datasets[0].backgroundColor = categoryLabels.map((_, index) => colors[index % colors.length]);
      medCategoryChart.update();
    }
  }
}

// =========================================================================
// MODALS
// =========================================================================
function openRegistrationModal() {
  document.getElementById('modal-registration').classList.remove('hidden');
}
function closeRegistrationModal() {
  document.getElementById('modal-registration').classList.add('hidden');
}

async function submitPatientRegistration() {
  const name = document.getElementById('reg-name').value.trim();
  const age = Number(document.getElementById('reg-age').value);
  const gender = document.getElementById('reg-gender').value;
  const phone = document.getElementById('reg-phone').value.trim();
  const blood = document.getElementById('reg-blood').value;
  const allergies = document.getElementById('reg-allergies').value.trim() || "Not recorded";
  const chronic = document.getElementById('reg-chronic').value.trim() || "Not recorded";

  if (!name || !Number.isInteger(age) || age < 1 || age > 130 || !gender || !blood || !phone) {
    showToast('Enter a patient name, valid age, gender, blood group, and phone number.', 'amber');
    return;
  }

  try {
    const res = await fetch('/api/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name, age, gender, phone, blood_group: blood, allergies, chronic_conditions: chronic
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || `Registration failed (HTTP ${res.status}).`);
    playSound('success');
    closeRegistrationModal();
    showToast(`Patient registered. ID: ${data.patient_id}`, 'green');
    await fetchPatientDetails(data.patient_id);
  } catch (err) {
    console.error(err);
    showToast(err.message || 'Could not register the patient.', 'amber');
  }
}

function openSmartCardModal() {
  if (!currentPatient) return;
  document.getElementById('card-modal-id').innerText = currentPatient.patient_id;
  document.getElementById('card-modal-name').innerText = currentPatient.name;
  document.getElementById('card-modal-details').innerText = `${currentPatient.age} Y / ${currentPatient.gender} | Blood: ${currentPatient.blood_group}`;
  document.getElementById('card-modal-chronic').innerText = currentPatient.chronic_conditions || 'Not recorded';
  document.getElementById('card-modal-allergies').innerText = `Allergies: ${currentPatient.allergies || 'Not recorded'}`;
  document.getElementById('card-qr-img').src = getApiUrl(`/api/patients/${encodeURIComponent(currentPatient.patient_id)}/qr`);
  document.getElementById('modal-smart-card').classList.remove('hidden');
}
function closeSmartCardModal() {
  document.getElementById('modal-smart-card').classList.add('hidden');
}

function openBilingualLabelModal() {
  if (!selectedRxForDispense) return;
  const content = document.getElementById('bilingual-label-content');
  content.innerHTML = `
    <div class="border-b border-amber-200 pb-2 text-center">
      <div class="font-bold text-amber-950 text-sm">Prescription schedule</div>
      <div class="text-[10px] text-amber-800">Use the prescriber's recorded instructions; no translation service is configured.</div>
    </div>
    <div class="grid grid-cols-2 gap-2 text-[11px]">
      <div>Patient: <strong>${escapeHtml(selectedRxForDispense.patient_name)}</strong></div>
      <div>Patient ID: <strong>${escapeHtml(selectedRxForDispense.patient_id)}</strong></div>
    </div>
    <div class="border-t border-amber-200 pt-2 space-y-2">
      ${selectedRxForDispense.items.map(it => `
        <div class="p-2 bg-white rounded border border-amber-200">
          <div class="font-bold text-slate-900">${escapeHtml(it.drug_name)}</div>
          <div class="text-slate-600 mt-0.5">Dose: <strong>${escapeHtml(it.dose)}</strong> | Schedule: <strong>${escapeHtml(it.frequency)}</strong> | Duration: <strong>${escapeHtml(it.duration)}</strong></div>
          <div class="text-[10px] text-teal-700 mt-1">Instructions: ${escapeHtml(it.instructions || 'None recorded')}</div>
        </div>
      `).join('')}
    </div>
  `;
  document.getElementById('modal-bilingual-label').classList.remove('hidden');
}
function closeBilingualLabelModal() {
  document.getElementById('modal-bilingual-label').classList.add('hidden');
}

async function openHMISModal() {
  try {
    const res = await fetch('/api/reports/daily-hmis');
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || `Report request failed (HTTP ${res.status}).`);
    document.getElementById('hmis-report-json').innerText = JSON.stringify(data, null, 2);
    document.getElementById('modal-hmis').classList.remove('hidden');
  } catch (error) {
    console.error(error);
    showToast(error.message || 'Could not load the daily operations report.', 'amber');
  }
}
function closeHMISModal() {
  document.getElementById('modal-hmis').classList.add('hidden');
}

function openAddBatchModal() {
  document.getElementById('modal-add-batch').classList.remove('hidden');
}
function closeAddBatchModal() {
  document.getElementById('modal-add-batch').classList.add('hidden');
}

async function submitNewBatch() {
  const generic = document.getElementById('batch-generic').value.trim();
  const brand = document.getElementById('batch-brand').value.trim();
  const category = document.getElementById('batch-category').value.trim();
  const dosageForm = document.getElementById('batch-form').value.trim();
  const strength = document.getElementById('batch-strength').value.trim();
  const batchNo = document.getElementById('batch-no').value.trim();
  const mfg = document.getElementById('batch-mfg').value;
  const exp = document.getElementById('batch-exp').value;
  const qtyValue = document.getElementById('batch-qty').value;
  const bufferValue = document.getElementById('batch-buffer').value;
  const priceValue = document.getElementById('batch-price').value;
  const qty = Number(qtyValue);
  const buffer = Number(bufferValue);
  const price = Number(priceValue);
  const rack = document.getElementById('batch-rack').value.trim();

  if (!generic || !brand || !category || !dosageForm || !strength || !batchNo || !mfg || !exp ||
      !qtyValue || !bufferValue || !priceValue || !Number.isInteger(qty) || qty < 1 ||
      !Number.isInteger(buffer) || buffer < 0 || !Number.isFinite(price) || price < 0 ||
      !rack || mfg > exp) {
    showToast('Complete all batch fields with valid dates, quantity, threshold, and price.', 'amber');
    return;
  }

  try {
    const res = await fetch('/api/medicines/add-batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        generic_name: generic,
        brand_names: brand,
        category,
        dosage_form: dosageForm,
        strength,
        batch_no: batchNo,
        mfg_date: mfg,
        expiry_date: exp,
        current_stock: qty,
        buffer_threshold: buffer,
        unit_price: price,
        rack_location: rack
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || `Batch could not be added (HTTP ${res.status}).`);
    playSound('success');
    closeAddBatchModal();
    showToast(`Batch ${batchNo} added to live stock.`, 'green');
    await loadMedicines();
  } catch (err) {
    console.error(err);
    showToast(err.message || 'Could not add the medicine batch.', 'amber');
  }
}

// =========================================================================
// PPTX DOWNLOAD
// =========================================================================
function downloadPPTX() {
  try {
    const link = document.createElement('a');
    link.href = getApiUrl('/api/download-pptx');
    link.download = 'AI_Healthcare_Management_Pharmacy_Inventory_System.pptx';
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (error) {
    showToast(error.message, 'amber');
  }
}

function setBackendConnectionStatus(message) {
  const status = document.getElementById('backend-connection-status');
  if (status) status.textContent = message;
}

async function verifyBackend(url) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 12000);
  try {
    const response = await originalFetch(`${url}/api/analytics`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`The server returned HTTP ${response.status}.`);
    const analytics = await response.json();
    if (!Number.isFinite(analytics.total_patients)) {
      throw new Error('The configured server is not a MediSync API.');
    }
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function initializeMediSync() {
  populateSlidePicker();
  initDefaultRxItems();
  if (new URLSearchParams(window.location.search).get('android') === '1') {
    document.getElementById('tab-btn-presentation').classList.add('hidden');
    document.getElementById('download-pptx-button').classList.add('hidden');
  }
  switchTab('doctor');

  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    setBackendConnectionStatus('Backend not configured');
    openBackendSettings(false, 'Connect to your HTTPS MediSync API server to access patient and pharmacy data.');
    return;
  }

  setBackendConnectionStatus('Connecting to API...');
  try {
    await verifyBackend(apiBaseUrl);
  } catch (error) {
    setBackendConnectionStatus('Backend unavailable');
    openBackendSettings(false, error.message || 'Could not connect to the configured MediSync API.');
    return;
  }

  setBackendConnectionStatus('Connected · checking live sync...');
  await loadChallans();
  loadMedicines();
  loadPrescriptions();
  loadNotifications();
  loadAnalytics();
  initWebSocket();
}

// Keyboard arrow navigation for presentation
window.addEventListener('keydown', (e) => {
  const presTab = document.getElementById('tab-presentation');
  if (!presTab || presTab.classList.contains('hidden')) return;

  if (e.key === 'ArrowRight' || e.key === ' ') nextSlide();
  else if (e.key === 'ArrowLeft') prevSlide();
});

// Initialization on DOM load
window.addEventListener('DOMContentLoaded', () => {
  initializeMediSync();
});
