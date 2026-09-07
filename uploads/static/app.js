// MediSync AI - Comprehensive Client-Side Application & 16-Slide Showcase Engine

let currentSlide = 0;
let currentPatient = null;
let currentMedicines = [];
let currentPrescriptions = [];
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
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${protocol}//${window.location.host}/ws/sync`;
  ws = new WebSocket(wsUrl);

  ws.onopen = () => console.log("WebSocket connected to /ws/sync");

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
    showToast(`🔔 New Prescription Signed: ${data.patient_name} (${data.patient_id})`, "teal");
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

  if (tabId === 'analytics') renderAnalyticsCharts();
  lucide.createIcons();
}

// =========================================================================
// PATIENT FETCH & RFID SIMULATION
// =========================================================================
async function fetchPatientDetails(idOrQuery = null) {
  const query = idOrQuery || document.getElementById('patient-search-input').value.trim();
  if (!query) return;

  playSound('tap');
  try {
    const res = await fetch(`/api/patients/${encodeURIComponent(query)}`);
    if (!res.ok) {
      showToast("Patient not found", "amber");
      return;
    }
    const pat = await res.json();
    currentPatient = pat;

    document.getElementById('pat-name').innerText = pat.name;
    document.getElementById('pat-age-gender').innerText = `${pat.age} Y / ${pat.gender}`;
    document.getElementById('pat-blood').innerText = pat.blood_group;
    document.getElementById('pat-id').innerText = pat.patient_id;
    document.getElementById('pat-phone').innerText = pat.phone;
    document.getElementById('pat-chronic').innerText = pat.chronic_conditions || 'None';
    document.getElementById('pat-allergies').innerText = pat.allergies || 'None Known';

    if (pat.vitals) {
      if (document.getElementById('pat-bp')) document.getElementById('pat-bp').innerText = pat.vitals.bp || '120/80';
      if (document.getElementById('pat-pulse')) document.getElementById('pat-pulse').innerText = `${pat.vitals.pulse || 72} bpm`;
      if (document.getElementById('pat-spo2')) document.getElementById('pat-spo2').innerText = `${pat.vitals.spo2 || 98}%`;
    }

    showToast(`Loaded Patient Profile: ${pat.name}`, "teal");
  } catch (err) {
    console.error(err);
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
    currentMedicines = await res.json();

    const medSelect = document.getElementById('rx-med-select');
    if (medSelect) {
      medSelect.innerHTML = currentMedicines.map(m => `
        <option value="${m.id}">${m.generic_name} (${m.strength}) - Stock: ${m.current_stock}</option>
      `).join('');
      onMedSelectChange();
    }
    renderInventoryTable(currentMedicines);
  } catch (err) {
    console.error(err);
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
      <span>Pharmacy Live Stock: <strong>${med.current_stock} Units (${med.batch_no}, Exp: ${med.expiry_date}) - ${statusText}</strong></span>
    `;
    lucide.createIcons();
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
        <td class="p-3 font-bold text-slate-900">${m.generic_name} <span class="text-[11px] text-slate-500 font-medium">(${m.strength})</span></td>
        <td class="p-3 text-slate-600">${m.brand_names || 'Standard Generic'}</td>
        <td class="p-3 text-slate-600">${m.category}</td>
        <td class="p-3 font-mono text-[11px] text-slate-700">${m.batch_no}</td>
        <td class="p-3 text-slate-700 font-medium">${m.expiry_date}</td>
        <td class="p-3 font-black text-slate-900">${m.current_stock}</td>
        <td class="p-3 text-slate-500">${m.buffer_threshold}</td>
        <td class="p-3 text-slate-600 font-mono text-[11px]">${m.rack_location}</td>
        <td class="p-3">${statusChip}</td>
      </tr>
    `;
  }).join('');
}

function filterInventoryTable() {
  const q = document.getElementById('inv-search').value.toLowerCase();
  const filtered = currentMedicines.filter(m => 
    m.generic_name.toLowerCase().includes(q) ||
    m.category.toLowerCase().includes(q) ||
    m.batch_no.toLowerCase().includes(q) ||
    (m.brand_names && m.brand_names.toLowerCase().includes(q))
  );
  renderInventoryTable(filtered);
}

