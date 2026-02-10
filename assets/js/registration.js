// ==========================================
//  UNICORN 3.0 - REGISTRATION CONTROLLER
//  (Fixes: Visibility, Dynamic Fields & Event Time Lock)
// ==========================================

// CONSTANTS
const LOCK_SCREEN = document.getElementById('lock-screen');
const MAIN = document.getElementById('main-content');
const INTRO_SCREEN = document.getElementById('intro-lock-screen');

// GLOBAL SITE OPENING DATE (Overall Portal Lock)
const SITE_OPEN_DATE = new Date("2026-02-02T10:00:00"); 

// ==========================================
//  1. LOCK & INTRO SYSTEM (Startup Logic)
// ==========================================

window.onload = function() {
    checkLock();
};

function checkLock() {
    const now = new Date();

    // PHASE 1: SITE IS LOCKED (Before Global Opening)
    if (now < SITE_OPEN_DATE) {
        lockSite();
    } 
    // PHASE 2: SITE IS OPEN (Check Individual Event Times)
    else {
        unlockSite();
        // Wait simple sa delay taaki DOM ready ho jaye, fir events lock check karo
        setTimeout(checkEventLocks, 500); 
    }
}

function lockSite() {
    if (MAIN) MAIN.style.display = 'none';
    if (INTRO_SCREEN) INTRO_SCREEN.style.display = 'none';

    // Agar lock msg nahi hai toh inject karo
    if (!document.querySelector('.global-lock-msg')) {
        document.body.innerHTML += `
            <div class="global-lock-msg fixed inset-0 flex flex-col items-center justify-center bg-black text-center px-6 z-[9999]">
                <i class="fa-solid fa-lock text-gold text-7xl mb-6"></i>
                <h1 class="font-heading text-4xl md:text-5xl text-white mb-4">Registration Locked</h1>
                <p class="text-beige/70 max-w-xl">
                    Portal opens on <span class="text-emerald-glow font-mono">February 2, 2026 at 10:00 AM</span>.
                </p>
            </div>
        `;
    }
}

function unlockSite() {
    // Agar intro screen visible hai (first load), toh animation play karo
    if (INTRO_SCREEN && getComputedStyle(INTRO_SCREEN).display !== 'none') {
        playIntroSequence();
    } else {
        // Direct content dikhao (Fallback)
        revealContent();
    }
}

function revealContent() {
    if (MAIN) {
        MAIN.classList.remove('opacity-0');
        MAIN.style.opacity = '1';
    }
}

// **FAILSAFE**: Agar animation atak jaye, toh 3 second baad content jabardasti dikha do
setTimeout(revealContent, 3000);

function playIntroSequence() {
    const lockIcon = document.getElementById('intro-lock-icon');
    const modeText = document.getElementById('intro-mode-text');
    const loadingBar = document.getElementById('intro-bar');
    
    setTimeout(() => { if (loadingBar) loadingBar.style.width = "100%"; }, 100);
    setTimeout(() => { if (lockIcon) lockIcon.classList.add('shake-lock'); }, 500);
    setTimeout(() => {
        if (lockIcon) {
            lockIcon.classList.remove('fa-lock');
            lockIcon.classList.add('fa-lock-open', 'text-emerald-glow');
        }
    }, 1200);
    setTimeout(() => { if (modeText) modeText.classList.add('mode-text-reveal'); }, 1400);
    
    setTimeout(() => {
        if (INTRO_SCREEN) INTRO_SCREEN.classList.add('fade-out-intro');
        revealContent(); // Main content show karo
    }, 2800);
    
    setTimeout(() => { if (INTRO_SCREEN) INTRO_SCREEN.style.display = 'none'; }, 3600);
}

// ==========================================
//  2. EVENT TIME LOCKING (The Breakthrough Point)
// ==========================================

