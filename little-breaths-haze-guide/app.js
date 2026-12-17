(() => {
  const SCALES = {
    aqi: {
      label: "US AQI",
      unit: "AQI",
      max: 350,
      defaultVal: 115,
      presets: [
        { label: "Good (35)", value: 35 },
        { label: "Moderate (75)", value: 75 },
        { label: "Sensitive (115)", value: 115 },
        { label: "Unhealthy (165)", value: 165 },
        { label: "Severe (240)", value: 240 },
      ],
      classify(v) {
        if (v <= 50) return "good";
        if (v <= 100) return "moderate";
        if (v <= 150) return "sensitive";
        if (v <= 200) return "unhealthy";
        return "hazardous";
      },
    },
    psi: {
      label: "PSI / API",
      unit: "PSI/API",
      max: 350,
      defaultVal: 110,
      presets: [
        { label: "Good (40)", value: 40 },
        { label: "Moderate (80)", value: 80 },
        { label: "Unhealthy (120)", value: 120 },
        { label: "High (175)", value: 175 },
        { label: "Very Unhealthy (230)", value: 230 },
      ],
      classify(v) {
        if (v <= 50) return "good";
        if (v <= 100) return "moderate";
        if (v <= 150) return "sensitive";
        if (v <= 200) return "unhealthy";
        return "hazardous";
      },
    },
    pm25: {
      label: "PM2.5",
      unit: "µg/m³",
      max: 250,
      defaultVal: 42,
      presets: [
        { label: "Clean (10)", value: 10 },
        { label: "Moderate (25)", value: 25 },
        { label: "Elevated (42)", value: 42 },
        { label: "High (75)", value: 75 },
        { label: "Severe (150)", value: 150 },
      ],
      classify(v) {
        if (v <= 12) return "good";
        if (v <= 35) return "moderate";
        if (v <= 55) return "sensitive";
        if (v <= 150) return "unhealthy";
        return "hazardous";
      },
    },
  };

  const AGE_LABELS = {
    infant: "0–12 months (Infant)",
    toddler: "1–2 years (Young Toddler)",
    preschool: "2–4 years (Preschooler)",
  };

  const GUIDANCE = {
    good: {
      pill: "Good Air Quality",
      headline: "Safe for normal outdoor play and fresh air",
      bannerClass: "level-good",
      outdoor: {
        infant: "Normal stroller walks and shaded outdoor tummy time are fine.",
        toddler: "Normal outdoor walks, playground time, and park play are safe.",
        preschool: "Full outdoor active play is safe. Keep usual water breaks.",
      },
      indoor: "You can open windows for natural ventilation unless you live beside heavy traffic or smell smoke.",
      mask: {
        infant: "No mask needed—and never use masks on children under 2.",
        toddler: "No mask needed—and never use masks on children under 2.",
        preschool: "No mask needed for normal outdoor play.",
      },
      care: "Stick to normal hydration and routine meals. Keep your air purifier on standby if haze season is starting.",
    },
    moderate: {
      pill: "Moderate Air Quality",
      headline: "Okay for brief play, but watch sensitive little ones",
      bannerClass: "level-moderate",
      outdoor: {
        infant: "Keep stroller outings short and avoid busy roads; prefer morning hours when smoke is lower.",
        toddler: "Light outdoor play is fine; bring play indoors if your child has asthma, eczema flares, or starts coughing.",
        preschool: "Normal play is fine for healthy kids, but shorten intense running and switch indoors if smoke smells strong.",
      },
      indoor: "Close windows on the windward side if you notice haze smell. Run a HEPA purifier in the bedroom during naps and overnight.",
      mask: {
        infant: "Do NOT use masks under age 2. Use clean indoor air instead.",
        toddler: "Do NOT use masks under age 2. Use clean indoor air instead.",
        preschool: "Usually not needed at moderate levels unless your child is unusually sensitive or near visible smoke.",
      },
      care: "Offer extra sips of water or milk. Rinse faces and hands after outdoor time.",
    },
    sensitive: {
      pill: "Unhealthy for Young Kids",
      headline: "Move play indoors, shut windows, and filter bedroom air",
      bannerClass: "level-sensitive",
      outdoor: {
        infant: "Skip outdoor walks and errands if possible. Keep baby indoors in a filtered room.",
        toddler: "Skip playground time and move active games indoors; avoid outdoor strollers near traffic.",
        preschool: "Cancel outdoor sports or long playground sessions; keep outdoor exposure brief and calm only if needed.",
      },
      indoor: "Close all windows and exterior doors. Set AC to recirculate and run your True HEPA purifier continuously in your child’s play/sleep room.",
      mask: {
        infant: "NEVER place a mask on infants under 2. Keep them indoors with filtered air.",
        toddler: "NEVER place a mask on toddlers under 2. Keep them indoors with filtered air.",
        preschool: "For unavoidable outdoor transit, a snug child-sized KN95/KF94 may be used briefly under close adult watch—remove immediately if uncomfortable.",
      },
      care: "Encourage frequent fluids, avoid indoor cooking fumes/candles, and watch for dry cough, eye rubbing, or unusual crankiness.",
    },
    unhealthy: {
      pill: "Unhealthy Air Quality",
      headline: "Stay indoors in a clean-air room all day",
      bannerClass: "level-unhealthy",
      outdoor: {
        infant: "Keep baby strictly indoors except essential medical or travel needs.",
        toddler: "Keep toddler indoors all day. Use indoor sensory play, pillow forts, or gentle movement games.",
        preschool: "No outdoor play. Arrange indoor pickup/drop-off at daycare and keep children away from open doorways.",
      },
      indoor: "Keep windows closed and seal drafty door gaps with rolled towels. Run HEPA purifiers on medium-high in bedrooms and main living area.",
      mask: {
        infant: "NEVER use a mask under age 2. Use closed car/indoor filtered air for essential trips.",
        toddler: "NEVER use a mask under age 2. Use closed car/indoor filtered air for essential trips.",
        preschool: "Use a well-fitting child KN95/KF94 for essential outdoor walks (like car-to-clinic), supervised closely. Skip outdoor trips otherwise.",
      },
      care: "Use saline nasal drops for stuffy noses, bathe and change clothes after any outside trip, and monitor closely for wheezing or fast breathing.",
    },
    hazardous: {
      pill: "Very Unhealthy / Hazardous",
      headline: "Strict indoor shelter with continuous air filtration",
      bannerClass: "level-hazardous",
      outdoor: {
        infant: "Strict indoor shelter. Postpone non-urgent outings; use teleconsults when appropriate.",
        toddler: "Strict indoor shelter. Keep all play indoors inside your cleanest filtered room.",
        preschool: "Keep home from outdoor-oriented activities/school if clean indoor filtration isn’t available there.",
      },
      indoor: "Keep everyone inside one well-sealed Clean Air Room with HEPA purifier running on high. Set car & home AC strictly to recirculate.",
      mask: {
        infant: "NEVER put a mask on a child under 2. Rely solely on sealed, filtered indoor space.",
        toddler: "NEVER put a mask on a child under 2. Rely solely on sealed, filtered indoor space.",
        preschool: "Avoid going outdoors altogether. If emergency travel is unavoidable, use a snug child KN95/KF94 under continuous supervision.",
      },
      care: "Watch breathing rate, rib retractions, feeding intake, and alertness closely. Follow asthma action plans proactively and seek urgent care early if breathing looks labored.",
    },
  };

  const CHECKLIST_DATA = [
    {
      id: "hepa",
      title: "Check HEPA air purifier & spare filter",
      detail: "Vacuum pre-filter dust and make sure ionizer mode is turned off.",
    },
    {
      id: "ac",
      title: "Clean AC filters & set to recirculate",
      detail: "Stops hazy outdoor air from being pulled into bedrooms.",
    },
    {
      id: "saline",
      title: "Stock saline nasal drops/spray & bulb aspirator",
      detail: "Safe daily relief for stuffy noses in babies and toddlers.",
    },
    {
      id: "thermometer",
      title: "Verify working thermometer & pediatric clinic number",
      detail: "Save after-hours clinic or teleconsult contacts on your phone.",
    },
    {
      id: "masks24",
      title: "Child-sized KN95/KF94 masks (ONLY if child is 2–4 yrs)",
      detail: "Test fit briefly indoors before an urgent trip; never use under age 2.",
    },
    {
      id: "asthma",
      title: "Check prescribed inhalers / spacers & expiry dates",
      detail: "Especially critical if your child has wheezing history or asthma.",
    },
    {
      id: "towels",
      title: "Prepare draft blockers for door/window gaps",
      detail: "Rolled towels or weather-stripping tape help seal the Clean Air Room.",
    },
    {
      id: "hydration",
      title: "Plan easy hydration options",
      detail: "Extra water cups, soups, juicy fruits, or oral rehydration packets.",
    },
    {
      id: "indoor-kit",
      title: "Keep an “Indoor Haze Play Box” ready",
      detail: "Stickers, playdough, balloons, tunnels, and storybooks for cabin-fever days.",
    },
    {
      id: "caregiver",
      title: "Share haze rules with grandparents / daycare",
      detail: "Make sure every caregiver knows window, outdoor, and no-mask-under-2 rules.",
    },
  ];

  // State
  let currentScale = "aqi";
  let currentValue = SCALES.aqi.defaultVal;
  let currentAge = "toddler";

  // Elements
  const segBtns = document.querySelectorAll(".seg-btn");
  const ageBtns = document.querySelectorAll(".age-pill");
  const readingInput = document.getElementById("reading-input");
  const readingSlider = document.getElementById("reading-slider");
  const readingUnit = document.getElementById("reading-unit");
  const presetButtonsEl = document.getElementById("preset-buttons");

  const statusBanner = document.getElementById("status-banner");
  const statusPill = document.getElementById("status-pill");
  const statusHeadline = document.getElementById("status-headline");
  const statusNumber = document.getElementById("status-number");
  const statusScaleLabel = document.getElementById("status-scale-label");

  const adviceOutdoor = document.getElementById("advice-outdoor");
  const adviceIndoor = document.getElementById("advice-indoor");
  const adviceMask = document.getElementById("advice-mask");
  const adviceCare = document.getElementById("advice-care");

  const copyBriefBtn = document.getElementById("copy-brief-btn");
  const copyFeedback = document.getElementById("copy-feedback");

  function renderPresets() {
    const scaleCfg = SCALES[currentScale];
    presetButtonsEl.innerHTML = "";
    scaleCfg.presets.forEach((preset) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset-btn";
      btn.textContent = preset.label;
      btn.addEventListener("click", () => {
        setReading(preset.value);
      });
      presetButtonsEl.appendChild(btn);
    });
  }

  function setReading(val) {
    const max = SCALES[currentScale].max;
    const clamped = Math.max(0, Math.min(Number.isFinite(val) ? Math.round(val) : 0, 500));
    currentValue = clamped;
    readingInput.value = clamped;
    readingSlider.max = max;
    readingSlider.value = Math.min(clamped, max);
    renderAdvice();
  }

  function renderAdvice() {
    const scaleCfg = SCALES[currentScale];
    const levelKey = scaleCfg.classify(currentValue);
    const g = GUIDANCE[levelKey];

    statusBanner.className = `status-banner ${g.bannerClass}`;
    statusPill.textContent = g.pill;
    statusHeadline.textContent = g.headline;
    statusNumber.textContent = currentValue;
    statusScaleLabel.textContent = scaleCfg.label;

    adviceOutdoor.textContent = g.outdoor[currentAge];
    adviceIndoor.textContent = g.indoor;
    adviceMask.textContent = g.mask[currentAge];
    adviceCare.textContent = g.care;
  }

  segBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      segBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      currentScale = btn.dataset.scale;
      readingUnit.textContent = SCALES[currentScale].unit;
      renderPresets();
      setReading(SCALES[currentScale].defaultVal);
    });
  });

  ageBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      ageBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      currentAge = btn.dataset.age;
      renderAdvice();
    });
  });

  readingInput.addEventListener("input", (e) => {
    const parsed = parseInt(e.target.value, 10);
    if (!Number.isNaN(parsed)) {
      setReading(parsed);
    }
  });

  readingSlider.addEventListener("input", (e) => {
    setReading(parseInt(e.target.value, 10));
  });

  copyBriefBtn.addEventListener("click", async () => {
    const scaleCfg = SCALES[currentScale];
    const levelKey = scaleCfg.classify(currentValue);
    const g = GUIDANCE[levelKey];
    const briefText = [
      `Haze Care Plan Today (${scaleCfg.label}: ${currentValue} — ${g.pill})`,
      `Child Age: ${AGE_LABELS[currentAge]}`,
      `• Outdoor: ${g.outdoor[currentAge]}`,
      `• Indoors: ${g.indoor}`,
      `• Mask Rule: ${g.mask[currentAge]}`,
      `• Care: ${g.care}`,
      `Call us immediately if you notice fast breathing, chest pulling in at the ribs, bluish lips, or refusal to drink.`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(briefText);
      copyFeedback.textContent = "Copied caregiver summary to clipboard—ready to paste into WhatsApp or SMS.";
    } catch {
      copyFeedback.textContent = "Clipboard access unavailable here; you can screenshot or copy the cards above.";
    }
    setTimeout(() => {
      copyFeedback.textContent = "";
    }, 5000);
  });

  // Triage filter
  const triageTabs = document.querySelectorAll(".triage-tab");
  const triageCards = document.querySelectorAll(".triage-card");

  triageTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      triageTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      triageTabs.forEach((t) => t.setAttribute("aria-selected", t === tab ? "true" : "false"));

      const filter = tab.dataset.triage;
      triageCards.forEach((card) => {
        const show = filter === "all" || card.dataset.level === filter;
        card.classList.toggle("hidden", !show);
      });
    });
  });

  // Checklist with localStorage
  const STORAGE_KEY = "little_breaths_haze_checklist_v1";
  const checklistItemsEl = document.getElementById("checklist-items");
  const checklistCountEl = document.getElementById("checklist-count");
  const progressFillEl = document.getElementById("progress-fill");
  const resetChecklistBtn = document.getElementById("reset-checklist-btn");
  const printChecklistBtn = document.getElementById("print-checklist-btn");

  function loadCheckedMap() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveCheckedMap(map) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }

  function renderChecklist() {
    const checkedMap = loadCheckedMap();
    checklistItemsEl.innerHTML = "";
    let doneCount = 0;

    CHECKLIST_DATA.forEach((item) => {
      const isChecked = Boolean(checkedMap[item.id]);
      if (isChecked) doneCount += 1;

      const label = document.createElement("label");
      label.className = `check-item${isChecked ? " checked" : ""}`;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = isChecked;
      checkbox.addEventListener("change", () => {
        const nextMap = loadCheckedMap();
        nextMap[item.id] = checkbox.checked;
        saveCheckedMap(nextMap);
        renderChecklist();
      });

      const textWrap = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = item.title;
      const detail = document.createElement("span");
      detail.textContent = item.detail;
      textWrap.appendChild(title);
      textWrap.appendChild(detail);

      label.appendChild(checkbox);
      label.appendChild(textWrap);
      checklistItemsEl.appendChild(label);
    });

    checklistCountEl.textContent = `${doneCount} of ${CHECKLIST_DATA.length} ready`;
    progressFillEl.style.width = `${Math.round((doneCount / CHECKLIST_DATA.length) * 100)}%`;
  }

  resetChecklistBtn.addEventListener("click", () => {
    saveCheckedMap({});
    renderChecklist();
  });

  printChecklistBtn.addEventListener("click", () => {
    window.print();
  });

  // Mobile nav toggle
  const navToggle = document.querySelector(".nav-toggle");
  const primaryNav = document.getElementById("primary-nav");

  navToggle.addEventListener("click", () => {
    const open = primaryNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });

  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      primaryNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Init
  renderPresets();
  setReading(SCALES.aqi.defaultVal);
  renderChecklist();
})();