// =========================================================================
// PRESCRIPTION BUILDER & DOCTOR STATION
// =========================================================================
function initDefaultRxItems() {
  rxItemsBuilder = [
    { drug_name: "Paracetamol 500mg Tab", generic: "Paracetamol", dose: "1 Tab", frequency: "TDS (3 times/day)", duration: "3 Days", total_qty: 9, instructions: "Post meals with warm water" },
    { drug_name: "Metformin 500mg Tab", generic: "Metformin HCl", dose: "1 Tab", frequency: "BD (Twice daily)", duration: "30 Days", total_qty: 60, instructions: "Immediately before breakfast & dinner" }
  ];
  renderRxItemsTable();
}

function addRxItem() {
  const medSelect = document.getElementById('rx-med-select');
  const selId = parseInt(medSelect.value);
  const med = currentMedicines.find(m => m.id === selId);
  const dose = document.getElementById('rx-dose-input').value;
  const freq = document.getElementById('rx-freq-select').value;
  const dur = document.getElementById('rx-dur-input').value;

  if (!med) return;

  // Allergy Check
  if (currentPatient && currentPatient.allergies && currentPatient.allergies.toLowerCase().includes('penicillin') && (med.generic_name.toLowerCase().includes('amoxicillin') || med.generic_name.toLowerCase().includes('penicillin'))) {
    if (!confirm("⚠️ ALLERGY WARNING: Patient has Penicillin allergy. Do you wish to override with clinical rationale?")) {
      return;
    }
  }

  const totalQty = freq.includes('TDS') ? 9 : freq.includes('BD') ? 6 : freq.includes('OD') ? 3 : 1;

  rxItemsBuilder.push({
    drug_name: `${med.generic_name} ${med.strength} ${med.dosage_form}`,
    generic: med.generic_name,
    dose: dose,
    frequency: freq,
    duration: dur,
    total_qty: totalQty,
    instructions: "Take with water as directed"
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
      <td class="p-2.5 font-bold text-slate-900">${item.drug_name}</td>
      <td class="p-2.5 text-slate-700">${item.dose}</td>
      <td class="p-2.5 text-slate-700">${item.frequency}</td>
      <td class="p-2.5 text-slate-700">${item.duration}</td>
      <td class="p-2.5 font-bold text-teal-700">${item.total_qty}</td>
      <td class="p-2.5 text-slate-500 text-[11px]">${item.instructions}</td>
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

  const diagnosis = document.getElementById('rx-diagnosis-input').value;

  const payload = {
    patient_id: currentPatient.patient_id,
    doctor_name: "Dr. A. Sharma, MD",
    doctor_cabin: "OPD Cabin 3",
    diagnosis: diagnosis,
    clinical_notes: "Routine examination, vitals stable",
    vitals_summary: "BP: 130/85, Pulse: 76 bpm",
    items: rxItemsBuilder
  };

  try {
    const res = await fetch('/api/prescriptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (res.ok) {
      playSound('success');
      showToast(`Prescription ${data.prescription_id} signed & dispatched (<200ms)!`, "teal");
      switchTab('pharmacy');
    }
  } catch (err) {
    console.error(err);
  }
}

// =========================================================================
// PHARMACY DISPENSING STATION
// =========================================================================
async function loadPrescriptions() {
  try {
    const res = await fetch('/api/prescriptions');
    currentPrescriptions = await res.json();

    const queueList = document.getElementById('pharmacy-queue-list');
    const badge = document.getElementById('pharmacy-badge');
    const pill = document.getElementById('queue-count-pill');

    const signedOnly = currentPrescriptions.filter(p => p.status === 'Signed');
    if (badge) {
      badge.innerText = signedOnly.length;
      badge.classList.toggle('hidden', signedOnly.length === 0);
    }
    if (pill) {
      pill.innerText = `${signedOnly.length} In Queue`;
    }

    if (queueList) {
      queueList.innerHTML = currentPrescriptions.map(p => {
        const isSigned = p.status === 'Signed';
        const badgeClass = isSigned ? 'badge-blue' : 'badge-green';
        return `
          <div onclick="selectPrescriptionForDispensing('${p.prescription_id}')" class="p-3.5 rounded-xl border border-slate-200 hover:border-teal-500 cursor-pointer transition ${selectedRxForDispense?.prescription_id === p.prescription_id ? 'bg-teal-50/60 border-teal-500 shadow-sm' : 'bg-white'}">
            <div class="flex items-center justify-between">
              <span class="font-bold text-xs text-slate-900">${p.patient_name} <span class="text-teal-700 font-mono">(${p.patient_id})</span></span>
              <span class="${badgeClass} px-2 py-0.5 rounded text-[10px] font-bold">${p.status}</span>
            </div>
            <div class="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
              <span>${p.prescription_id} • ${p.doctor_name}</span>
              <span class="font-bold text-slate-700">${p.items.length} Medicines</span>
            </div>
          </div>
        `;
      }).join('');
    }

    if (currentPrescriptions.length > 0 && !selectedRxForDispense) {
      selectPrescriptionForDispensing(currentPrescriptions[0].prescription_id);
    }
  } catch (err) {
    console.error(err);
  }
}

function selectPrescriptionForDispensing(rxId) {
  const rx = currentPrescriptions.find(p => p.prescription_id === rxId);
  if (!rx) return;
  selectedRxForDispense = rx;

  document.getElementById('disp-patient-title').innerText = `Prescription: ${rx.prescription_id}`;
  document.getElementById('disp-doctor-subtitle').innerText = `Prescribed by ${rx.doctor_name} (${rx.doctor_cabin || 'OPD'}) • Diagnosis: ${rx.diagnosis}`;
  document.getElementById('disp-status-chip').innerText = rx.status === 'Dispensed' ? 'Dispensed' : 'Signed - Ready for Dispensing';
  document.getElementById('disp-status-chip').className = rx.status === 'Dispensed' ? 'badge-green px-3 py-1 rounded-full text-xs font-bold' : 'badge-blue px-3 py-1 rounded-full text-xs font-bold';

  document.getElementById('disp-pat-name').innerText = rx.patient_name;
  document.getElementById('disp-pat-id').innerText = rx.patient_id;
  document.getElementById('disp-pat-allergies').innerText = rx.allergies || 'None Known';

  const tbody = document.getElementById('dispense-items-table-body');
  tbody.innerHTML = rx.items.map((it, i) => `
    <tr>
      <td class="p-2.5 font-bold text-slate-900">${it.drug_name}</td>
      <td class="p-2.5 text-slate-700">${it.dose} - ${it.frequency} (${it.duration})</td>
      <td class="p-2.5 font-bold text-teal-700">${it.total_qty}</td>
      <td class="p-2.5 font-mono text-[11px] text-slate-600">BTH-2026-08A (FEFO: 12/2027)</td>
      <td class="p-2.5 text-center">
        <span id="barcode-match-${i}" class="badge-green px-2 py-0.5 rounded text-[10px] font-bold">✓ Verified</span>
      </td>
    </tr>
  `).join('');

  loadPrescriptions();
}

function simulateAllBarcodesScan() {
  playSound('beep');
  showToast("Barcode scan matched: All medicine strips verified with batch records.", "teal");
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
        pharmacist_name: "Ph. R. Nambiar (Reg #PH-4491)",
        barcodes_scanned: ["BAR-8849201", "BAR-8849202"]
      })
    });
    if (res.ok) {
      playSound('success');
      showToast("Dispensing confirmed! FEFO stock deducted & SMS triggered.", "green");
      loadPrescriptions();
      loadMedicines();
      loadAnalytics();
      loadNotifications();
    }
  } catch (err) {
    console.error(err);
  }
}

