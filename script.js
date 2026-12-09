const colorModeStorageKey = "aether-color-mode";
const savedColorMode = localStorage.getItem(colorModeStorageKey) === "dark" ? "dark" : "light";
document.body.dataset.colorMode = savedColorMode;
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
const rewardStorageKey = "aether-rewards";
const rewardsPackCost = 20;
const collectiblePacks = [
  {
    id: "winter",
    name: "Frosty Finds",
    edition: "WINTER EDITION",
    description: "A little seasonal sparkle.",
    symbol: "❄",
    items: [
      { id: "snowflake", name: "Snowflake", symbol: "❄" },
      { id: "mittens", name: "Cozy Mittens", symbol: "♧" },
      { id: "snow-person", name: "Snow Person", symbol: "☃" },
      { id: "pine-tree", name: "Pine Tree", symbol: "♠" },
      { id: "warm-cocoa", name: "Warm Cocoa", symbol: "☕" }
    ]
  },
  {
    id: "animal",
    name: "Kindred Paws",
    edition: "ANIMAL EDITION",
    description: "Friendly faces to find.",
    symbol: "🐾",
    items: [
      { id: "fox", name: "Curious Fox", symbol: "🦊" },
      { id: "owl", name: "Night Owl", symbol: "🦉" },
      { id: "rabbit", name: "Meadow Rabbit", symbol: "🐇" },
      { id: "turtle", name: "Little Turtle", symbol: "🐢" },
      { id: "cat", name: "Cozy Cat", symbol: "🐈" }
    ]
  },
  {
    id: "flower",
    name: "Quiet Blooms",
    edition: "FLOWER EDITION",
    description: "Small moments of growth.",
    symbol: "✿",
    items: [
      { id: "daisy", name: "Sunny Daisy", symbol: "🌼" },
      { id: "sunflower", name: "Sunflower", symbol: "🌻" },
      { id: "tulip", name: "Spring Tulip", symbol: "🌷" },
      { id: "blossom", name: "Soft Blossom", symbol: "🌸" },
      { id: "four-leaf-clover", name: "Lucky Clover", symbol: "☘" }
    ]
  },
  {
    id: "space",
    name: "Little Orbit",
    edition: "SPACE EDITION",
    description: "A calm trip among the stars.",
    symbol: "✦",
    items: [
      { id: "crescent-moon", name: "Crescent Moon", symbol: "🌙" },
      { id: "ringed-planet", name: "Ringed Planet", symbol: "🪐" },
      { id: "shooting-star", name: "Shooting Star", symbol: "🌠" },
      { id: "comet", name: "Little Comet", symbol: "☄" },
      { id: "blue-earth", name: "Blue Earth", symbol: "🌎" }
    ]
  }
];

function createEmptyRewardData() {
  return {
    points: 0,
    awarded: {},
    plannerPointsByDate: {},
    collection: Object.fromEntries(collectiblePacks.map((pack) => [pack.id, []]))
  };
}

function loadRewardData() {
  const saved = JSON.parse(localStorage.getItem(rewardStorageKey) || "null");
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
    return createEmptyRewardData();
  }

  const rewardData = createEmptyRewardData();
  rewardData.points = Number.isFinite(saved.points) && saved.points >= 0 ? Math.floor(saved.points) : 0;
  rewardData.awarded = saved.awarded && typeof saved.awarded === "object" && !Array.isArray(saved.awarded)
    ? saved.awarded
    : {};
  rewardData.plannerPointsByDate = saved.plannerPointsByDate &&
    typeof saved.plannerPointsByDate === "object" &&
    !Array.isArray(saved.plannerPointsByDate)
    ? saved.plannerPointsByDate
    : {};

  collectiblePacks.forEach((pack) => {
    const savedItems = saved.collection?.[pack.id];
    if (Array.isArray(savedItems)) {
      rewardData.collection[pack.id] = savedItems.filter((itemId) =>
        pack.items.some((item) => item.id === itemId)
      );
    }
  });
  return rewardData;
}

let rewardData = loadRewardData();

function saveRewardData() {
  localStorage.setItem(rewardStorageKey, JSON.stringify(rewardData));
}

function awardPointsOnce(eventKey, points) {
  rewardData = loadRewardData();
  if (Object.hasOwn(rewardData.awarded, eventKey)) {
    return false;
  }

  rewardData.awarded[eventKey] = true;
  rewardData.points += points;
  saveRewardData();
  renderRewards();
  return true;
}

function awardPlannerPoints(date, plannerItemId) {
  awardPointsOnce(`planner:${date}:${plannerItemId}`, 3);
}