function checkEventLocks() {
    // Check agar events.js load hua hai ya nahi
    if (typeof events === 'undefined') {
        console.warn("Events data not loaded from events.js");
        return;
    }

    const now = new Date();
    const radioButtons = document.querySelectorAll('input[name="Event"]');

    radioButtons.forEach(radio => {
        // Event data find karo title ke basis pe
        const eventData = events.find(e => e.title === radio.value);

        if (eventData && eventData.startTime) {
            const startTime = new Date(eventData.startTime);

            // LOGIC: Agar Abhi ka time > Event Start Time hai, toh LOCK karo
            if (now >= startTime) {
                // 1. Radio Disable karo
                radio.disabled = true;
                radio.checked = false; 

                // 2. Card ko Grey out karo
                const card = radio.nextElementSibling;
                if (card) {
                    card.classList.add('opacity-40', 'cursor-not-allowed', 'grayscale');
                    card.classList.remove('hover:bg-white/10');
                    
                    // 3. "CLOSED" Badge lagao
                    if (!card.querySelector('.lock-badge')) {
                        const badge = document.createElement('div');
                        badge.className = "lock-badge absolute top-2 right-2 bg-red-600/90 text-white text-[9px] px-2 py-1 rounded font-gaming uppercase tracking-widest border border-red-400/50 z-10 shadow-lg";
                        badge.innerHTML = "<i class='fa-solid fa-lock mr-1'></i> REGISTRATION CLOSED";
                        card.classList.add('relative');
                        card.appendChild(badge);
                    }
                }
            }
        }
    });
}

// ==========================================
//  3. PLAYER FIELDS CONFIGURATION
// ==========================================
const teamSizeMapping = {
    "Crisis Cabinet": { min: 2, max: 2 },
    "Mind Switch": { min: 1, max: 1 },
    "Flop Tank": { min: 2, max: 3 }, // Fixed: event.js says 2-3 players
    "FacePop": { min: 2, max: 2 },
    "Wallistry": { min: 2, max: 2 },
    "Crochet Chronicles": { min: 1, max: 1 },
    "60 Seconds of Fame": { min: 1, max: 1 },
    "From Prompt to Plot": { min: 1, max: 1 },
    "Solo Surge": { min: 1, max: 1 },
    "Battle of Steps": { min: 6, max: 10 },
    "Vogue Vista": { min: 8, max: 10 }, // Fixed: event.js says 8-10 players
    "Face of Unicorn": { min: 2, max: 2 },
    "Campus Chase": { min: 3, max: 3 },
    "Level Up Bids (IPL Auctions)": { min: 1, max: 1 }, // Added missing event
    "BGMI": { min: 2, max: 4 }, // Matches event title
    "Free Fire": { min: 2, max: 4 } // Matches event title
};

let currentPlayerCount = 0;
let currentMaxPlayers = 0;

// ==========================================
//  4. FIELD GENERATION LOGIC (Fixed)
// ==========================================

// Global Function banaya taaki HTML onclick isse dhund sake
window.addNewPlayer = function () {
    if (currentPlayerCount < currentMaxPlayers) {
        addPlayerBlock(currentPlayerCount + 1);
        
        // Counter Update
        const countDisplay = document.getElementById('count-display');
        if (countDisplay) countDisplay.innerText = currentPlayerCount;

        // Button Hide agar limit poori ho gayi
        if (currentPlayerCount >= currentMaxPlayers) {
            const addBtn = document.getElementById('add-player-btn');
            if (addBtn) addBtn.style.display = 'none';
        }
    }
};