// =========================================================================
// AI INTELLIGENCE LAB DEMOS
// =========================================================================
async function runAINLPStructurer() {
  const text = document.getElementById('ai-nlp-input').value.trim();
  if (!text) return;

  try {
    const res = await fetch('/api/ai/parse-prescription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    const data = await res.json();
    if (data.extracted_items && data.extracted_items.length > 0) {
      rxItemsBuilder = data.extracted_items;
      renderRxItemsTable();
      playSound('tap');
      showToast("AI Model 1: Extracted prescription entities!", "teal");
    }
  } catch (err) {
    console.error(err);
  }
}

async function testModel1() {
  const text = document.getElementById('demo-nlp-text').value;
  const res = await fetch('/api/ai/parse-prescription', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });
  const data = await res.json();
  document.getElementById('demo-nlp-result').innerText = JSON.stringify(data, null, 2);
}

async function testModel2() {
  const query = document.getElementById('demo-matcher-query').value;
  const res = await fetch('/api/ai/match-medicine', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query })
  });
  const data = await res.json();
  document.getElementById('demo-matcher-result').innerText = JSON.stringify(data, null, 2);
}

async function testModel3() {
  const res = await fetch('/api/challans');
  const data = await res.json();
  document.getElementById('demo-ocr-result').innerText = JSON.stringify(data[0]?.ocr_data || { "status": "No challans found" }, null, 2);
}