function createPlannerItemId() {
  return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `planner-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function countCollectedItems() {
  return collectiblePacks.reduce((count, pack) => {
    const owned = new Set(rewardData.collection[pack.id]);
    return count + pack.items.filter((item) => owned.has(item.id)).length;
  }, 0);
}

function renderRewards() {
  const pointsTotal = document.querySelector("#rewards-points-total");
  const packGrid = document.querySelector("#rewards-pack-grid");
  const collectibleGrid = document.querySelector("#collectible-grid");
  const totalProgress = document.querySelector("#rewards-total-progress");
  if (!pointsTotal || !packGrid || !collectibleGrid || !totalProgress) {
    return;
  }

  pointsTotal.textContent = String(rewardData.points);
  totalProgress.textContent = `${countCollectedItems()} of ${collectiblePacks.reduce((sum, pack) => sum + pack.items.length, 0)} collected`;
  packGrid.replaceChildren();
  collectibleGrid.replaceChildren();

  collectiblePacks.forEach((pack) => {
    const collected = new Set(rewardData.collection[pack.id]);
    const card = document.createElement("article");
    const art = document.createElement("div");
    const artSymbol = document.createElement("span");
    const info = document.createElement("div");
    const edition = document.createElement("span");
    const name = document.createElement("h4");
    const description = document.createElement("p");
    const progress = document.createElement("p");
    const openButton = document.createElement("button");

    card.className = `rewards-pack-card collectible-${pack.id}`;
    art.className = "rewards-pack-art";
    artSymbol.setAttribute("aria-hidden", "true");
    artSymbol.textContent = pack.symbol;
    art.append(artSymbol);
    info.className = "rewards-pack-info";
    edition.className = "collectible-edition";
    edition.textContent = pack.edition;
    name.textContent = pack.name;
    description.textContent = pack.description;
    progress.className = "rewards-pack-progress";
    progress.textContent = `${collected.size} of ${pack.items.length} unique collectables`;
    openButton.className = "rewards-pack-button";
    openButton.type = "button";
    openButton.textContent = `Open pack · ${rewardsPackCost} points`;
    openButton.addEventListener("click", () => openCollectiblePack(pack.id));
    info.append(edition, name, description, progress, openButton);
    card.append(art, info);
    packGrid.append(card);

    pack.items.forEach((collectible) => {
      const itemCard = document.createElement("article");
      const itemArt = document.createElement("div");
      const itemSymbol = document.createElement("span");
      const itemInfo = document.createElement("div");
      const itemEdition = document.createElement("span");
      const itemName = document.createElement("h4");
      const itemStatus = document.createElement("span");
      const copies = rewardData.collection[pack.id].filter((itemId) => itemId === collectible.id).length;
      const isCollected = copies > 0;

      itemCard.className = `collectible-card collectible-${pack.id}${isCollected ? " is-unlocked" : " is-locked"}`;
      itemArt.className = "collectible-art";
      itemSymbol.setAttribute("aria-hidden", "true");
      itemSymbol.textContent = collectible.symbol;
      itemArt.append(itemSymbol);
      itemInfo.className = "collectible-info";
      itemEdition.className = "collectible-edition";
      itemEdition.textContent = pack.edition;
      itemName.textContent = isCollected ? collectible.name : "Unrevealed collectible";
      itemStatus.className = "collectible-status";
      itemStatus.textContent = isCollected
        ? `✓ Collected${copies > 1 ? ` · ×${copies}` : ""}`
        : "⌑ Locked";
      itemInfo.append(itemEdition, itemName, itemStatus);
      itemCard.append(itemArt, itemInfo);
      collectibleGrid.append(itemCard);
    });
  });
}

function openCollectiblePack(packId) {
  const pack = collectiblePacks.find((entry) => entry.id === packId);
  if (!pack) {
    return;
  }
  if (rewardData.points < rewardsPackCost) {
    const status = document.querySelector("#rewards-status");
    if (status) {
      status.textContent = `Earn ${rewardsPackCost - rewardData.points} more points to open this pack.`;
    }
    return;
  }

  const collection = rewardData.collection[pack.id];
  const uncollected = pack.items.filter((item) => !collection.includes(item.id));
  const selectionPool = uncollected.length > 0 ? uncollected : pack.items;
  const selectedItem = selectionPool[Math.floor(Math.random() * selectionPool.length)];
  rewardData.points -= rewardsPackCost;
  collection.push(selectedItem.id);
  saveRewardData();
  renderRewards();

  const status = document.querySelector("#rewards-status");
  if (status) {
    status.textContent = `You collected ${selectedItem.name} from ${pack.name}.`;
  }
}

function setColorMode(mode) {
  const colorMode = mode === "dark" ? "dark" : "light";
  document.body.dataset.colorMode = colorMode;
  localStorage.setItem(colorModeStorageKey, colorMode);
}

document.querySelectorAll('input[name="color-mode"]').forEach((input) => {
  input.checked = input.value === savedColorMode;
  input.addEventListener("change", () => {
    if (input.checked) {
      setColorMode(input.value);
    }
  });
});

const waterDrops = document.querySelectorAll(".water-drop");
const waterCount = document.querySelector(".water-count");
const waterSaveButton = document.querySelector("#water-save-button");
const waterSaveStatus = document.querySelector("#water-save-status");
const waterStorageKey = "health-tracker-water-cups";
const waterDailyStorageKey = "health-tracker-water-cups-by-date";
const waterSubmissionStorageKey = "health-tracker-water-submission";
const waterDailyMigrationKey = "health-tracker-water-daily-migrated";
const waterRewardCupThreshold = 8;
const savedWaterByDate = JSON.parse(localStorage.getItem(waterDailyStorageKey) || "{}");
let waterDate = today;
let savedWaterSubmission = JSON.parse(localStorage.getItem(waterSubmissionStorageKey) || "null");
let waterSubmission = savedWaterSubmission &&
  typeof savedWaterSubmission === "object" &&
  savedWaterSubmission.date === waterDate &&
  Number.isInteger(savedWaterSubmission.cups) &&
  savedWaterSubmission.cups >= 0 &&
  savedWaterSubmission.cups <= waterDrops.length &&
  typeof savedWaterSubmission.rewarded === "boolean"
  ? savedWaterSubmission
  : null;
const hasSavedWaterForToday = savedWaterByDate &&
  typeof savedWaterByDate === "object" &&
  !Array.isArray(savedWaterByDate) &&
  Number.isFinite(savedWaterByDate[today]);

let cupsDrunk = hasSavedWaterForToday
  ? Number(savedWaterByDate[today])
  : localStorage.getItem(waterDailyMigrationKey) === "true"
    ? 0
    : Number(localStorage.getItem(waterStorageKey)) || 0;
cupsDrunk = Math.min(Math.max(Math.floor(cupsDrunk), 0), waterDrops.length);
localStorage.setItem(waterDailyMigrationKey, "true");

function updateWaterTracker() {
  const isSubmitted = Boolean(waterSubmission) ||
    Object.hasOwn(rewardData.awarded, `water-save:${waterDate}`);

  waterDrops.forEach((drop, index) => {
    const isFilled = index < cupsDrunk;
    drop.classList.toggle("is-filled", isFilled);
    drop.setAttribute("aria-pressed", String(isFilled));
    drop.setAttribute("aria-label", `Cup ${index + 1}, ${isFilled ? "filled" : "empty"}`);
    drop.disabled = isSubmitted;
  });

  waterCount.textContent = `${cupsDrunk} of ${waterDrops.length} cups tracked`;
  localStorage.setItem(waterStorageKey, String(cupsDrunk));
  const savedWater = savedWaterByDate &&
    typeof savedWaterByDate === "object" &&
    !Array.isArray(savedWaterByDate)
    ? savedWaterByDate
    : {};
  savedWater[waterDate] = cupsDrunk;
  localStorage.setItem(waterDailyStorageKey, JSON.stringify(savedWater));
}

function loadWaterSubmission(date) {
  const saved = JSON.parse(localStorage.getItem(waterSubmissionStorageKey) || "null");
  return saved &&
    typeof saved === "object" &&
    saved.date === date &&
    Number.isInteger(saved.cups) &&
    saved.cups >= 0 &&
    saved.cups <= waterDrops.length &&
    typeof saved.rewarded === "boolean"
    ? saved
    : null;
}

function refreshWaterTrackerDay() {
  const currentDate = dateKey(new Date());
  if (currentDate === waterDate) {
    return;
  }

  waterDate = currentDate;
  const hasSavedWater = savedWaterByDate &&
    typeof savedWaterByDate === "object" &&
    !Array.isArray(savedWaterByDate) &&
    Number.isFinite(savedWaterByDate[waterDate]);
  cupsDrunk = hasSavedWater ? Number(savedWaterByDate[waterDate]) : 0;
  cupsDrunk = Math.min(Math.max(Math.floor(cupsDrunk), 0), waterDrops.length);
  waterSubmission = loadWaterSubmission(waterDate);
  updateWaterTracker();
  updateWaterSaveReward();
}

waterDrops.forEach((drop, index) => {
  drop.addEventListener("click", () => {
    refreshWaterTrackerDay();
    if (drop.disabled) {
      return;
    }
    cupsDrunk = index < cupsDrunk ? index : index + 1;
    updateWaterTracker();
  });
});

function updateWaterSaveReward() {
  savedWaterSubmission = JSON.parse(localStorage.getItem(waterSubmissionStorageKey) || "null");
  waterSubmission = savedWaterSubmission &&
    typeof savedWaterSubmission === "object" &&
    savedWaterSubmission.date === waterDate &&
    Number.isInteger(savedWaterSubmission.cups) &&
    savedWaterSubmission.cups >= 0 &&
    savedWaterSubmission.cups <= waterDrops.length &&
    typeof savedWaterSubmission.rewarded === "boolean"
    ? savedWaterSubmission
    : null;

  const previouslyAwarded = Object.hasOwn(rewardData.awarded, `water-save:${waterDate}`);
  if (waterSubmission?.rewarded && !previouslyAwarded) {
    awardPointsOnce(`water-save:${waterDate}`, 5);
  }
  waterSaveButton.disabled = Boolean(waterSubmission) || previouslyAwarded;
  if (waterSubmission) {
    waterSaveStatus.textContent = waterSubmission.rewarded
      ? `Submitted: ${waterSubmission.cups} cups. You earned 5 points.`
      : `Submitted: ${waterSubmission.cups} cups. At least ${waterRewardCupThreshold} are needed to earn points.`;
  } else {
    waterSaveStatus.textContent = previouslyAwarded
      ? "Your water intake was already submitted today."
      : "";
  }
}

waterSaveButton.addEventListener("click", () => {
  refreshWaterTrackerDay();
  updateWaterSaveReward();
  if (waterSaveButton.disabled) {
    return;
  }

  waterSubmission = {
    date: waterDate,
    cups: cupsDrunk,
    rewarded: cupsDrunk >= waterRewardCupThreshold
  };
  localStorage.setItem(waterSubmissionStorageKey, JSON.stringify(waterSubmission));
  updateWaterTracker();

  if (waterSubmission.rewarded) {
    awardPointsOnce(`water-save:${waterDate}`, 5);
  }
  updateWaterSaveReward();
});

updateWaterTracker();
updateWaterSaveReward();
window.setInterval(() => {
  refreshWaterTrackerDay();
  refreshDailyReflectionDay();
}, 60_000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    refreshWaterTrackerDay();
    refreshDailyReflectionDay();
  }
});

const reflectionStorageKey = "health-tracker-daily-reflections";
const savedReflectionData = JSON.parse(localStorage.getItem(reflectionStorageKey) || "[]");
let reflections = Array.isArray(savedReflectionData) ? savedReflectionData : [];
let editingReflectionDate = today;
let openReflectionDate = null;
const reflectionForm = document.querySelector("#reflection-form");
const reflectionDateLabel = document.querySelector("#reflection-date");
const reflectionSaveButton = document.querySelector("#reflection-save-button");
const reflectionLockButton = document.querySelector("#reflection-lock-button");
const reflectionCancelButton = document.querySelector("#reflection-cancel-edit");
const reflectionStatus = document.querySelector("#reflection-status");
const reflectionHistoryList = document.querySelector("#reflection-history-list");
const reflectionHistoryEmpty = document.querySelector("#reflection-history-empty");
const reflectionDialog = document.querySelector("#reflection-dialog");
const reflectionDialogDate = document.querySelector("#reflection-dialog-date");
const reflectionDialogMood = document.querySelector("#reflection-dialog-mood");
const reflectionDialogDetails = document.querySelector("#reflection-dialog-details");
let reflectionCurrentDate = today;

function formatReflectionDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function getReflection(date) {
  return reflections.find((reflection) => reflection.date === date);
}

function saveReflections() {
  localStorage.setItem(reflectionStorageKey, JSON.stringify(reflections));
}

function getReflectionDraft(date) {
  return {
    date,
    mood: getReflection(date)?.mood || "",
    energy: reflectionForm.querySelector("#reflection-energy").value.trim(),
    experience: reflectionForm.querySelector("#reflection-experience").value.trim(),
    goal: reflectionForm.querySelector("#reflection-goal").value.trim()
  };
}

function hasWrittenReflection(reflection) {
  return Boolean(reflection.energy || reflection.experience || reflection.goal);
}

function updateReflectionLockButton() {
  const isToday = editingReflectionDate === reflectionCurrentDate;
  const hasSubmitted = Object.hasOwn(rewardData.awarded, `reflection:${reflectionCurrentDate}`);
  const hasContent = hasWrittenReflection(getReflectionDraft(editingReflectionDate));

  reflectionLockButton.hidden = !isToday;
  reflectionLockButton.disabled = !isToday || hasSubmitted || !hasContent;
  reflectionLockButton.textContent = hasSubmitted
    ? "Reflection locked for today"
    : "Lock in reflection · earn 10 points";
}

function setReflectionForm(date) {
  const reflection = getReflection(date);
  editingReflectionDate = date;
  reflectionDateLabel.dateTime = date;
  reflectionDateLabel.textContent = formatReflectionDate(date);
  reflectionForm.querySelector("#reflection-energy").value = reflection?.energy || "";
  reflectionForm.querySelector("#reflection-experience").value = reflection?.experience || "";
  reflectionForm.querySelector("#reflection-goal").value = reflection?.goal || "";
  reflectionCancelButton.hidden = date === reflectionCurrentDate;
  reflectionSaveButton.textContent = date === reflectionCurrentDate ? "Save Reflection" : "Save Changes";
  updateReflectionLockButton();
}

function renderReflectionHistory() {
  reflectionHistoryList.replaceChildren();
  const newestFirst = [...reflections].sort((a, b) => b.date.localeCompare(a.date));
  reflectionHistoryEmpty.hidden = newestFirst.length > 0;

  newestFirst.forEach((reflection) => {
    const card = document.createElement("button");
    const cardTop = document.createElement("span");
    const date = document.createElement("time");
    const mood = document.createElement("span");
    const preview = document.createElement("span");
    const shortNote = reflection.energy || reflection.experience || reflection.goal || "No written notes yet.";

    card.type = "button";
    card.className = "reflection-history-card";
    card.setAttribute("aria-label", `Open reflection for ${formatReflectionDate(reflection.date)}`);
    cardTop.className = "reflection-history-card-top";
    date.dateTime = reflection.date;
    date.textContent = formatReflectionDate(reflection.date);
    mood.className = "reflection-history-mood";
    mood.textContent = reflection.mood;
    preview.className = "reflection-history-preview";
    preview.textContent = shortNote.length > 100 ? `${shortNote.slice(0, 97)}...` : shortNote;
    cardTop.append(date, mood);
    card.append(cardTop, preview);
    card.addEventListener("click", () => openReflection(reflection.date));
    reflectionHistoryList.append(card);
  });
}

function openReflection(date) {
  const reflection = getReflection(date);
  if (!reflection) {
    return;
  }

  openReflectionDate = date;
  reflectionDialogDate.dateTime = date;
  reflectionDialogDate.textContent = formatReflectionDate(date);
  reflectionDialogMood.textContent = reflection.mood || "Journal";
  reflectionDialogDetails.replaceChildren();

  [
    ["What stood out and how it felt", reflection.energy],
    ["What you learned about yourself", reflection.experience],
    ["What you would like to explore tomorrow", reflection.goal]
  ].forEach(([label, answer]) => {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = answer || "No note added.";
    row.append(term, description);
    reflectionDialogDetails.append(row);
  });

  reflectionDialog.showModal();
}

reflectionForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const savedDate = editingReflectionDate;
  const reflection = getReflectionDraft(savedDate);
  const hasReflectionAnswer = hasWrittenReflection(reflection);
  if (!hasReflectionAnswer && !reflection.mood) {
    reflectionStatus.textContent = "Add a note whenever you feel like saving a reflection.";
    return;
  }
  const existingIndex = reflections.findIndex((entry) => entry.date === savedDate);

  if (existingIndex === -1) {
    reflections.push(reflection);
  } else {
    reflections[existingIndex] = reflection;
  }

  saveReflections();
  renderReflectionHistory();
  setReflectionForm(reflectionCurrentDate);
  reflectionStatus.textContent = savedDate === reflectionCurrentDate
    ? "Your reflection was saved for today."
    : `Your reflection for ${formatReflectionDate(savedDate)} was updated.`;
});

reflectionForm.querySelectorAll("textarea").forEach((input) => {
  input.addEventListener("input", updateReflectionLockButton);
});

reflectionLockButton.addEventListener("click", () => {
  const currentDate = dateKey(new Date());
  if (currentDate !== reflectionCurrentDate) {
    reflectionCurrentDate = currentDate;
    setReflectionForm(currentDate);
  }
  rewardData = loadRewardData();
  updateReflectionLockButton();
  if (reflectionLockButton.disabled || editingReflectionDate !== currentDate) {
    return;
  }

  const reflection = getReflectionDraft(currentDate);
  if (!hasWrittenReflection(reflection)) {
    updateReflectionLockButton();
    return;
  }

  const existingIndex = reflections.findIndex((entry) => entry.date === currentDate);
  if (existingIndex === -1) {
    reflections.push(reflection);
  } else {
    reflections[existingIndex] = reflection;
  }
  saveReflections();
  renderReflectionHistory();

  if (awardPointsOnce(`reflection:${currentDate}`, 10)) {
    reflectionStatus.textContent = "Your reflection is locked in. You earned 10 points.";
  } else {
    reflectionStatus.textContent = "Your reflection was already locked in today.";
  }
  updateReflectionLockButton();
});

function refreshDailyReflectionDay() {
  const currentDate = dateKey(new Date());
  if (currentDate === reflectionCurrentDate) {
    return;
  }

  reflectionCurrentDate = currentDate;
  setReflectionForm(currentDate);
  reflectionStatus.textContent = "";
}

reflectionCancelButton.addEventListener("click", () => {
  setReflectionForm(reflectionCurrentDate);
  reflectionStatus.textContent = "";
});

document.querySelector("#reflection-dialog-edit").addEventListener("click", () => {
  const date = openReflectionDate;
  reflectionDialog.close();
  if (date) {
    setReflectionForm(date);
    reflectionStatus.textContent = `Editing your reflection for ${formatReflectionDate(date)}.`;
    reflectionForm.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

document.querySelector("#reflection-dialog-delete").addEventListener("click", () => {
  const date = openReflectionDate;
  if (!date || !window.confirm("Delete this reflection? This cannot be undone.")) {
    return;
  }

  reflections = reflections.filter((reflection) => reflection.date !== date);
  saveReflections();
  renderReflectionHistory();
  reflectionDialog.close();
  if (editingReflectionDate === date) {
    setReflectionForm(reflectionCurrentDate);
  }
  reflectionStatus.textContent = `Your reflection for ${formatReflectionDate(date)} was deleted.`;
});

document.querySelector("#reflection-dialog-close").addEventListener("click", () => {
  reflectionDialog.close();
});

setReflectionForm(reflectionCurrentDate);
renderReflectionHistory();

const calendarGrid = document.querySelector("#calendar-grid");
const calendarMonth = document.querySelector("#calendar-month");
const calendarLayout = document.querySelector("#calendar-layout");
const dailyPlanner = document.querySelector("#daily-planner");
const dailyPlannerDate = document.querySelector("#daily-planner-date");
const plannerExerciseForm = document.querySelector("#planner-exercise-form");
const plannerExerciseSelect = document.querySelector("#planner-exercise-select");
const plannerCustomExerciseFields = document.querySelector("#planner-custom-exercise-fields");
const plannerCustomExerciseInput = document.querySelector("#planner-custom-exercise");
const plannerCustomExerciseType = document.querySelector("#planner-custom-exercise-type");
const plannerRepetitionFields = document.querySelector("#planner-repetition-fields");
const plannerSetsInput = document.querySelector("#planner-sets");
const plannerRepetitionsInput = document.querySelector("#planner-repetitions");
const plannerDurationFields = document.querySelector("#planner-duration-fields");
const plannerDurationInput = document.querySelector("#planner-duration");
const plannerDurationUnit = document.querySelector("#planner-duration-unit");
const plannerExerciseSubmit = document.querySelector("#planner-exercise-submit");
const plannerExerciseCancel = document.querySelector("#planner-exercise-cancel");
const plannerExerciseList = document.querySelector("#planner-exercise-list");
const plannerExerciseEmpty = document.querySelector("#planner-exercise-empty");
const plannerActivityForm = document.querySelector("#planner-activity-form");
const plannerActivityName = document.querySelector("#planner-activity-name");
const plannerActivityTime = document.querySelector("#planner-activity-time");
const plannerActivityDescription = document.querySelector("#planner-activity-description");
const plannerActivitySubmit = document.querySelector("#planner-activity-submit");
const plannerActivityCancel = document.querySelector("#planner-activity-cancel");
const plannerActivityList = document.querySelector("#planner-activity-list");
const plannerActivityEmpty = document.querySelector("#planner-activity-empty");
const plannerNotes = document.querySelector("#planner-notes");
const plannerSaveStatus = document.querySelector("#planner-save-status");
const calendarStorageKey = "health-tracker-calendar-plans";
const checkinStorageKey = "health-tracker-daily-checkins";
const checkinDateInput = document.querySelector("#checkin-date");
const moodForm = document.querySelector("#mood-form");
const moodStatus = document.querySelector("#mood-status");
const moodDeleteButton = document.querySelector("#mood-delete");
const moodHistory = document.querySelector("#mood-history");
const moodHistoryEmpty = document.querySelector("#mood-history-empty");
const sleepForm = document.querySelector("#sleep-form");
const sleepDurationInput = document.querySelector("#sleep-duration");
const sleepStatus = document.querySelector("#sleep-status");
const sleepDeleteButton = document.querySelector("#sleep-delete");
const sleepHistory = document.querySelector("#sleep-history");
const sleepHistoryEmpty = document.querySelector("#sleep-history-empty");
const gratitudeForm = document.querySelector("#gratitude-form");
const gratitudeNoteInput = document.querySelector("#gratitude-note");
const gratitudeStatus = document.querySelector("#gratitude-status");
const gratitudeDeleteButton = document.querySelector("#gratitude-delete");
const gratitudeHistory = document.querySelector("#gratitude-history");
const gratitudeHistoryEmpty = document.querySelector("#gratitude-history-empty");
const activitySummaryList = document.querySelector("#activity-summary-list");
const activitySummaryEmpty = document.querySelector("#activity-summary-empty");
let calendarDate = new Date();
let selectedCalendarDate = today;
let selectedCheckinDate = today;
let plannerOpen = false;
let editingPlannerExerciseIndex = null;
let editingPlannerActivityIndex = null;

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getCalendarPlans() {
  const savedPlans = JSON.parse(localStorage.getItem(calendarStorageKey) || "{}");
  if (!savedPlans || typeof savedPlans !== "object" || Array.isArray(savedPlans)) {
    return {};
  }

  const plans = {};
  Object.entries(savedPlans).forEach(([date, savedPlan]) => {
    if (Array.isArray(savedPlan)) {
      plans[date] = {
        exercises: savedPlan
          .filter((name) => typeof name === "string")
          .map((name) => ({
            id: "",
            name,
            custom: true,
            trackingType: "repetitions",
            sets: "",
            repetitions: "",
            duration: "",
            durationUnit: "minutes",
            completed: false
          })),
        activities: [],
        notes: ""
      };
      return;
    }

    if (!savedPlan || typeof savedPlan !== "object") {
      return;
    }

    const exercises = Array.isArray(savedPlan.exercises)
      ? savedPlan.exercises
        .filter((exercise) => exercise && typeof exercise === "object" && typeof exercise.name === "string")
        .map((exercise) => ({
        id: typeof exercise.id === "string" ? exercise.id : "",
          name: exercise.name,
          custom: Boolean(exercise.custom),
          libraryIndex: Number.isInteger(exercise.libraryIndex) ? exercise.libraryIndex : null,
          trackingType: exercise.trackingType === "duration" ? "duration" : "repetitions",
          sets: exercise.sets ?? "",
          repetitions: exercise.repetitions ?? "",
          duration: exercise.duration ?? "",
          durationUnit: exercise.durationUnit === "seconds" ? "seconds" : "minutes",
          completed: Boolean(exercise.completed)
        }))
      : [];
    const activities = Array.isArray(savedPlan.activities)
      ? savedPlan.activities
        .filter((activity) => activity && typeof activity === "object" && typeof activity.name === "string")
        .map((activity) => ({
          id: typeof activity.id === "string" ? activity.id : "",
          name: activity.name,
          time: typeof activity.time === "string" ? activity.time : "",
          description: typeof activity.description === "string" ? activity.description : "",
          completed: Boolean(activity.completed)
        }))
      : [];

    plans[date] = {
      exercises,
      activities,
      notes: typeof savedPlan.notes === "string" ? savedPlan.notes : ""
    };
  });

  return plans;
}

function saveCalendarPlans(plans) {
  localStorage.setItem(calendarStorageKey, JSON.stringify(plans));
}

function createEmptyDailyPlan() {
  return { exercises: [], activities: [], notes: "" };
}

function getDailyPlan(plans, date) {
  return plans[date] || createEmptyDailyPlan();
}

function saveDailyPlan(plans, date, dailyPlan) {
  if (
    dailyPlan.exercises.length === 0 &&
    dailyPlan.activities.length === 0 &&
    dailyPlan.notes.trim() === ""
  ) {
    delete plans[date];
  } else {
    plans[date] = dailyPlan;
  }
  saveCalendarPlans(plans);
}

function formatPlannerDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });
}

function getExerciseTrackingType(exercise) {
  return exercise.category === "Strength" || exercise.category === "Mobility"
    ? "repetitions"
    : "duration";
}

function populatePlannerExerciseOptions() {
  plannerExerciseSelect.replaceChildren();
  const placeholder = document.createElement("option");
  const customOption = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Choose an exercise";
  customOption.value = "custom";
  customOption.textContent = "Add a custom exercise";
  plannerExerciseSelect.append(placeholder);

  exerciseLibraryData.forEach((exercise, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = `${exercise.name} (${exercise.category})`;
    plannerExerciseSelect.append(option);
  });

  plannerExerciseSelect.append(customOption);
}

function updatePlannerExerciseFields() {
  const isCustom = plannerExerciseSelect.value === "custom";
  const selectedExercise = plannerExerciseSelect.value && !isCustom
    ? exerciseLibraryData[Number(plannerExerciseSelect.value)]
    : null;
  const trackingType = isCustom
    ? plannerCustomExerciseType.value
    : selectedExercise
      ? getExerciseTrackingType(selectedExercise)
      : "repetitions";

  plannerCustomExerciseFields.hidden = !isCustom;
  plannerCustomExerciseInput.disabled = !isCustom;
  plannerCustomExerciseInput.required = isCustom;
  plannerCustomExerciseType.disabled = !isCustom;
  plannerRepetitionFields.hidden = trackingType !== "repetitions";
  plannerSetsInput.disabled = trackingType !== "repetitions";
  plannerRepetitionsInput.disabled = trackingType !== "repetitions";
  plannerDurationFields.hidden = trackingType !== "duration";
  plannerDurationInput.disabled = trackingType !== "duration";
  plannerDurationUnit.disabled = trackingType !== "duration";
}

function createPlannerAction(label, action, callback) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "planner-entry-action";
  button.textContent = label;
  button.addEventListener("click", callback);
  button.setAttribute("aria-label", `${label} ${action}`);
  return button;
}

function updatePlannerExerciseCompletion(index, completed) {
  const plans = getCalendarPlans();
  const dailyPlan = getDailyPlan(plans, selectedCalendarDate);
  const exercise = dailyPlan.exercises[index];
  if (!exercise) {
    return;
  }
  const wasCompleted = exercise.completed;
  exercise.completed = completed;
  saveDailyPlan(plans, selectedCalendarDate, dailyPlan);
  if (!wasCompleted && completed) {
    awardPlannerPoints(selectedCalendarDate, exercise.id);
  }
  renderActivitySummary(selectedCheckinDate);
}

function updatePlannerActivityCompletion(index, completed) {
  const plans = getCalendarPlans();
  const dailyPlan = getDailyPlan(plans, selectedCalendarDate);
  const activity = dailyPlan.activities[index];
  if (!activity) {
    return;
  }
  activity.completed = completed;
  saveDailyPlan(plans, selectedCalendarDate, dailyPlan);
  renderActivitySummary(selectedCheckinDate);
}

function renderPlannerExercises(dailyPlan) {
  plannerExerciseList.replaceChildren();
  plannerExerciseEmpty.hidden = dailyPlan.exercises.length > 0;

  dailyPlan.exercises.forEach((exercise, index) => {
    const item = document.createElement("li");
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    const details = document.createElement("span");
    const name = document.createElement("strong");
    const dosage = document.createElement("span");
    const actions = document.createElement("div");

    item.className = "planner-entry";
    item.classList.toggle("is-complete", exercise.completed);
    label.className = "planner-entry-label";
    checkbox.type = "checkbox";
    checkbox.checked = exercise.completed;
    checkbox.setAttribute("aria-label", `Mark ${exercise.name} complete`);
    checkbox.addEventListener("change", () => {
      item.classList.toggle("is-complete", checkbox.checked);
      updatePlannerExerciseCompletion(index, checkbox.checked);
    });

    details.className = "planner-entry-details";
    name.className = "planner-entry-name";
    name.textContent = exercise.name;
    if (exercise.trackingType === "duration" && exercise.duration !== "") {
      dosage.textContent = `${exercise.duration} ${exercise.durationUnit}`;
    } else if (exercise.trackingType === "repetitions" && exercise.sets !== "" && exercise.repetitions !== "") {
      dosage.textContent = `${exercise.sets} sets x ${exercise.repetitions} reps`;
    }
    details.append(name);
    if (dosage.textContent) {
      dosage.className = "planner-entry-meta";
      details.append(dosage);
    }
    label.append(checkbox, details);

    actions.className = "planner-entry-actions";
    actions.append(
      createPlannerAction("Edit", exercise.name, () => beginPlannerExerciseEdit(index)),
      createPlannerAction("Delete", exercise.name, () => {
        cancelPlannerExerciseEdit();
        const plans = getCalendarPlans();
        const datePlan = getDailyPlan(plans, selectedCalendarDate);
        datePlan.exercises.splice(index, 1);
        saveDailyPlan(plans, selectedCalendarDate, datePlan);
        renderDailyPlanner();
      })
    );
    item.append(label, actions);
    plannerExerciseList.append(item);
  });
}

function renderPlannerActivities(dailyPlan) {
  plannerActivityList.replaceChildren();
  plannerActivityEmpty.hidden = dailyPlan.activities.length > 0;

  dailyPlan.activities.forEach((activity, index) => {
    const item = document.createElement("li");
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    const details = document.createElement("span");
    const name = document.createElement("strong");
    const time = document.createElement("span");
    const description = document.createElement("span");
    const actions = document.createElement("div");

    item.className = "planner-entry";
    item.classList.toggle("is-complete", activity.completed);
    label.className = "planner-entry-label";
    checkbox.type = "checkbox";
    checkbox.checked = activity.completed;
    checkbox.setAttribute("aria-label", `Mark ${activity.name} complete`);
    checkbox.addEventListener("change", () => {
      item.classList.toggle("is-complete", checkbox.checked);
      updatePlannerActivityCompletion(index, checkbox.checked);
    });

    details.className = "planner-entry-details";
    name.className = "planner-entry-name";
    name.textContent = activity.name;
    time.className = "planner-entry-meta";
    time.textContent = activity.time;
    details.append(name, time);
    if (activity.description) {
      description.className = "planner-entry-meta";
      description.textContent = activity.description;
      details.append(description);
    }
    label.append(checkbox, details);

    actions.className = "planner-entry-actions";
    actions.append(
      createPlannerAction("Edit", activity.name, () => beginPlannerActivityEdit(index)),
      createPlannerAction("Delete", activity.name, () => {
        cancelPlannerActivityEdit();
        const plans = getCalendarPlans();
        const datePlan = getDailyPlan(plans, selectedCalendarDate);
        datePlan.activities.splice(index, 1);
        saveDailyPlan(plans, selectedCalendarDate, datePlan);
        renderDailyPlanner();
      })
    );
    item.append(label, actions);
    plannerActivityList.append(item);
  });
}

function renderDailyPlanner() {
  calendarLayout.classList.toggle("has-planner", plannerOpen);
  dailyPlanner.hidden = !plannerOpen;
  dailyPlannerDate.textContent = formatPlannerDate(selectedCalendarDate);
  const dailyPlan = getDailyPlan(getCalendarPlans(), selectedCalendarDate);
  plannerNotes.value = dailyPlan.notes;
  renderPlannerExercises(dailyPlan);
  renderPlannerActivities(dailyPlan);
  renderActivitySummary(selectedCheckinDate);
}

function getDailyCheckins() {
  const savedCheckins = JSON.parse(localStorage.getItem(checkinStorageKey) || "{}");
  if (!savedCheckins || typeof savedCheckins !== "object" || Array.isArray(savedCheckins)) {
    return {};
  }

  const checkins = {};
  Object.entries(savedCheckins).forEach(([date, saved]) => {
    if (!saved || typeof saved !== "object") {
      return;
    }

    checkins[date] = {
      mood: ["Great", "Good", "Okay", "Low", "Tough"].includes(saved.mood) ? saved.mood : "",
      sleepDuration: typeof saved.sleepDuration === "number" && saved.sleepDuration >= 0 && saved.sleepDuration <= 24
        ? saved.sleepDuration
        : null,
      rested: Number.isInteger(saved.rested) && saved.rested >= 1 && saved.rested <= 5 ? saved.rested : null,
      gratitude: typeof saved.gratitude === "string" ? saved.gratitude : ""
    };
  });
  return checkins;
}

function saveDailyCheckins(checkins, date) {
  const entry = checkins[date];
  if (!entry || (!entry.mood && entry.sleepDuration === null && entry.rested === null && !entry.gratitude)) {
    delete checkins[date];
  }
  localStorage.setItem(checkinStorageKey, JSON.stringify(checkins));
}

function emptyDailyCheckin() {
  return { mood: "", sleepDuration: null, rested: null, gratitude: "" };
}

function formatCheckinDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function selectCheckinDate(date) {
  selectedCheckinDate = date;
  checkinDateInput.value = date;
  renderDailyCheckins();
}

function createCheckinHistoryItem(date, summary, label) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = `${formatCheckinDate(date)} · ${summary}`;
  button.setAttribute("aria-label", `Edit ${label} for ${formatCheckinDate(date)}: ${summary}`);
  button.addEventListener("click", () => selectCheckinDate(date));
  item.append(button);
  return item;
}

function renderCheckinHistory(entries, list, empty, formatSummary, label) {
  list.replaceChildren();
  const dates = Object.keys(entries).filter((date) => formatSummary(entries[date])).sort((a, b) => b.localeCompare(a));
  empty.hidden = dates.length > 0;
  dates.forEach((date) => {
    list.append(createCheckinHistoryItem(date, formatSummary(entries[date]), label));
  });
}

function renderDailyCheckins() {
  checkinDateInput.value = selectedCheckinDate;
  const checkins = getDailyCheckins();
  const entry = checkins[selectedCheckinDate] || emptyDailyCheckin();

  moodForm.querySelectorAll('input[name="daily-mood"]').forEach((input) => {
    input.checked = input.value === entry.mood;
  });
  moodDeleteButton.hidden = !entry.mood;
  moodStatus.textContent = "";

  sleepDurationInput.value = entry.sleepDuration === null ? "" : String(entry.sleepDuration);
  sleepForm.querySelectorAll('input[name="rested"]').forEach((input) => {
    input.checked = Number(input.value) === entry.rested;
  });
  sleepDeleteButton.hidden = entry.sleepDuration === null && entry.rested === null;
  sleepStatus.textContent = "";

  gratitudeNoteInput.value = entry.gratitude;
  gratitudeDeleteButton.hidden = !entry.gratitude;
  gratitudeStatus.textContent = "";

  renderCheckinHistory(
    checkins,
    moodHistory,
    moodHistoryEmpty,
    (saved) => saved.mood,
    "mood"
  );
  renderCheckinHistory(
    checkins,
    sleepHistory,
    sleepHistoryEmpty,
    (saved) => {
      const duration = saved.sleepDuration === null ? "" : `${saved.sleepDuration} hours`;
      const rested = saved.rested === null ? "" : `Rested ${saved.rested}/5`;
      return [duration, rested].filter(Boolean).join(" · ");
    },
    "sleep check-in"
  );
  renderCheckinHistory(
    checkins,
    gratitudeHistory,
    gratitudeHistoryEmpty,
    (saved) => saved.gratitude,
    "gratitude note"
  );
  renderActivitySummary(selectedCheckinDate);
}

function renderActivitySummary(date) {
  if (!activitySummaryList) {
    return;
  }

  const dailyPlan = getDailyPlan(getCalendarPlans(), date);
  const plannedItems = [
    ...dailyPlan.exercises.map((exercise) => ({
      name: exercise.name,
      detail: exercise.trackingType === "duration" && exercise.duration !== ""
        ? `${exercise.duration} ${exercise.durationUnit}`
        : exercise.sets !== "" && exercise.repetitions !== ""
          ? `${exercise.sets} sets x ${exercise.repetitions} reps`
          : "",
      completed: exercise.completed
    })),
    ...dailyPlan.activities.map((activity) => ({
      name: activity.name,
      detail: [activity.time, activity.description].filter(Boolean).join(" · "),
      completed: activity.completed
    }))
  ];

  activitySummaryList.replaceChildren();
  activitySummaryEmpty.hidden = plannedItems.length > 0;
  plannedItems.forEach((activity) => {
    const item = document.createElement("li");
    const name = document.createElement("span");
    const status = document.createElement("span");

    item.className = "activity-summary-item";
    name.className = "activity-summary-name";
    name.textContent = [activity.name, activity.detail].filter(Boolean).join(" · ");
    status.className = "activity-summary-status";
    status.textContent = activity.completed ? "Completed" : "Scheduled";
    item.append(name, status);
    activitySummaryList.append(item);
  });
}

checkinDateInput.value = selectedCheckinDate;
checkinDateInput.addEventListener("change", () => {
  if (checkinDateInput.value) {
    selectCheckinDate(checkinDateInput.value);
  }
});

moodForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const selectedMood = moodForm.querySelector('input[name="daily-mood"]:checked');
  if (!selectedMood) {
    moodStatus.textContent = "Choose a mood whenever you feel like saving one.";
    return;
  }

  const checkins = getDailyCheckins();
  const entry = checkins[selectedCheckinDate] || emptyDailyCheckin();
  entry.mood = selectedMood.value;
  checkins[selectedCheckinDate] = entry;
  saveDailyCheckins(checkins, selectedCheckinDate);
  renderDailyCheckins();
  moodStatus.textContent = `Mood saved for ${formatCheckinDate(selectedCheckinDate)}.`;
});

moodDeleteButton.addEventListener("click", () => {
  const checkins = getDailyCheckins();
  const entry = checkins[selectedCheckinDate];
  if (entry) {
    entry.mood = "";
    saveDailyCheckins(checkins, selectedCheckinDate);
    renderDailyCheckins();
    moodStatus.textContent = "Mood entry deleted.";
  }
});

sleepForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const durationValue = sleepDurationInput.value;
  const restedValue = sleepForm.querySelector('input[name="rested"]:checked')?.value;
  if (durationValue === "" && !restedValue) {
    sleepStatus.textContent = "Add a sleep detail whenever you feel like saving one.";
    return;
  }

  const checkins = getDailyCheckins();
  const entry = checkins[selectedCheckinDate] || emptyDailyCheckin();
  entry.sleepDuration = durationValue === "" ? null : Number(durationValue);
  entry.rested = restedValue ? Number(restedValue) : null;
  checkins[selectedCheckinDate] = entry;
  saveDailyCheckins(checkins, selectedCheckinDate);
  renderDailyCheckins();
  sleepStatus.textContent = `Sleep check-in saved for ${formatCheckinDate(selectedCheckinDate)}.`;
});

sleepDeleteButton.addEventListener("click", () => {
  const checkins = getDailyCheckins();
  const entry = checkins[selectedCheckinDate];
  if (entry) {
    entry.sleepDuration = null;
    entry.rested = null;
    saveDailyCheckins(checkins, selectedCheckinDate);
    renderDailyCheckins();
    sleepStatus.textContent = "Sleep check-in deleted.";
  }
});

gratitudeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const gratitude = gratitudeNoteInput.value.trim();
  if (!gratitude) {
    gratitudeStatus.textContent = "Write a note whenever something comes to mind.";
    return;
  }

  const checkins = getDailyCheckins();
  const entry = checkins[selectedCheckinDate] || emptyDailyCheckin();
  entry.gratitude = gratitude;
  checkins[selectedCheckinDate] = entry;
  saveDailyCheckins(checkins, selectedCheckinDate);
  renderDailyCheckins();
  gratitudeStatus.textContent = `Gratitude note saved for ${formatCheckinDate(selectedCheckinDate)}.`;
});

gratitudeDeleteButton.addEventListener("click", () => {
  const checkins = getDailyCheckins();
  const entry = checkins[selectedCheckinDate];
  if (entry) {
    entry.gratitude = "";
    saveDailyCheckins(checkins, selectedCheckinDate);
    renderDailyCheckins();
    gratitudeStatus.textContent = "Gratitude note deleted.";
  }
});

function renderCalendar() {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const gridStart = new Date(year, month, 1 - firstDay.getDay());

  calendarMonth.textContent = calendarDate.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  calendarGrid.replaceChildren();

  for (let index = 0; index < 42; index += 1) {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    const key = dateKey(date);
    const dayButton = document.createElement("button");

    dayButton.type = "button";
    dayButton.className = "calendar-day";
    dayButton.dataset.date = key;
    dayButton.textContent = String(date.getDate());
    dayButton.setAttribute("aria-label", date.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    }));
    dayButton.classList.toggle("is-outside", date.getMonth() !== month);
    dayButton.classList.toggle("is-selected", key === selectedCalendarDate);
    dayButton.setAttribute("aria-pressed", String(key === selectedCalendarDate));
    dayButton.addEventListener("click", () => {
      selectedCalendarDate = key;
      calendarDate = new Date(date.getFullYear(), date.getMonth(), 1);
      plannerOpen = true;
      cancelPlannerExerciseEdit();
      cancelPlannerActivityEdit();
      renderCalendar();
    });

    calendarGrid.append(dayButton);
  }

  renderDailyPlanner();
}

document.querySelector("#calendar-prev").addEventListener("click", () => {
  calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1);
  renderCalendar();
});

document.querySelector("#calendar-next").addEventListener("click", () => {
  calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1);
  renderCalendar();
});

document.querySelector("#planner-close").addEventListener("click", () => {
  plannerOpen = false;
  renderCalendar();
  calendarGrid.querySelector(`[data-date="${selectedCalendarDate}"]`)?.focus();
});

plannerExerciseSelect.addEventListener("change", updatePlannerExerciseFields);
plannerCustomExerciseType.addEventListener("change", updatePlannerExerciseFields);

function resetPlannerExerciseForm() {
  editingPlannerExerciseIndex = null;
  plannerExerciseForm.reset();
  plannerExerciseSubmit.textContent = "Add exercise";
  plannerExerciseCancel.hidden = true;
  updatePlannerExerciseFields();
}

function cancelPlannerExerciseEdit() {
  resetPlannerExerciseForm();
}

function beginPlannerExerciseEdit(index) {
  const dailyPlan = getDailyPlan(getCalendarPlans(), selectedCalendarDate);
  const exercise = dailyPlan.exercises[index];
  if (!exercise) {
    return;
  }

  editingPlannerExerciseIndex = index;
  plannerExerciseSelect.value = exercise.custom || exercise.libraryIndex === null
    ? "custom"
    : String(exercise.libraryIndex);
  plannerCustomExerciseInput.value = exercise.custom ? exercise.name : "";
  plannerCustomExerciseType.value = exercise.trackingType;
  plannerSetsInput.value = exercise.sets;
  plannerRepetitionsInput.value = exercise.repetitions;
  plannerDurationInput.value = exercise.duration;
  plannerDurationUnit.value = exercise.durationUnit;
  plannerExerciseSubmit.textContent = "Save exercise";
  plannerExerciseCancel.hidden = false;
  updatePlannerExerciseFields();
  plannerExerciseForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
  (exercise.custom ? plannerCustomExerciseInput : plannerExerciseSelect).focus();
}

plannerExerciseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const isCustom = plannerExerciseSelect.value === "custom";
  const libraryIndex = isCustom ? null : Number(plannerExerciseSelect.value);
  const libraryExercise = libraryIndex === null ? null : exerciseLibraryData[libraryIndex];
  const trackingType = isCustom
    ? plannerCustomExerciseType.value
    : libraryExercise
      ? getExerciseTrackingType(libraryExercise)
      : null;
  const name = isCustom ? plannerCustomExerciseInput.value.trim() : libraryExercise?.name;
  if (!name || !trackingType) {
    plannerExerciseSelect.focus();
    return;
  }

  const plans = getCalendarPlans();
  const dailyPlan = getDailyPlan(plans, selectedCalendarDate);
  const previousExercise = editingPlannerExerciseIndex === null
    ? null
    : dailyPlan.exercises[editingPlannerExerciseIndex];
  const exercise = {
    id: previousExercise?.id || createPlannerItemId(),
    name,
    custom: isCustom,
    libraryIndex,
    trackingType,
    sets: trackingType === "repetitions" ? plannerSetsInput.value : "",
    repetitions: trackingType === "repetitions" ? plannerRepetitionsInput.value : "",
    duration: trackingType === "duration" ? plannerDurationInput.value : "",
    durationUnit: plannerDurationUnit.value,
    completed: previousExercise?.completed || false
  };

  if (editingPlannerExerciseIndex === null) {
    dailyPlan.exercises.push(exercise);
  } else {
    dailyPlan.exercises[editingPlannerExerciseIndex] = exercise;
  }
  saveDailyPlan(plans, selectedCalendarDate, dailyPlan);
  resetPlannerExerciseForm();
  renderDailyPlanner();
});

plannerExerciseCancel.addEventListener("click", cancelPlannerExerciseEdit);

function resetPlannerActivityForm() {
  editingPlannerActivityIndex = null;
  plannerActivityForm.reset();
  plannerActivitySubmit.textContent = "Add activity";
  plannerActivityCancel.hidden = true;
}

function cancelPlannerActivityEdit() {
  resetPlannerActivityForm();
}

function beginPlannerActivityEdit(index) {
  const dailyPlan = getDailyPlan(getCalendarPlans(), selectedCalendarDate);
  const activity = dailyPlan.activities[index];
  if (!activity) {
    return;
  }

  editingPlannerActivityIndex = index;
  plannerActivityName.value = activity.name;
  plannerActivityTime.value = activity.time;
  plannerActivityDescription.value = activity.description;
  plannerActivitySubmit.textContent = "Save activity";
  plannerActivityCancel.hidden = false;
  plannerActivityForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
  plannerActivityName.focus();
}

plannerActivityForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = plannerActivityName.value.trim();
  if (!name) {
    plannerActivityName.focus();
    return;
  }

  const plans = getCalendarPlans();
  const dailyPlan = getDailyPlan(plans, selectedCalendarDate);
  const previousActivity = editingPlannerActivityIndex === null
    ? null
    : dailyPlan.activities[editingPlannerActivityIndex];
  const activity = {
    id: previousActivity?.id || createPlannerItemId(),
    name,
    time: plannerActivityTime.value,
    description: plannerActivityDescription.value.trim(),
    completed: previousActivity?.completed || false
  };

  if (editingPlannerActivityIndex === null) {
    dailyPlan.activities.push(activity);
  } else {
    dailyPlan.activities[editingPlannerActivityIndex] = activity;
  }
  saveDailyPlan(plans, selectedCalendarDate, dailyPlan);
  resetPlannerActivityForm();
  renderDailyPlanner();
});

plannerActivityCancel.addEventListener("click", cancelPlannerActivityEdit);

plannerNotes.addEventListener("input", () => {
  const plans = getCalendarPlans();
  const dailyPlan = getDailyPlan(plans, selectedCalendarDate);
  dailyPlan.notes = plannerNotes.value;
  saveDailyPlan(plans, selectedCalendarDate, dailyPlan);
  plannerSaveStatus.textContent = "Notes saved on this device.";
});

const personalizationSteps = [
  {
    title: "Age group",
    prompt: "Which age group are you in?",
    description: "Choose the age range that includes you.",
    optional: false,
    groups: [
      { key: "ageGroup", label: "Age group", selection: "single", options: ["13–14", "15–16", "17–18"] }
    ]
  },
  {
    title: "Wellbeing interests",
    prompt: "What would you like to focus on?",
    description: "Choose all that interest you. This question is optional.",
    optional: true,
    groups: [
      { key: "interests", label: "Wellbeing interests", selection: "multiple", options: ["Strength", "Flexibility", "Mobility", "Stamina", "General wellbeing"] }
    ]
  },
  {
    title: "Activity level",
    prompt: "How active are you these days?",
    description: "Pick the option that feels closest. This question is optional.",
    optional: true,
    groups: [
      { key: "activityLevel", label: "Current activity level", selection: "single", options: ["Not very active currently", "Some activity each week", "Regularly active", "Very active / participate in sports"] }
    ]
  },
  {
    title: "Preferred activities",
    prompt: "Which activities sound good to you?",
    description: "Choose all that you enjoy or would like to try. This question is optional.",
    optional: true,
    groups: [
      { key: "activities", label: "Preferred activities", selection: "multiple", options: ["Dancing", "Sports", "Walking", "Home workouts", "Stretching", "Other"] }
    ]
  },
  {
    title: "Exercise preferences",
    prompt: "What feels comfortable for you?",
    description: "Pick one choice in each group. This question is optional.",
    optional: true,
    groups: [
      { key: "environment", label: "Where do you prefer to exercise?", selection: "single", options: ["Indoors", "Outdoors"] },
      { key: "equipment", label: "Equipment preference", selection: "single", options: ["With equipment", "No equipment"] },
      { key: "sessionLength", label: "Session length", selection: "single", options: ["Shorter sessions", "Longer sessions"] }
    ]
  }
];

const personalizationStorageKey = "aether-personalization";
const savedPersonalization = JSON.parse(localStorage.getItem(personalizationStorageKey) || "null");
const personalizationAnswers =
  savedPersonalization?.answers && typeof savedPersonalization.answers === "object"
    ? { ...savedPersonalization.answers }
    : {};
let personalizationStep = Number.isInteger(savedPersonalization?.step) &&
  savedPersonalization.step >= 0 &&
  savedPersonalization.step < personalizationSteps.length
  ? savedPersonalization.step
  : 0;
let personalizationCompleted = savedPersonalization?.completed === true;
let personalizationError = "";
const personalizationQuestion = document.querySelector("#personalization-question");
const personalizationStepLabel = document.querySelector("#personalization-step-label");
const personalizationStepTitle = document.querySelector("#personalization-step-title");
const personalizationProgress = document.querySelector("#personalization-progress");
const personalizationWizard = document.querySelector("#personalization-wizard");
const personalizationComplete = document.querySelector("#personalization-complete");
const personalizationSummary = document.querySelector("#personalization-summary");
const personalizationBack = document.querySelector("#personalization-back");
const personalizationSkip = document.querySelector("#personalization-skip");
const personalizationContinue = document.querySelector("#personalization-continue");

function savePersonalization() {
  localStorage.setItem(personalizationStorageKey, JSON.stringify({
    answers: personalizationAnswers,
    step: personalizationStep,
    completed: personalizationCompleted
  }));
  if (typeof renderLibraryCategories === "function") {
    renderLibraryCategories();
  }
}

function renderPersonalization() {
  personalizationWizard.hidden = personalizationCompleted;
  personalizationComplete.hidden = !personalizationCompleted;

  if (personalizationCompleted) {
    personalizationSummary.replaceChildren();
    personalizationSteps.forEach((step) => {
      step.groups.forEach((group) => {
        const item = document.createElement("li");
        const label = document.createElement("strong");
        const value = document.createElement("span");
        const savedValue = personalizationAnswers[group.key];
        const selectedOptions = Array.isArray(savedValue)
          ? savedValue
          : savedValue
            ? [savedValue]
            : [];

        label.textContent = group.label;
        value.textContent = selectedOptions.length > 0 ? selectedOptions.join(", ") : "Not set";
        item.append(label, value);
        personalizationSummary.append(item);
      });
    });
    return;
  }

  const step = personalizationSteps[personalizationStep];
  personalizationQuestion.replaceChildren();
  personalizationStepLabel.textContent = `Question ${personalizationStep + 1} of ${personalizationSteps.length}`;
  personalizationStepTitle.textContent = step.title;
  personalizationProgress.value = personalizationStep + 1;
  personalizationBack.disabled = personalizationStep === 0;
  personalizationSkip.hidden = !step.optional;
  personalizationContinue.textContent = personalizationStep === personalizationSteps.length - 1
    ? "Save preferences"
    : "Continue";

  const prompt = document.createElement("h3");
  const description = document.createElement("p");
  prompt.className = "personalization-prompt";
  prompt.textContent = step.prompt;
  description.className = "personalization-description";
  description.textContent = step.description;
  personalizationQuestion.append(prompt, description);

  if (personalizationError) {
    const error = document.createElement("p");
    error.className = "personalization-error";
    error.setAttribute("role", "alert");
    error.textContent = personalizationError;
    personalizationQuestion.append(error);
  }

  step.groups.forEach((group) => {
    const groupElement = document.createElement("div");
    const options = document.createElement("div");
    groupElement.className = "personalization-choice-group";
    groupElement.setAttribute("role", "group");
    groupElement.setAttribute("aria-label", group.label);
    options.className = "personalization-options";
    options.classList.toggle("is-segmented", group.selection === "single");

    if (step.groups.length > 1) {
      const groupLabel = document.createElement("p");
      groupLabel.className = "personalization-group-label";
      groupLabel.textContent = group.label;
      groupElement.append(groupLabel);
    }

    group.options.forEach((option) => {
      const choice = document.createElement("button");
      const savedValue = personalizationAnswers[group.key];
      const isSelected = group.selection === "multiple"
        ? Array.isArray(savedValue) && savedValue.includes(option)
        : savedValue === option;

      choice.type = "button";
      choice.className = "personalization-choice";
      choice.textContent = option;
      choice.setAttribute("aria-pressed", String(isSelected));
      choice.classList.toggle("is-selected", isSelected);
      choice.addEventListener("click", () => {
        if (group.selection === "multiple") {
          const selectedOptions = Array.isArray(personalizationAnswers[group.key])
            ? personalizationAnswers[group.key]
            : [];
          personalizationAnswers[group.key] = selectedOptions.includes(option)
            ? selectedOptions.filter((selectedOption) => selectedOption !== option)
            : [...selectedOptions, option];
        } else {
          personalizationAnswers[group.key] = option;
        }

        personalizationError = "";
        const error = personalizationQuestion.querySelector(".personalization-error");
        if (error) {
          error.remove();
        }

        savePersonalization();
        options.querySelectorAll(".personalization-choice").forEach((optionButton, index) => {
          const optionValue = group.options[index];
          const isOptionSelected = group.selection === "multiple"
            ? personalizationAnswers[group.key].includes(optionValue)
            : personalizationAnswers[group.key] === optionValue;
          optionButton.classList.toggle("is-selected", isOptionSelected);
          optionButton.setAttribute("aria-pressed", String(isOptionSelected));
        });
      });

      options.append(choice);
    });

    groupElement.append(options);
    personalizationQuestion.append(groupElement);
  });
}

personalizationBack.addEventListener("click", () => {
  if (personalizationStep > 0) {
    personalizationStep -= 1;
    personalizationError = "";
    savePersonalization();
    renderPersonalization();
  }
});

personalizationSkip.addEventListener("click", () => {
  personalizationError = "";

  if (personalizationStep === personalizationSteps.length - 1) {
    personalizationCompleted = true;
  } else {
    personalizationStep += 1;
  }

  savePersonalization();
  renderPersonalization();
});

personalizationContinue.addEventListener("click", () => {
  if (personalizationStep === 0 && !personalizationAnswers.ageGroup) {
    personalizationError = "Choose your age group to continue.";
    renderPersonalization();
    return;
  }

  personalizationError = "";
  if (personalizationStep === personalizationSteps.length - 1) {
    personalizationCompleted = true;
  } else {
    personalizationStep += 1;
  }

  savePersonalization();
  renderPersonalization();
});

document.querySelector("#personalization-edit").addEventListener("click", () => {
  personalizationCompleted = false;
  personalizationStep = 0;
  savePersonalization();
  renderPersonalization();
});

renderPersonalization();

const exerciseLibraryCategories = [
  {
    name: "Strength",
    key: "strength",
    symbol: "↟",
    description: "Simple, controlled movements to explore strength at a comfortable pace."
  },
  {
    name: "Flexibility",
    key: "flexibility",
    symbol: "〰",
    description: "Gentle stretches that let you move through a comfortable range."
  },
  {
    name: "Mobility",
    key: "mobility",
    symbol: "⤾",
    description: "Easy movements to explore how your joints and body move."
  },
  {
    name: "Stamina",
    key: "stamina",
    symbol: "↗",
    description: "Enjoyable activities you can adjust to your own energy and pace."
  },
  {
    name: "General Wellbeing",
    key: "general-wellbeing",
    symbol: "✿",
    description: "Calm movement and mindful pauses for everyday wellbeing."
  }
];

const exerciseLibraryData = [
  {
    name: "Chair sit-to-stands",
    category: "Strength",
    bodyAreas: "Thighs, hips and glutes",
    benefits: "Practises a useful everyday movement and steady leg control.",
    steps: ["Stand in front of a stable chair, feet about hip-width apart.", "Bend your hips and knees to sit down gently.", "Press through your feet to stand back up at a steady pace."],
    suggestion: "Optional start: try 5 comfortable repetitions, then pause or stop whenever you like.",
    rest: "Rest between repetitions or take a longer break. There is no daily target.",
    easier: "Use a higher chair and your hands for support, or practise only the sit-down part.",
    illustration: "chair-squat"
  },
  {
    name: "Wall push-ups",
    category: "Strength",
    bodyAreas: "Chest, shoulders and arms",
    benefits: "Builds familiarity with a pushing movement using a wall for support.",
    steps: ["Face a wall and place your hands on it around shoulder height.", "Step back a little, keeping your body comfortable and steady.", "Bend your elbows to bring your chest toward the wall, then gently press away."],
    suggestion: "Optional start: try 5–8 smooth repetitions and see how they feel.",
    rest: "Pause whenever you need; keep the movement easy rather than rushing.",
    easier: "Stand closer to the wall and make the bend smaller.",
    illustration: "wall-push"
  },
  {
    name: "Bird-dog reach",
    category: "Strength",
    bodyAreas: "Core, back, shoulders and hips",
    benefits: "Practises balance and control while reaching in opposite directions.",
    steps: ["Start on hands and knees on a comfortable surface.", "Gently reach one arm forward; if steady, reach the opposite leg back.", "Return slowly and try the other side."],
    suggestion: "Optional start: try 3–5 slow reaches on each side.",
    rest: "Pause between sides or whenever you want.",
    easier: "Keep both knees down and move one arm or one leg at a time.",
    illustration: "bird-dog"
  },
  {
    name: "Seated back-of-leg stretch",
    category: "Flexibility",
    bodyAreas: "Back of thighs",
    benefits: "Offers a gentle way to explore a stretch in the back of your legs.",
    steps: ["Sit near the front of a sturdy chair.", "Slide one heel forward with a soft bend in the knee.", "Keep your back long and lean forward just a little until the stretch feels gentle."],
    suggestion: "Optional start: hold an easy stretch for about 10–20 seconds, then switch sides.",
    rest: "Sit upright and relax between sides. Never bounce or push into pain.",
    easier: "Keep the knee more bent and lean forward less.",
    illustration: "seated-stretch"
  },
  {
    name: "Wall calf stretch",
    category: "Flexibility",
    bodyAreas: "Calves and ankles",
    benefits: "Gently stretches the lower leg while using a wall for balance.",
    steps: ["Stand facing a wall with your hands resting on it.", "Step one foot back and keep it pointing forward.", "Bend the front knee slightly and let the back heel feel heavy on the floor."],
    suggestion: "Optional start: hold for about 10–20 seconds on each side.",
    rest: "Come out of the stretch between sides; use a relaxed, comfortable hold.",
    easier: "Take a smaller step back and keep both knees soft.",
    illustration: "calf-stretch"
  },
  {
    name: "Across-the-chest shoulder stretch",
    category: "Flexibility",
    bodyAreas: "Shoulders and upper arms",
    benefits: "Creates a gentle stretch across the back of the shoulder.",
    steps: ["Stand or sit comfortably with relaxed shoulders.", "Bring one arm across your chest.", "Use the other arm to support it gently, without pulling hard."],
    suggestion: "Optional start: hold for about 10–20 seconds on each side.",
    rest: "Relax your arms between sides and keep breathing normally.",
    easier: "Keep the arm lower and closer to your body.",
    illustration: "shoulder-stretch"
  },
  {
    name: "Cat-cow movement",
    category: "Mobility",
    bodyAreas: "Back, shoulders and torso",
    benefits: "Explores gentle movement through the back and torso.",
    steps: ["Start on hands and knees, or sit upright in a chair.", "Breathe out and gently round your back.", "Breathe in and return to a comfortable neutral position; move slowly."],
    suggestion: "Optional start: try 4–6 slow, comfortable movements.",
    rest: "Pause in a neutral position whenever you like; keep the range small.",
    easier: "Do the movement seated, with your hands resting on your thighs.",
    illustration: "cat-cow"
  },
  {
    name: "Shoulder circles",
    category: "Mobility",
    bodyAreas: "Shoulders and upper back",
    benefits: "Adds a simple, low-effort movement break for the shoulders.",
    steps: ["Sit or stand with your arms relaxed.", "Slowly circle your shoulders forward a few times.", "Reverse the direction, keeping the circles easy and smooth."],
    suggestion: "Optional start: try 4–6 circles in each direction.",
    rest: "Stop or pause at any time and avoid forcing a large circle.",
    easier: "Make the circles very small, or move one shoulder at a time.",
    illustration: "shoulder-circles"
  },
  {
    name: "Seated ankle circles",
    category: "Mobility",
    bodyAreas: "Ankles and lower legs",
    benefits: "Gently moves the ankles while seated and supported.",
    steps: ["Sit comfortably with one foot slightly lifted or resting lightly on the floor.", "Slowly draw a small circle with your toes.", "Change direction and then switch feet."],
    suggestion: "Optional start: try 4–6 circles each way on each side.",
    rest: "Set your foot down whenever you want and take a comfortable pause.",
    easier: "Keep your heel on the floor and make the circles smaller.",
    illustration: "ankle-circles"
  },
  {
    name: "Easy-paced walk",
    category: "Stamina",
    bodyAreas: "Legs, hips and heart-lung system",
    benefits: "A familiar way to enjoy movement indoors or outside at your own pace.",
    steps: ["Choose a comfortable, familiar route or walk around your home.", "Start at an easy pace where you can talk comfortably.", "Slow down or turn back whenever you feel ready."],
    suggestion: "Optional start: take a short walk, even just a few minutes, if that feels right today.",
    rest: "Take breaks as often as you like; distance and time are not goals.",
    easier: "Walk indoors, take a slower pace, or do a few steps near a stable support.",
    illustration: "walking"
  },
  {
    name: "Favourite-song dance break",
    category: "Stamina",
    bodyAreas: "Legs, hips, arms and torso",
    benefits: "Makes room for playful movement with music you enjoy.",
    steps: ["Pick a song you like and clear a comfortable space.", "Move in any way that feels fun: sway, step or move your arms.", "Slow down, pause or stop whenever you want."],
    suggestion: "Optional start: enjoy part of one song, or just a few minutes.",
    rest: "Take a breather between songs; there is no need to keep moving the whole time.",
    easier: "Dance seated or keep the movement small and gentle.",
    illustration: "dance"
  },
  {
    name: "Supported march in place",
    category: "Stamina",
    bodyAreas: "Legs, hips and core",
    benefits: "Offers a simple way to add gentle movement in a small space.",
    steps: ["Stand beside a sturdy chair or counter and hold it lightly if helpful.", "Lift one foot a little, set it down, then lift the other.", "Continue at a pace that feels comfortable, then stop when ready."],
    suggestion: "Optional start: try 20–30 seconds, or just a few alternating steps.",
    rest: "Pause whenever you need and take a longer rest if you want.",
    easier: "Stay seated and gently lift one foot at a time.",
    illustration: "marching"
  },
  {
    name: "Comfortable breathing pause",
    category: "General Wellbeing",
    bodyAreas: "Breathing muscles and torso",
    benefits: "Offers a quiet moment to notice your breathing and settle at your own pace.",
    steps: ["Sit somewhere comfortable and let your shoulders relax.", "Notice your natural breathing without trying to change it.", "When you are ready, look around and return to what you were doing."],
    suggestion: "Optional start: take a 30–60 second pause, or make it shorter.",
    rest: "Breathe normally; stop the exercise if focusing on your breath feels uncomfortable.",
    easier: "Keep your eyes open and focus on a comfortable object in the room instead.",
    illustration: "breathing"
  },
  {
    name: "Gentle reach and relax",
    category: "General Wellbeing",
    bodyAreas: "Shoulders, arms and sides of the torso",
    benefits: "Creates a small movement break after sitting or studying.",
    steps: ["Sit or stand comfortably and let your arms rest.", "Reach one arm upward only as far as feels easy.", "Lower it slowly, relax, and try the other side if you like."],
    suggestion: "Optional start: try one or two reaches on each side, whenever a break sounds good.",
    rest: "Take your time between reaches and do not hold a forced position.",
    easier: "Reach forward instead of overhead, or keep the movement very small.",
    illustration: "gentle-reach"
  },
  {
    name: "Supported one-foot balance",
    category: "General Wellbeing",
    bodyAreas: "Ankles, legs and core",
    benefits: "Practises steady balance with a chair or wall close by.",
    steps: ["Stand beside a sturdy chair or wall and hold it if needed.", "Shift your weight gently onto one foot.", "If comfortable, lift the other heel or foot slightly, then set it down and switch."],
    suggestion: "Optional start: try a few seconds on each side, or simply practise shifting your weight.",
    rest: "Set both feet down and pause whenever you like. Keep support within reach.",
    easier: "Keep both feet on the floor and gently shift your weight side to side.",
    illustration: "balance"
  }
];

const libraryIllustrations = {
  "chair-squat": {
    head: "M72 23C72 17 76 13 82 13C88 13 91 18 90 24C89 29 86 32 82 33C77 32 73 28 72 23Z",
    hair: "M72 22C73 16 77 12 83 12C88 12 91 16 91 21C87 18 84 18 81 19C78 20 75 22 72 24",
    face: ["M77 23H78", "M85 23H86", "M81 24L80 27L82 28", "M79 30Q82 31 84 29"],
    torso: ["M77 34C74 35 71 38 70 42L73 56C75 61 80 65 87 66L95 62L91 43C90 38 86 35 83 34", "M77 35L82 39L87 35"],
    arms: [
      "M72 40C70 43 70 46 73 48L85 53L100 56Q103 57 104 54M69 43L71 50L83 56L99 59",
      "M86 40C89 42 91 45 93 47L105 52Q108 53 109 51M85 44L91 50L104 56L108 55"
    ],
    legs: [
      "M78 63C81 66 86 69 92 74L100 82L101 97M85 66L89 73L96 83L96 97M97 97Q101 99 106 99",
      "M88 64L97 69L108 77L111 95M94 67L102 73L114 79L117 95M111 95Q115 97 120 97"
    ],
    props: ["M104 78H151M109 78V102M148 78V102M148 49V102"],
    details: ["M73 56Q80 59 87 57", "M89 42Q92 51 94 60"]
  },
  "wall-push": {
    head: "M58 25C57 19 60 15 65 14C71 13 75 17 76 22L74 28L70 32L67 37L61 33L60 29Z",
    hair: "M58 24C57 18 61 14 66 14C71 14 75 17 76 22Q71 19 67 21L61 27",
    face: ["M72 24L75 25L72 27", "M68 28L70 29"],
    torso: ["M69 35C74 37 78 40 82 44L98 59C101 62 100 67 97 70L91 75L85 69L71 55L65 46", "M70 39L76 45L82 51L93 62"],
    arms: [
      "M70 38C75 39 81 41 86 44L102 55L137 60Q140 60 142 58M72 43L84 47L99 59L137 64",
      "M74 43L84 47L103 59L137 65Q140 65 142 63M76 47L86 52L100 63L137 69"
    ],
    legs: [
      "M91 70L104 76L116 79L135 82L144 84M89 75L102 82L116 85L134 88L143 90",
      "M96 69L108 77L121 82L139 88L145 91M94 75L105 83L119 88L137 93L144 96"
    ],
    props: ["M150 16V108"],
    details: ["M82 46Q88 49 93 55", "M94 71L100 76"]
  },
  "bird-dog": {
    head: "M128 48C134 48 138 52 137 58L134 63L128 65L123 61L120 56L122 51Z",
    hair: "M121 55C120 50 124 47 129 47C134 47 138 51 137 55Q132 52 127 54L123 58",
    face: ["M121 56L118 57L121 59", "M124 60L126 61"],
    torso: ["M67 68C78 64 94 64 108 69L119 74C122 77 121 82 117 84C101 87 83 83 68 81", "M70 72Q88 69 106 73"],
    arms: [
      "M73 72C72 79 70 86 67 92L64 98M78 74L75 85L71 93L70 98",
      "M112 72L122 63L139 57L152 54M115 76L126 67L140 61L153 59"
    ],
    legs: [
      "M73 79L65 86L59 93L58 99M79 80L72 89L66 95L65 99",
      "M72 80Q60 79 48 75L31 71M72 84Q60 83 48 79L31 75"
    ],
    props: [],
    details: ["M80 72Q94 69 106 73"]
  },
  "seated-stretch": {
    head: "M70 23C70 17 74 13 80 13C86 13 89 18 88 24L85 30L80 33L75 30L71 27Z",
    hair: "M70 23C70 17 75 12 81 13C86 13 89 17 88 22Q84 19 80 20L73 26",
    face: ["M85 23L88 24L85 26", "M81 29L83 29"],
    torso: ["M76 34C81 34 85 37 87 42L92 57L99 65L93 70L86 64L78 54L73 43", "M77 39L83 44L87 55"],
    arms: [
      "M76 39L88 48L102 58L125 67L137 70M78 44L90 53L105 62L126 70L137 73",
      "M83 40L95 49L108 59L127 67L139 69M85 45L97 54L111 63L129 70L140 72"
    ],
    legs: [
      "M91 65L108 68L129 69L149 73L157 77M92 70L108 74L129 75L149 79",
      "M92 68L81 77L76 87L75 94M97 70L87 80L83 89L82 94M75 94H87"
    ],
    props: ["M71 68H105M74 68V99M102 68V99M70 99H106"],
    details: ["M84 42Q89 52 92 60", "M130 67L133 74"]
  },
  "calf-stretch": {
    head: "M61 24C60 18 64 14 70 14C76 14 79 18 78 24L75 30L70 33L65 30L62 27Z",
    hair: "M61 23C61 17 65 13 71 13C76 14 79 18 78 22Q74 19 70 20L64 26",
    face: ["M75 23L78 24L75 26", "M71 29L73 29"],
    torso: ["M66 35C71 34 76 37 78 42L85 59L88 66L82 71L76 66L69 53L65 43", "M69 39L75 44L80 57"],
    arms: [
      "M68 39L81 42L101 42L127 44L135 46M69 44L82 47L101 47L127 49L135 51",
      "M75 41L89 45L107 46L128 49L135 51M76 46L90 50L107 51L128 54L135 56"
    ],
    legs: [
      "M82 67L96 75L103 84L104 98M88 68L101 77L108 85L109 98",
      "M79 68L68 76L56 86L39 92L23 92M83 71L72 81L60 91L40 97L23 97"
    ],
    props: ["M138 16V106"],
    details: ["M75 44Q81 52 84 61", "M37 89L40 98"]
  },
  "shoulder-stretch": {
    head: "M81 23C81 17 85 13 91 13C97 13 101 17 100 23C100 29 96 33 91 33C86 33 82 29 81 23Z",
    hair: "M81 22C81 16 86 12 92 13C97 13 101 17 100 22Q96 18 91 19Q86 18 81 22",
    face: ["M87 23H88", "M94 23H95", "M91 24L90 27L92 28", "M89 30Q92 31 94 29"],
    torso: ["M85 34C81 35 78 38 77 43L75 58C77 64 83 68 91 69C99 68 105 64 107 58L105 43C104 38 101 35 97 34", "M84 38L91 42L98 38"],
    arms: [
      "M80 40L71 45L64 53L74 57L98 54L107 51M78 45L69 51L62 56L73 61L98 58L108 55",
      "M101 41L108 46L102 53L84 55L76 53M103 46L112 50L105 57L85 60L75 58"
    ],
    legs: [
      "M83 66L80 81L78 97M89 68L87 82L85 98",
      "M96 68L100 82L102 98M101 66L107 81L109 97"
    ],
    props: [],
    details: ["M85 40Q91 44 97 40"]
  },
  "cat-cow": {
    head: "M126 48C132 47 137 51 137 56L134 62L129 65L124 62L120 57L122 51Z",
    hair: "M121 55C120 49 124 46 130 47C135 48 138 52 137 56Q132 52 127 54L123 59",
    face: ["M121 56L118 57L121 59", "M124 61L126 62"],
    torso: ["M64 70Q78 58 91 61Q104 63 116 72L121 77Q120 82 115 83Q100 80 88 76Q77 75 67 82", "M69 72Q84 64 98 68Q107 70 115 76"],
    arms: [
      "M111 73L118 83L122 94L123 99M116 71L125 82L129 94L130 99",
      "M116 72L127 80L133 91L134 98M120 70L132 78L138 90L139 97"
    ],
    legs: [
      "M70 77L62 84L56 93L55 99M75 78L68 86L62 94L61 99",
      "M79 77L73 85L70 94L70 99M84 77L79 86L76 95L76 99"
    ],
    props: [],
    details: ["M74 70Q89 63 104 69Q110 71 116 75"]
  },
  "shoulder-circles": {
    head: "M81 23C81 17 85 13 91 13C97 13 101 17 100 23C100 29 96 33 91 33C86 33 82 29 81 23Z",
    hair: "M81 22C81 16 86 12 92 13C97 13 101 17 100 22Q96 18 91 19Q86 18 81 22",
    face: ["M87 23H88", "M94 23H95", "M91 24L90 27L92 28", "M89 30Q92 31 94 29"],
    torso: ["M85 34C81 35 78 38 77 43L75 59C78 65 84 68 91 69C99 68 105 64 107 59L105 43C104 38 101 35 97 34", "M84 38L91 42L98 38"],
    arms: [
      "M80 40C76 43 73 47 72 52L73 65M84 43L78 51L78 65",
      "M101 40C106 43 109 47 110 52L109 65M97 43L104 51L104 65"
    ],
    legs: [
      "M83 66L80 81L78 98M89 68L86 82L84 99",
      "M96 68L100 82L102 99M101 66L107 81L109 98"
    ],
    props: [],
    details: [
      "M70 49C63 43 65 34 72 30M69 30L68 36M69 30L75 31",
      "M112 49C119 43 117 34 110 30M113 30L107 31M113 30L114 36",
      "M84 39Q91 44 98 39"
    ]
  },
  "ankle-circles": {
    head: "M68 22C68 16 72 12 78 12C84 12 87 17 86 23L83 29L78 32L73 29L69 26Z",
    hair: "M68 22C68 16 73 11 79 12C84 13 87 17 86 21Q82 18 78 19L71 25",
    face: ["M83 22L86 23L83 25", "M79 28L81 28"],
    torso: ["M74 33C79 33 83 36 85 41L91 56L97 64L91 69L84 64L77 53L72 42", "M75 38L82 44L87 57"],
    arms: [
      "M74 39L81 49L92 59L101 64M77 42L85 52L95 61L103 66",
      "M82 40L91 49L101 59L107 64M85 43L94 52L104 61L109 66"
    ],
    legs: [
      "M90 64L105 69L126 69M92 69L107 74L126 74",
      "M106 70L109 82L112 90M111 70L114 82L117 90",
      "M126 69L137 75L146 82L153 84M126 74L136 80L145 87L152 89"
    ],
    props: ["M68 64H103M71 64V100M101 64V100M68 100H104"],
    details: ["M145 70C154 68 160 75 158 82M158 82L153 78M158 82L160 76"]
  },
  walking: {
    head: "M81 21C81 15 85 11 91 11C97 11 101 15 100 21C100 27 96 31 91 31C86 31 82 27 81 21Z",
    hair: "M81 20C81 14 86 10 92 11C97 11 101 15 100 20Q96 16 91 17Q86 16 81 20",
    face: ["M87 21H88", "M94 21H95", "M91 22L90 25L92 26", "M89 28Q92 29 94 27"],
    torso: ["M85 32C81 33 78 37 78 42L80 58C82 64 87 67 94 67L103 62L102 42C102 37 98 33 95 32", "M84 37L91 40L98 36"],
    arms: [
      "M81 39L72 47L65 57L61 61M85 42L77 51L70 61L66 64",
      "M99 39L108 46L118 42L123 39M101 43L111 50L121 47L126 44"
    ],
    legs: [
      "M85 64L76 76L67 91L54 96L49 96M90 66L82 79L73 94L61 100",
      "M97 64L108 74L122 81L138 90L143 95M101 65L114 78L128 85L143 93"
    ],
    props: [],
    details: ["M85 36Q91 40 98 36"]
  },
  dance: {
    head: "M81 21C81 15 85 11 91 11C97 11 101 15 100 21C100 27 96 31 91 31C86 31 82 27 81 21Z",
    hair: "M81 20C81 14 86 10 92 11C97 11 101 15 100 20Q96 16 91 17Q86 16 81 20",
    face: ["M87 21H88", "M94 21H95", "M91 22L90 25L92 26", "M89 28Q92 29 94 27"],
    torso: ["M84 32C80 34 78 38 79 43L81 58C84 64 89 67 95 66L103 60L101 41C100 36 97 33 94 32", "M84 37L91 40L98 36"],
    arms: [
      "M82 39L72 32L65 22L60 18L56 20M85 42L76 37L68 27L63 23L59 25",
      "M98 39L109 32L121 35L130 31M101 42L112 37L124 41L133 37"
    ],
    legs: [
      "M86 63L77 75L71 89L61 94L56 94M91 66L84 79L78 94L66 99",
      "M96 64L108 74L122 70L131 78L136 84M101 65L114 78L127 76L136 84"
    ],
    props: [],
    details: ["M85 36Q91 40 98 36"]
  },
  marching: {
    head: "M81 21C81 15 85 11 91 11C97 11 101 15 100 21C100 27 96 31 91 31C86 31 82 27 81 21Z",
    hair: "M81 20C81 14 86 10 92 11C97 11 101 15 100 20Q96 16 91 17Q86 16 81 20",
    face: ["M87 21H88", "M94 21H95", "M91 22L90 25L92 26", "M89 28Q92 29 94 27"],
    torso: ["M85 32C81 33 78 37 78 42L80 58C82 64 87 67 94 67L103 62L102 42C102 37 98 33 95 32", "M84 37L91 40L98 36"],
    arms: [
      "M81 39L91 45L105 47L132 45M84 43L94 50L106 52L132 50",
      "M99 39L109 44L123 43L132 45M101 43L111 49L124 48L132 50"
    ],
    legs: [
      "M85 64L79 78L78 96M90 66L85 80L84 98",
      "M97 64L108 72L105 84L116 89L124 89M101 65L113 75L110 86L122 93L127 93"
    ],
    props: ["M141 39V104M137 47H147M141 104H150"],
    details: ["M84 36Q91 40 98 36"]
  },
  breathing: {
    head: "M81 21C81 15 85 11 91 11C97 11 101 15 100 21C100 27 96 31 91 31C86 31 82 27 81 21Z",
    hair: "M81 20C81 14 86 10 92 11C97 11 101 15 100 20Q96 16 91 17Q86 16 81 20",
    face: ["M87 21H88", "M94 21H95", "M91 22L90 25L92 26", "M89 28Q92 29 94 27"],
    torso: ["M85 32C81 33 78 37 78 42L79 58C82 64 87 67 94 67L103 62L102 42C102 37 98 33 95 32", "M84 37Q91 41 98 37"],
    arms: [
      "M81 39L77 49L81 59L87 67M85 42L82 51L86 60L92 67",
      "M99 39L104 49L101 59L96 67M96 42L100 51L97 60L92 67"
    ],
    legs: [
      "M88 64L102 68L117 70L122 82L120 94M92 66L106 72L120 74L126 84L125 95",
      "M98 66L112 70L127 69L133 82L134 95M102 68L116 74L130 73L137 84L139 95"
    ],
    props: ["M69 68H108M73 68V101M106 68V101M69 101H109"],
    details: ["M88 58Q92 61 96 58", "M84 37Q91 41 98 37"]
  },
  "gentle-reach": {
    head: "M78 22C78 16 82 12 88 12C94 12 97 17 96 23L93 29L88 32L83 29L79 26Z",
    hair: "M78 22C78 16 83 11 89 12C94 13 97 17 96 21Q92 18 88 19L81 25",
    face: ["M93 22L96 23L93 25", "M89 28L91 28"],
    torso: ["M84 33C79 34 76 38 76 43L78 59C81 65 86 68 93 67L101 62L100 42C100 37 96 34 93 33", "M82 38L89 41L96 37"],
    arms: [
      "M79 40L70 49L67 64L67 69M83 43L75 52L72 65L72 70",
      "M96 39L103 30L104 16L106 10M100 42L109 32L110 16L112 10"
    ],
    legs: [
      "M84 64L78 79L77 97M89 66L84 81L83 98",
      "M95 65L102 80L103 98M100 63L108 79L109 97"
    ],
    props: [],
    details: ["M84 37L90 40L96 37"]
  },
  balance: {
    head: "M77 21C77 15 81 11 87 11C93 11 97 15 96 21C96 27 92 31 87 31C82 31 78 27 77 21Z",
    hair: "M77 20C77 14 82 10 88 11C93 11 97 15 96 20Q92 16 87 17Q82 16 77 20",
    face: ["M83 21H84", "M90 21H91", "M87 22L86 25L88 26", "M85 28Q88 29 90 27"],
    torso: ["M81 32C77 33 74 37 74 42L76 58C79 64 84 67 91 66L99 61L98 42C98 37 94 33 91 32", "M80 37L87 40L94 36"],
    arms: [
      "M77 39L69 48L67 59M81 42L74 51L72 61",
      "M95 39L105 45L117 45L132 48M97 43L107 50L119 50L132 53"
    ],
    legs: [
      "M83 64L77 79L76 97M88 66L83 81L82 98",
      "M93 64L104 72L101 83L91 88L86 88M97 65L109 75L106 86L95 92L90 92"
    ],
    props: ["M139 38V103M135 49H145M139 103H148"],
    details: ["M80 36L87 40L94 36"]
  }
};

const libraryCategoryView = document.querySelector("#library-category-view");
const libraryYourSection = document.querySelector("#library-your-section");
const libraryYourCategoryGrid = document.querySelector("#library-your-category-grid");
const libraryOtherCategoryGrid = document.querySelector("#library-other-category-grid");
const libraryExerciseView = document.querySelector("#library-exercise-view");
const libraryCategoryTitle = document.querySelector("#library-category-title");
const libraryCategoryDescription = document.querySelector("#library-category-description");
const libraryExerciseGrid = document.querySelector("#library-exercise-grid");
const libraryBackButton = document.querySelector("#library-back");
let selectedLibraryCategory = null;

function createLibraryIllustration(illustrationName, exerciseName) {
  const pose = libraryIllustrations[illustrationName];
  const svgNamespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNamespace, "svg");
  svg.setAttribute("viewBox", "0 0 180 126");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `Illustration showing how to do ${exerciseName}`);

  function addPaths(paths, className) {
    paths.forEach((pathData) => {
    const path = document.createElementNS(svgNamespace, "path");
    path.setAttribute("d", pathData);
    path.setAttribute("class", className);
    svg.append(path);
    });
  }

  addPaths(pose.props, "illustration-prop");
  addPaths(pose.legs, "illustration-anatomy");
  addPaths(pose.torso, "illustration-anatomy");
  addPaths(pose.arms, "illustration-anatomy");
  addPaths([pose.head], "illustration-head");
  addPaths([pose.hair, ...pose.face], "illustration-face");
  addPaths(pose.details, "illustration-detail");

  return svg;
}

function renderLibraryCategories() {
  libraryYourCategoryGrid.replaceChildren();
  libraryOtherCategoryGrid.replaceChildren();

  const selectedInterests = Array.isArray(personalizationAnswers.interests)
    ? personalizationAnswers.interests
    : [];
  const normalizedSelectedInterests = new Set(
    selectedInterests.map((interest) => interest.trim().toLowerCase().replace(/\s+/g, " "))
  );

  const yourCategories = [];
  const otherCategories = [];

  exerciseLibraryCategories.forEach((category) => {
    const normalizedCategoryName = category.name.trim().toLowerCase().replace(/\s+/g, " ");
    if (normalizedSelectedInterests.has(normalizedCategoryName)) {
      yourCategories.push(category);
    } else {
      otherCategories.push(category);
    }
  });

  libraryYourSection.hidden = yourCategories.length === 0;

  function appendCategory(category, grid) {
    const categoryExercises = exerciseLibraryData.filter((exercise) => exercise.category === category.name);
    const button = document.createElement("button");
    const symbol = document.createElement("span");
    const name = document.createElement("strong");
    const description = document.createElement("span");
    const count = document.createElement("span");

    button.type = "button";
    button.className = "library-category-card";
    button.dataset.category = category.key;
    symbol.className = "library-category-symbol";
    symbol.setAttribute("aria-hidden", "true");
    symbol.textContent = category.symbol;
    name.textContent = category.name;
    description.className = "library-category-description";
    description.textContent = category.description;
    count.className = "library-category-count";
    count.textContent = `${categoryExercises.length} beginner-friendly ideas`;
    button.append(symbol, name, description, count);
    button.addEventListener("click", () => {
      selectedLibraryCategory = category;
      renderLibraryExercises(category);
    });
    grid.append(button);
  }

  yourCategories.forEach((category) => appendCategory(category, libraryYourCategoryGrid));
  otherCategories.forEach((category) => appendCategory(category, libraryOtherCategoryGrid));
}

function renderLibraryExercises(category) {
  libraryCategoryView.hidden = true;
  libraryExerciseView.hidden = false;
  libraryCategoryTitle.textContent = category.name;
  libraryCategoryDescription.textContent = category.description;
  libraryExerciseGrid.replaceChildren();

  exerciseLibraryData
    .filter((exercise) => exercise.category === category.name)
    .forEach((exercise) => {
      const card = document.createElement("article");
      const illustration = document.createElement("div");
      const details = document.createElement("div");
      const categoryLabel = document.createElement("span");
      const title = document.createElement("h4");
      const areas = document.createElement("p");
      const benefits = document.createElement("p");
      const stepsTitle = document.createElement("h5");
      const steps = document.createElement("ol");
      const suggestion = document.createElement("p");
      const rest = document.createElement("p");
      const easier = document.createElement("p");

      card.className = "library-exercise-card";
      illustration.className = `exercise-illustration illustration-${exercise.illustration}`;
      illustration.append(createLibraryIllustration(exercise.illustration, exercise.name));
      details.className = "library-exercise-details";
      categoryLabel.className = "exercise-category-label";
      categoryLabel.textContent = exercise.category;
      title.textContent = exercise.name;
      areas.className = "exercise-detail-line";
      appendLibraryLabel(areas, "Areas:", exercise.bodyAreas);
      benefits.className = "exercise-benefit";
      benefits.textContent = exercise.benefits;
      stepsTitle.textContent = "How to try it";
      steps.className = "exercise-steps";
      exercise.steps.forEach((step) => {
        const listItem = document.createElement("li");
        listItem.textContent = step;
        steps.append(listItem);
      });
      suggestion.className = "exercise-guidance";
      appendLibraryLabel(suggestion, "Optional idea:", exercise.suggestion);
      rest.className = "exercise-guidance";
      appendLibraryLabel(rest, "Rest and pace:", exercise.rest);
      easier.className = "exercise-guidance";
      appendLibraryLabel(easier, "Make it easier:", exercise.easier);

      details.append(categoryLabel, title, areas, benefits, stepsTitle, steps, suggestion, rest, easier);
      card.append(illustration, details);
      libraryExerciseGrid.append(card);
    });

  libraryCategoryTitle.focus();
}

function appendLibraryLabel(element, label, content) {
  const strong = document.createElement("strong");
  strong.textContent = label;
  element.append(strong, document.createTextNode(` ${content}`));
}

document.querySelector("#library-category-title").setAttribute("tabindex", "-1");
libraryBackButton.addEventListener("click", () => {
  libraryExerciseView.hidden = true;
  libraryCategoryView.hidden = false;
  const selectedCategoryButton = document.querySelector(`[data-category="${selectedLibraryCategory?.key}"]`);
  selectedCategoryButton?.focus();
});

renderLibraryCategories();

const trackerPage = document.querySelector("#tracker-page");
const calendarPage = document.querySelector("#calendar-page");
const homePage = document.querySelector("#home-page");
const exerciseLibraryPage = document.querySelector("#exercise-library-page");
const rewardsPage = document.querySelector("#rewards-page");
const settingsPage = document.querySelector("#settings-page");
const colorModePage = document.querySelector("#color-mode-page");
const personalizationPage = document.querySelector("#personalization-page");
const resetAppPage = document.querySelector("#reset-app-page");
const resetConfirmationPage = document.querySelector("#reset-confirmation-page");
const pointsGuidePage = document.querySelector("#points-guide-page");
const pageButtons = document.querySelectorAll("[data-page]");
const pageBackButtons = document.querySelectorAll("[data-back]");
let currentPage = "";
const pageHistory = [];

function renderHome() {
  const welcomeMessage = document.querySelector("#home-welcome-message");
  const preferredActivity = Array.isArray(personalizationAnswers.activities)
    ? personalizationAnswers.activities[0]
    : "";
  const preferredInterest = Array.isArray(personalizationAnswers.interests)
    ? personalizationAnswers.interests[0]
    : "";
  const focus = preferredActivity || preferredInterest;
  welcomeMessage.textContent = focus
    ? `Ready to make room for ${focus.toLowerCase()} today?`
    : "Your day, your pace. Choose what feels good today.";

  const dateElement = document.querySelector("#home-today-date");
  dateElement.dateTime = today;
  dateElement.textContent = now.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });

  const plans = getCalendarPlans();
  const dailyPlan = getDailyPlan(plans, today);
  const activities = [
    ...dailyPlan.exercises.map((exercise) => ({
      name: exercise.name,
      detail: "Exercise",
      completed: exercise.completed,
      time: ""
    })),
    ...dailyPlan.activities.map((activity) => ({
      name: activity.name,
      detail: activity.time,
      completed: activity.completed,
      time: activity.time
    }))
  ];
  const upcoming = activities.filter((activity) => !activity.completed);
  const completed = activities.filter((activity) => activity.completed);
  upcoming.sort((first, second) => first.time && second.time ? first.time.localeCompare(second.time) : 0);

  function renderActivityList(items, listId, emptyId) {
    const list = document.querySelector(listId);
    const empty = document.querySelector(emptyId);
    list.replaceChildren();
    empty.hidden = items.length > 0;

    items.forEach((activity) => {
      const item = document.createElement("li");
      const details = document.createElement("div");
      const name = document.createElement("strong");
      const meta = document.createElement("span");
      const status = document.createElement("span");

      item.className = "home-activity-item";
      name.textContent = activity.name;
      meta.textContent = activity.detail;
      status.className = "home-activity-status";
      status.textContent = activity.completed ? "Done" : "Planned";
      details.append(name, meta);
      item.append(details, status);
      list.append(item);
    });
  }

  renderActivityList(upcoming, "#home-upcoming-list", "#home-upcoming-empty");
  renderActivityList(completed, "#home-completed-list", "#home-completed-empty");

  const progress = document.querySelector("#home-activity-progress");
  const progressLabel = document.querySelector("#home-activity-progress-label");
  const progressCaption = document.querySelector("#home-activity-progress-caption");
  const completedCount = completed.length;
  progress.max = Math.max(activities.length, 1);
  progress.value = completedCount;
  progressLabel.textContent = activities.length === 0
    ? "No activities planned yet"
    : `${completedCount} of ${activities.length} activities completed`;
  progressCaption.textContent = activities.length === 0
    ? "Add a plan whenever you like."
    : upcoming.length === 0
      ? "You completed everything on today's plan. Nice work!"
      : completedCount === 0
        ? "Your plan is ready when you are."
        : "Keep going at your own pace.";

  const homeWaterCount = document.querySelector("#home-water-count");
  const waterProgress = document.querySelector("#home-water-progress");
  homeWaterCount.textContent = `${cupsDrunk} of ${waterDrops.length}`;
  waterProgress.max = waterDrops.length;
  waterProgress.value = cupsDrunk;
  document.querySelector("#home-rewards-points").textContent = String(rewardData.points);
}

function showPage(pageName, recordHistory = true) {
  if (pageName === currentPage) {
    if (pageName === "home") {
      renderHome();
    }
    return;
  }

  if (recordHistory) {
    pageHistory.push(currentPage);
  }

  homePage.hidden = pageName !== "home";
  trackerPage.hidden = pageName !== "tracker";
  calendarPage.hidden = pageName !== "calendar";
  exerciseLibraryPage.hidden = pageName !== "exercise-library";
  rewardsPage.hidden = pageName !== "rewards";
  settingsPage.hidden = pageName !== "settings";
  colorModePage.hidden = pageName !== "color-mode";
  personalizationPage.hidden = pageName !== "personalization";
  resetAppPage.hidden = pageName !== "reset-app";
  resetConfirmationPage.hidden = pageName !== "reset-confirmation";
  pointsGuidePage.hidden = pageName !== "points-guide";
  currentPage = pageName;

  pageButtons.forEach((button) => {
    const isActive = button.dataset.page === pageName;
    button.classList.toggle("is-active", isActive && button.classList.contains("tracker-nav"));

    if (isActive && (
      button.classList.contains("tracker-nav") ||
      button.classList.contains("brand-link") ||
      button.classList.contains("settings-option")
    )) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  if (pageName === "calendar") {
    renderCalendar();
  }
  if (pageName === "tracker") {
    renderDailyCheckins();
  }
  if (pageName === "home") {
    renderHome();
  }
}

function goBack() {
  const previousPage = pageHistory.pop() || "home";
  showPage(previousPage, false);
}

pageButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.openPlanner === "true") {
      selectedCalendarDate = today;
      calendarDate = new Date(now.getFullYear(), now.getMonth(), 1);
      plannerOpen = true;
    }
    showPage(button.dataset.page);
  });
});

pageBackButtons.forEach((button) => {
  button.addEventListener("click", goBack);
});

document.querySelector("#reset-app-start").addEventListener("click", () => {
  showPage("reset-confirmation");
});

document.querySelector("#reset-app-cancel").addEventListener("click", goBack);

document.querySelector("#reset-app-confirm").addEventListener("click", () => {
  [
    rewardStorageKey,
    waterStorageKey,
    waterDailyStorageKey,
    waterSubmissionStorageKey,
    reflectionStorageKey,
    calendarStorageKey,
    checkinStorageKey,
    personalizationStorageKey,
    "health-tracker-daily-exercises"
  ].forEach((key) => localStorage.removeItem(key));

  rewardData = createEmptyRewardData();
  saveRewardData();
  renderRewards();
  cupsDrunk = 0;
  waterSubmission = null;
  savedWaterSubmission = null;
  if (savedWaterByDate && typeof savedWaterByDate === "object" && !Array.isArray(savedWaterByDate)) {
    Object.keys(savedWaterByDate).forEach((date) => delete savedWaterByDate[date]);
  }
  updateWaterTracker();
  updateWaterSaveReward();

  reflections = [];
  openReflectionDate = null;
  if (reflectionDialog.open) {
    reflectionDialog.close();
  }
  reflectionCurrentDate = dateKey(new Date());
  setReflectionForm(reflectionCurrentDate);
  renderReflectionHistory();
  reflectionStatus.textContent = "";

  selectedCalendarDate = today;
  selectedCheckinDate = today;
  calendarDate = new Date(now.getFullYear(), now.getMonth(), 1);
  plannerOpen = false;
  cancelPlannerExerciseEdit();
  cancelPlannerActivityEdit();
  renderCalendar();
  renderDailyCheckins();
  document.querySelector("#rewards-status").textContent = "";

  Object.keys(personalizationAnswers).forEach((key) => delete personalizationAnswers[key]);
  personalizationStep = 0;
  personalizationCompleted = false;
  personalizationError = "";
  savePersonalization();
  renderPersonalization();

  pageHistory.length = 0;
  showPage("home", false);
});

function migrateLegacyTrackerData() {
  const exerciseMigrationKey = "health-tracker-calendar-exercises-migrated";
  if (localStorage.getItem(exerciseMigrationKey) !== "true") {
    const savedExercises = JSON.parse(localStorage.getItem("health-tracker-daily-exercises") || "null");
    if (
      savedExercises &&
      typeof savedExercises.date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(savedExercises.date) &&
      Array.isArray(savedExercises.exercises)
    ) {
      const plans = getCalendarPlans();
      const dailyPlan = getDailyPlan(plans, savedExercises.date);
      savedExercises.exercises.forEach((savedExercise) => {
        const name = typeof savedExercise?.name === "string" ? savedExercise.name.trim() : "";
        if (!name || dailyPlan.exercises.some((exercise) => exercise.name.toLowerCase() === name.toLowerCase())) {
          return;
        }

        dailyPlan.exercises.push({
          id: "",
          name,
          custom: true,
          libraryIndex: null,
          trackingType: "repetitions",
          sets: "",
          repetitions: "",
          duration: "",
          durationUnit: "minutes",
          completed: Boolean(savedExercise.completed)
        });
      });
      saveDailyPlan(plans, savedExercises.date, dailyPlan);
    }
    localStorage.setItem(exerciseMigrationKey, "true");
  }

  const moodMigrationKey = "health-tracker-reflection-moods-migrated";
  if (localStorage.getItem(moodMigrationKey) !== "true") {
    const checkins = getDailyCheckins();
    let importedMood = false;
    reflections.forEach((reflection) => {
      if (
        reflection &&
        typeof reflection === "object" &&
        typeof reflection.date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(reflection.date) &&
        ["Great", "Good", "Okay", "Low", "Tough"].includes(reflection.mood) &&
        !checkins[reflection.date]?.mood
      ) {
        const entry = checkins[reflection.date] || emptyDailyCheckin();
        entry.mood = reflection.mood;
        checkins[reflection.date] = entry;
        importedMood = true;
      }
    });
    if (importedMood) {
      localStorage.setItem(checkinStorageKey, JSON.stringify(checkins));
    }
    localStorage.setItem(moodMigrationKey, "true");
  }

  const plans = getCalendarPlans();
  let plansChanged = false;
  Object.entries(plans).forEach(([date, dailyPlan]) => {
    dailyPlan.exercises.forEach((exercise) => {
      if (!exercise.id) {
        exercise.id = createPlannerItemId();
        plansChanged = true;
      }
    });
    dailyPlan.activities.forEach((activity) => {
      if (!activity.id) {
        activity.id = createPlannerItemId();
        plansChanged = true;
      }
    });
  });
  if (plansChanged) {
    saveCalendarPlans(plans);
  }

  const completedEntryMigrationKey = "aether-rewards-completed-entries-migrated-v2";
  if (localStorage.getItem(completedEntryMigrationKey) !== "true") {
    Object.entries(plans).forEach(([date, dailyPlan]) => {
      [...dailyPlan.exercises, ...dailyPlan.activities].forEach((item) => {
        if (item.completed) {
          rewardData.awarded[`planner:${date}:${item.id}`] = true;
        }
      });
    });
    localStorage.setItem(completedEntryMigrationKey, "true");
    saveRewardData();
  }
}

migrateLegacyTrackerData();
populatePlannerExerciseOptions();
renderDailyCheckins();
renderCalendar();
renderRewards();
showPage("home", false);