function generatePlayerFields(config) {
    const container = document.getElementById('player-profiles-container');
    if (!container) return;

    container.innerHTML = '';
    currentPlayerCount = 0;
    currentMaxPlayers = config.max;

    const oldBtn = document.getElementById('dynamic-controls');
    if (oldBtn) oldBtn.remove();

    // Agar 0 players hai (Contingent only)
    if (config.max === 0) {
        container.innerHTML = `<div class="p-8 text-center text-white/50 border border-white/10 rounded">Contingent Protocol Active</div>`;
        return;
    }

    // Min Players Generate karo
    for (let i = 1; i <= config.min; i++) {
        addPlayerBlock(i);
    }

    // Agar Range hai (e.g. 6-10), toh Add Button lagao
    if (config.max > config.min) {
        const btnContainer = document.createElement('div');
        btnContainer.id = "dynamic-controls";
        btnContainer.className = "flex justify-center pt-4";
        btnContainer.innerHTML = `
            <button type="button" onclick="window.addNewPlayer()" id="add-player-btn" 
                class="px-6 py-2 border border-emerald-glow text-emerald-glow font-gaming text-[10px] hover:bg-emerald-glow hover:text-pitch transition-all uppercase tracking-widest cursor-pointer">
                <i class="fa-solid fa-plus mr-2"></i> Add Operative (<span id="count-display">${currentPlayerCount}</span>/${currentMaxPlayers})
            </button>`;
        container.after(btnContainer);
    }
}

function addPlayerBlock(index) {
    const container = document.getElementById('player-profiles-container');
    const block = document.createElement('div');
    // Removed 'animate-pop-in' taaki visibility ka issue na ho
    block.className = "p-6 bg-white/5 border border-white/10 rounded-xl mb-6 relative";
    block.innerHTML = `
        <div class="absolute -top-3 left-4 bg-black px-2">
            <span class="text-gold font-gaming text-xs tracking-widest uppercase">PLAYER 0${index}</span>
        </div>
        <div class="grid md:grid-cols-2 gap-6 mt-2">
            <div class="space-y-2">
                <label class="text-[10px] text-gray-400 font-gaming uppercase tracking-widest">Full Name</label>
                <input type="text" name="Player${index}_Name" required class="w-full gaming-input rounded p-3 text-sm">
            </div>
            <div class="space-y-2">
                <label class="text-[10px] text-gray-400 font-gaming uppercase tracking-widest">Email</label>
                <input type="email" name="Player${index}_Email" required class="w-full gaming-input rounded p-3 text-sm">
            </div>
            <div class="space-y-2">
                <label class="text-[10px] text-gray-400 font-gaming uppercase tracking-widest">Phone</label>
                <input type="tel" name="Player${index}_Phone" required class="w-full gaming-input rounded p-3 text-sm">
            </div>
            <div class="space-y-2">
                <label class="text-[10px] text-gray-400 font-gaming uppercase tracking-widest">PRN Number</label>
                <input type="text" name="Player${index}_PRN" required class="w-full gaming-input rounded p-3 text-sm">
            </div>
            <div class="space-y-2 md:col-span-2">
                <label class="text-[10px] text-gray-400 font-gaming uppercase tracking-widest">Class (Level)</label>
                <select name="Player${index}_Year" required class="w-full gaming-input rounded p-3 text-sm">
                    <option value="">-- SELECT LEVEL --</option>
                    <option value="FY">FY</option><option value="SY">SY</option><option value="TY">TY</option><option value="PG">PG</option>
                </select>
            </div>
        </div>
        <div class="mt-4 pt-4 border-t border-white/5">
            <label class="text-[10px] text-emerald-glow uppercase block mb-2 tracking-widest">Upload ID Card</label>
            <input type="file" name="Player${index}_ID" accept="image/*" required 
                class="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:bg-emerald-glow/20 file:text-emerald-glow hover:file:bg-emerald-glow transition-all cursor-pointer">
        </div>`;
    container.appendChild(block);
    currentPlayerCount++;
}

// ==========================================
//  5. EVENT LISTENERS
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // Radio buttons pe listener lagao
    // Inside document.addEventListener('DOMContentLoaded', ...)