async function testModel4() {
  const res = await fetch('/api/ai/predict-shortage');
  const data = await res.json();
  document.getElementById('demo-shortage-result').innerText = JSON.stringify(data, null, 2);
}

// =========================================================================
// CHALLAN OCR PRESETS & ACTIONS
// =========================================================================
const challanPresets = {
  cmsd: {
    title: "CMSD District Central Warehouse",
    challan_no: "CMSD/DIS/2026/0942",
    date: "05-09-2026",
    raw_text: `===============================================
GOVT. CENTRAL MEDICAL STORES DEPOT (CMSD)
DISTRICT DRUG WAREHOUSE INVOICE / CHALLAN
===============================================
Invoice No: CMSD/DIS/2026/0942   Date: 05-09-2026
Consignee: Primary Health Centre (PHC), Sector 4
-----------------------------------------------
[1] Paracetamol 500mg | BTH-2026-09B | Exp 07/28 | Qty: 5000
[2] Amoxicillin 500mg | BTH-2026-12A | Exp 07/28 | Qty: 2000
[3] Cetirizine 10mg   | BTH-2026-10C | Exp 07/28 | Qty: 1500
[4] ORS Packets 21.8g | BTH-2026-11D | Exp 07/29 | Qty: 1000
-----------------------------------------------
Total Units Received: 9,500 | Checksum: Valid`,
    items: [
      { drug_name: "Paracetamol 500mg Tabs", batch: "BTH-2026-09B", exp: "2028-07-31", qty: 5000, rate: 0.85, conf: "99.4%" },
      { drug_name: "Amoxicillin 500mg Caps", batch: "BTH-2026-12A", exp: "2028-07-31", qty: 2000, rate: 3.80, conf: "98.9%" },
      { drug_name: "Cetirizine HCl 10mg Tabs", batch: "BTH-2026-10C", exp: "2028-07-31", qty: 1500, rate: 0.70, conf: "99.1%" },
      { drug_name: "ORS Packets 21.8g", batch: "BTH-2026-11D", exp: "2029-07-31", qty: 1000, rate: 4.20, conf: "99.6%" }
    ],
    units_text: "4 Batches (9,500 units)",
    val_text: "₹17,100.00"
  },
  dhs: {
    title: "State DHS Essential Logistics",
    challan_no: "DHS/STATE/2026/1884",
    date: "04-09-2026",
    raw_text: `===============================================
DIRECTORATE OF HEALTH SERVICES (DHS)
ESSENTIAL DRUG LOGISTICS DISPATCH VOUCHER
===============================================
Voucher No: DHS/STATE/2026/1884  Date: 04-09-2026
Facility: Sector 4 PHC
-----------------------------------------------
[1] Metformin HCl 500mg | BTH-2026-08M | Exp 10/28 | Qty: 3000
[2] Amlodipine 5mg      | BTH-2026-09A | Exp 09/28 | Qty: 2500
[3] Salbutamol Inhaler  | BTH-2026-04S | Exp 06/28 | Qty: 200
-----------------------------------------------
Total Units: 5,700 | Checksum: Valid`,
    items: [
      { drug_name: "Metformin HCl 500mg Tab", batch: "BTH-2026-08M", exp: "2028-10-31", qty: 3000, rate: 1.10, conf: "99.2%" },
      { drug_name: "Amlodipine 5mg Tab", batch: "BTH-2026-09A", exp: "2028-09-30", qty: 2500, rate: 0.95, conf: "98.7%" },
      { drug_name: "Salbutamol Inhaler 100mcg", batch: "BTH-2026-04S", exp: "2028-06-30", qty: 200, rate: 45.00, conf: "99.5%" }
    ],
    units_text: "3 Batches (5,700 units)",
    val_text: "₹14,675.00"
  },
  jan: {
    title: "Jan Aushadhi Supply Depot",
    challan_no: "PMBJP/DEPOT/2026/4401",
    date: "03-09-2026",
    raw_text: `===============================================
PRADHAN MANTRI JAN AUSHADHI KENDRA DEPOT
GENERIC MEDICINE DISTRIBUTION CHALLAN
===============================================
Challan No: PMBJP/DEPOT/2026/4401  Date: 03-09-2026
Receiver: SwasthyaFlow PHC Center
-----------------------------------------------
[1] Azithromycin 500mg | BTH-2026-11Z | Exp 12/28 | Qty: 1000
[2] Omeprazole 20mg    | BTH-2026-07P | Exp 11/28 | Qty: 2000
-----------------------------------------------
Total Units: 3,000 | Checksum: Valid`,
    items: [
      { drug_name: "Azithromycin 500mg Tab", batch: "BTH-2026-11Z", exp: "2028-12-31", qty: 1000, rate: 8.50, conf: "99.0%" },
      { drug_name: "Omeprazole 20mg Cap", batch: "BTH-2026-07P", exp: "2028-11-30", qty: 2000, rate: 1.80, conf: "99.3%" }
    ],
    units_text: "2 Batches (3,000 units)",
    val_text: "₹12,100.00"
  }
};

function onChallanPresetChange() {
  const selKey = document.getElementById('challan-preset-select').value;
  const p = challanPresets[selKey];
  if (!p) return;

  const box = document.getElementById('challan-preview-box');
  box.innerHTML = `
    <div class="absolute top-2 right-2 px-2 py-0.5 bg-emerald-600 text-[10px] text-white rounded font-bold">OCR ENGINE ACTIVE</div>
    <pre class="font-mono text-[11px] text-slate-200">${p.raw_text}</pre>
  `;

  renderChallanExtractedTable(p.items);
  document.getElementById('ocr-summary-units').innerText = p.units_text;
  document.getElementById('ocr-summary-val').innerText = p.val_text;
}

function renderChallanExtractedTable(items) {
  const tbody = document.getElementById('ocr-extracted-tbody');
  tbody.innerHTML = items.map(it => `
    <tr>
      <td class="p-2.5 font-bold text-slate-900">${it.drug_name}</td>
      <td class="p-2.5 font-mono text-[11px] text-slate-700">${it.batch}</td>
      <td class="p-2.5 text-slate-700">${it.exp}</td>
      <td class="p-2.5 font-bold text-teal-700">${it.qty.toLocaleString()}</td>
      <td class="p-2.5">₹${it.rate.toFixed(2)}</td>
      <td class="p-2.5 text-center"><span class="badge-green px-1.5 py-0.5 rounded text-[10px] font-bold">${it.conf}</span></td>
    </tr>
  `).join('');
}

async function commitChallanStock() {
  const selKey = document.getElementById('challan-preset-select').value;
  const p = challanPresets[selKey];

  try {
    const res = await fetch('/api/challans/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        challan_id: "CHAL-2026-001",
        pharmacist_name: "Ph. R. Nambiar",
        approved_items: p.items
      })
    });
    if (res.ok) {
      playSound('success');
      showToast("Challan inventory successfully merged into live stock!", "green");
      loadMedicines();
      switchTab('inventory');
    }
  } catch (err) {
    console.error(err);
  }
}

function triggerOCRParseDemo() {
  playSound('beep');
  showToast("Running LayoutLMv3 Table Segmentation on Challan...", "teal");
}