const radioButtons = document.querySelectorAll('input[name="Event"]');
radioButtons.forEach(radio => {
    radio.addEventListener('change', (e) => {
        // Find configuration in mapping, or default to Solo (1,1)
        const config = teamSizeMapping[e.target.value] || { min: 1, max: 1 };
        
        // Clear previous and generate new fields
        generatePlayerFields(config);
        
        // Visual scroll to the newly generated fields
        setTimeout(() => {
            const container = document.getElementById('player-profiles-container');
            if(container) container.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 300);
    });
});
    checkInitialParams();
});

function checkInitialParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('event');
    
    // URL se event uthao aur select karo
    if (eventId && typeof events !== 'undefined') {
        const selectedEvent = events.find(e => e.id == eventId);
        
        if (selectedEvent) {
            const val = selectedEvent.title;
            const btn = document.querySelector(`input[name="Event"][value="${val}"]`);
            
            // Sirf tab select karo agar wo DISABLED NAHI hai (locked nahi hai)
            if (btn && !btn.disabled) {
                btn.checked = true;
                const config = teamSizeMapping[val] || { min: 1, max: 1 };
                generatePlayerFields(config);
                setTimeout(() => btn.closest('label').scrollIntoView({ behavior: 'smooth', block: 'center' }), 500);
            }
        }
    }
}
// ==========================================
//  6. FORM SUBMISSION SYSTEM
// ==========================================
const scriptURL = 'https://script.google.com/macros/s/AKfycby6IikoV59in_ug59s2Ph-A24hFZqvt7JJZt2WE8dys2WkSBXDyKP-jNmFPix73VZx0/exec';
const form = document.forms['unicorn-registration'];
const submitBtn = document.getElementById('submit-btn');

function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve({ data: reader.result, name: file.name, type: file.type });
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

if (form) {
    form.addEventListener('submit', async e => {
        e.preventDefault();

        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const origText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-2"></i> DEPLOYING...';
        submitBtn.disabled = true;

        try {
            const formData = new FormData(form);
            const payload = {};

            for (const [key, value] of formData.entries()) {
                if (!(value instanceof File)) payload[key] = value;
            }

            for (let i = 1; i <= currentPlayerCount; i++) {
                const fileInput = form.querySelector(`input[name="Player${i}_ID"]`);
                if (fileInput && fileInput.files[0]) {
                    const fileData = await readFileAsBase64(fileInput.files[0]);
                    payload[`Player${i}_FileData`] = fileData.data;
                    payload[`Player${i}_FileName`] = fileData.name;
                }
            }

            await fetch(scriptURL, {
                method: 'POST',
                mode: 'no-cors',
                body: new URLSearchParams(payload)
            });

            showNotification("SUCCESS", "Registration Deployed.");
            form.reset();
            document.getElementById('player-profiles-container').innerHTML = 
                '<div class="text-center py-10 border-2 border-dashed border-white/5 rounded-xl"><p class="text-gray-500 font-mono text-xs uppercase tracking-widest">Select Mission to deploy fields...</p></div>';
            
            const oldBtn = document.getElementById('dynamic-controls');
            if (oldBtn) oldBtn.remove();
            window.scrollTo(0,0);

        } catch (err) {
            console.error(err);
            showNotification("ERROR", "Connection Failed.", true);
        } finally {
            submitBtn.innerHTML = origText;
            submitBtn.disabled = false;
        }
    });
}

function showNotification(title, message, isError = false) {
    const overlay = document.getElementById('custom-notification');
    const titleEl = document.getElementById('notification-title');
    const msgEl = document.getElementById('notification-message');
    if (titleEl) titleEl.innerText = title;
    if (msgEl) msgEl.innerText = message;
    if (titleEl && isError) titleEl.classList.add('text-red-500');
    else if (titleEl) titleEl.classList.remove('text-red-500');
    if (overlay) overlay.classList.remove('hidden');
}

window.closeNotification = function () {
    const overlay = document.getElementById('custom-notification');
    if (overlay) overlay.classList.add('hidden');
};