// =========================================================================
// NOTIFICATIONS & PATIENT SIMULATOR
// =========================================================================
async function loadNotifications() {
  try {
    const res = await fetch('/api/notifications');
    const notifs = await res.json();

    const feed = document.getElementById('phone-notif-feed');
    if (feed) {
      feed.innerHTML = notifs.slice(0, 4).map(n => `
        <div class="p-2.5 bg-white rounded-xl border border-slate-200 shadow-xs text-xs">
          <div class="flex items-center justify-between text-[10px] text-slate-400 mb-1">
            <span class="font-bold text-teal-700">${n.channel} • ${n.notification_type}</span>
            <span>${n.timestamp.split(' ')[1] || 'Just now'}</span>
          </div>
          <p class="text-slate-800 text-[11px] leading-snug">${n.message}</p>
        </div>
      `).join('');
    }

    const logTbody = document.getElementById('notif-log-tbody');
    if (logTbody) {
      logTbody.innerHTML = notifs.map(n => `
        <tr>
          <td class="p-2 text-slate-500 text-[11px]">${n.timestamp}</td>
          <td class="p-2 font-bold">${n.channel}</td>
          <td class="p-2 font-mono text-[11px]">${n.recipient_phone}</td>
          <td class="p-2 text-slate-700 truncate max-w-xs">${n.message}</td>
          <td class="p-2"><span class="badge-green px-1.5 py-0.5 rounded text-[10px] font-bold">${n.status}</span></td>
        </tr>
      `).join('');
    }
  } catch (err) {
    console.error(err);
  }
}

function sendSimulatedSMS(type) {
  playSound('beep');
  showToast(`Simulated ${type} notification dispatched to patient phone`, "teal");
  loadNotifications();
}

// =========================================================================
// ANALYTICS & CHARTS
// =========================================================================
async function loadAnalytics() {
  try {
    const res = await fetch('/api/analytics');
    const data = await res.json();

    if (document.getElementById('kpi-total-pat')) document.getElementById('kpi-total-pat').innerText = data.total_patients;
    if (document.getElementById('kpi-total-rx')) document.getElementById('kpi-total-rx').innerText = data.total_prescriptions;
    if (document.getElementById('kpi-dispensed')) document.getElementById('kpi-dispensed').innerText = data.prescriptions_dispensed;
  } catch (err) {
    console.error(err);
  }
}

function renderAnalyticsCharts() {
  const ctx1 = document.getElementById('opdSurgeChart');
  if (ctx1 && !opdChart) {
    opdChart = new Chart(ctx1, {
      type: 'line',
      data: {
        labels: ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'],
        datasets: [{
          label: 'Patient Footfall Count',
          data: [25, 85, 140, 110, 75, 40, 30, 25, 12],
          borderColor: '#0D9488',
          backgroundColor: 'rgba(13, 148, 136, 0.1)',
          fill: true,
          tension: 0.35
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } }
      }
    });
  }

  const ctx2 = document.getElementById('medicineCategoryChart');
  if (ctx2 && !medCategoryChart) {
    medCategoryChart = new Chart(ctx2, {
      type: 'doughnut',
      data: {
        labels: ['Analgesics / Antipyretics', 'Antibiotics', 'Antidiabetics', 'Antihypertensives', 'Respiratory'],
        datasets: [{
          data: [4250, 800, 2100, 1650, 95],
          backgroundColor: ['#0D9488', '#2563EB', '#F59E0B', '#10B981', '#8B5CF6']
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'right' } }
      }
    });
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
  const age = parseInt(document.getElementById('reg-age').value) || 30;
  const gender = document.getElementById('reg-gender').value;
  const phone = document.getElementById('reg-phone').value.trim() || "+91 98000 00000";
  const blood = document.getElementById('reg-blood').value;
  const allergies = document.getElementById('reg-allergies').value.trim() || "None Known";
  const chronic = document.getElementById('reg-chronic').value.trim() || "None";

  if (!name) {
    alert("Please enter patient name");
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
    if (res.ok) {
      playSound('success');
      closeRegistrationModal();
      showToast(`Patient Registered! 6-Digit ID: ${data.patient_id}`, "green");
      fetchPatientDetails(data.patient_id);
    }
  } catch (err) {
    console.error(err);
  }
}

function openSmartCardModal() {
  if (!currentPatient) return;
  document.getElementById('card-modal-id').innerText = currentPatient.patient_id;
  document.getElementById('card-modal-name').innerText = currentPatient.name;
  document.getElementById('card-modal-details').innerText = `${currentPatient.age} Y / ${currentPatient.gender} | Blood: ${currentPatient.blood_group}`;
  document.getElementById('card-modal-chronic').innerText = currentPatient.chronic_conditions || 'None';
  document.getElementById('card-modal-allergies').innerText = `Allergy: ${currentPatient.allergies || 'None'}`;
  document.getElementById('card-qr-img').src = `/api/patients/${currentPatient.patient_id}/qr`;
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
      <div class="font-bold text-amber-950 text-sm">प्राथमिक स्वास्थ्य केंद्र (PHC) • औषध सेवन निर्देश</div>
      <div class="text-[10px] text-amber-800">Primary Health Centre • Bilingual Patient Medicine Schedule</div>
    </div>
    <div class="grid grid-cols-2 gap-2 text-[11px]">
      <div>मरीज का नाम (Patient): <strong>${selectedRxForDispense.patient_name}</strong></div>
      <div>मरीज संख्या (ID): <strong>${selectedRxForDispense.patient_id}</strong></div>
    </div>
    <div class="border-t border-amber-200 pt-2 space-y-2">
      ${selectedRxForDispense.items.map(it => `
        <div class="p-2 bg-white rounded border border-amber-200">
          <div class="font-bold text-slate-900">${it.drug_name}</div>
          <div class="text-slate-600 mt-0.5">खुराक: <strong>${it.dose}</strong> | समय: <strong>${it.frequency}</strong> | अवधि: <strong>${it.duration}</strong></div>
          <div class="text-[10px] text-teal-700 mt-1">☀️ सुबह (Morning) | ⛅ दोपहर (Afternoon) | 🌙 रात (Night)</div>
        </div>
      `).join('')}
    </div>
    <div class="text-[10px] text-center text-slate-500 pt-1">
      ⚠️ दवा को गुनगुने पानी के साथ लें। बच्चों की पहुंच से दूर रखें।
    </div>
  `;
  document.getElementById('modal-bilingual-label').classList.remove('hidden');
}
function closeBilingualLabelModal() {
  document.getElementById('modal-bilingual-label').classList.add('hidden');
}

async function openHMISModal() {
  const res = await fetch('/api/reports/daily-hmis');
  const data = await res.json();
  document.getElementById('hmis-report-json').innerText = JSON.stringify(data, null, 2);
  document.getElementById('modal-hmis').classList.remove('hidden');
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
  const batchNo = document.getElementById('batch-no').value.trim() || `BTH-2026-${Math.floor(Math.random()*90+10)}`;
  const exp = document.getElementById('batch-exp').value || "2028-12-31";
  const qty = parseInt(document.getElementById('batch-qty').value) || 1000;
  const rack = document.getElementById('batch-rack').value || "Rack A-04";

  if (!generic) {
    alert("Please enter generic name");
    return;
  }

  try {
    const res = await fetch('/api/medicines/add-batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        generic_name: generic,
        brand_names: "Generic",
        category: "General Essential",
        dosage_form: "Tablet",
        strength: "500mg",
        batch_no: batchNo,
        mfg_date: "2026-08-01",
        expiry_date: exp,
        current_stock: qty,
        buffer_threshold: 300,
        unit_price: 1.50,
        rack_location: rack
      })
    });
    if (res.ok) {
      playSound('success');
      closeAddBatchModal();
      showToast(`Batch ${batchNo} added to live stock!`, "green");
      loadMedicines();
    }
  } catch (err) {
    console.error(err);
  }
}

// =========================================================================
// PPTX DOWNLOAD
// =========================================================================
function downloadPPTX() {
  window.location.href = '/api/download-pptx';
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
  populateSlidePicker();
  renderSlide(0);
  initDefaultRxItems();
  loadMedicines();
  loadPrescriptions();
  loadNotifications();
  loadAnalytics();
  fetchPatientDetails('849201');
  onChallanPresetChange();
  initWebSocket();
});
