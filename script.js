const colorModeStorageKey = "aether-color-mode";
const savedColorMode = localStorage.getItem(colorModeStorageKey) === "dark" ? "dark" : "light";
document.body.dataset.colorMode = savedColorMode;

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
const waterStorageKey = "health-tracker-water-cups";

let cupsDrunk = Number(localStorage.getItem(waterStorageKey)) || 0;
cupsDrunk = Math.min(Math.max(Math.floor(cupsDrunk), 0), waterDrops.length);

function updateWaterTracker() {
  waterDrops.forEach((drop, index) => {
    const isFilled = index < cupsDrunk;
    drop.classList.toggle("is-filled", isFilled);
    drop.setAttribute("aria-pressed", String(isFilled));
    drop.setAttribute("aria-label", `Cup ${index + 1}, ${isFilled ? "filled" : "empty"}`);
  });

  waterCount.textContent = `${cupsDrunk} of ${waterDrops.length} cups tracked`;
  localStorage.setItem(waterStorageKey, String(cupsDrunk));
}

waterDrops.forEach((drop, index) => {
  drop.addEventListener("click", () => {
    cupsDrunk = index < cupsDrunk ? index : index + 1;
    updateWaterTracker();
  });
});

updateWaterTracker();

const exerciseForm = document.querySelector("#exercise-form");
const exerciseInput = document.querySelector("#exercise-input");
const exerciseList = document.querySelector("#exercise-list");
const exerciseEmpty = document.querySelector("#exercise-empty");
const exerciseStorageKey = "health-tracker-daily-exercises";
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
const savedExerciseData = JSON.parse(localStorage.getItem(exerciseStorageKey) || "null");
let editingIndex = null;
const exercises =
  savedExerciseData?.date === today && Array.isArray(savedExerciseData.exercises)
    ? savedExerciseData.exercises
    : [];

function saveExercises() {
  localStorage.setItem(exerciseStorageKey, JSON.stringify({ date: today, exercises }));
}

function renderExercises() {
  exerciseList.replaceChildren();
  exerciseEmpty.hidden = exercises.length > 0;
  let editInputToFocus = null;

  exercises.forEach((exercise, index) => {
    const item = document.createElement("li");
    item.className = "exercise-row";

    if (editingIndex === index) {
      const editor = document.createElement("div");
      const editInput = document.createElement("input");
      const actions = document.createElement("div");
      const deleteButton = document.createElement("button");
      const cancelButton = document.createElement("button");

      editor.className = "exercise-editor";
      editInput.className = "exercise-edit-input";
      editInput.type = "text";
      editInput.value = exercise.name;
      editInput.maxLength = 100;
      editInput.setAttribute("aria-label", "Edit exercise name");
      editInputToFocus = editInput;

      actions.className = "exercise-edit-actions";
      deleteButton.type = "button";
      deleteButton.className = "exercise-delete-button";
      deleteButton.textContent = "Delete";
      cancelButton.type = "button";
      cancelButton.className = "exercise-cancel-button";
      cancelButton.textContent = "×";
      cancelButton.setAttribute("aria-label", "Save and close editing");
      cancelButton.title = "Save";

      editInput.addEventListener("input", () => {
        editInput.setCustomValidity("");
      });

      function saveEdit() {
        const updatedName = editInput.value.trim();

        if (!updatedName) {
          editInput.setCustomValidity("Please enter an exercise.");
          editInput.reportValidity();
          return;
        }

        exercises[index].name = updatedName;
        editingIndex = null;
        saveExercises();
        renderExercises();
      }

      editInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          saveEdit();
        }
      });

      deleteButton.addEventListener("click", () => {
        exercises.splice(index, 1);
        editingIndex = null;
        saveExercises();
        renderExercises();
      });

      cancelButton.addEventListener("click", saveEdit);
      actions.append(deleteButton, cancelButton);
      editor.append(editInput, actions);
      item.append(editor);
    } else {
      const label = document.createElement("label");
      const checkbox = document.createElement("input");
      const name = document.createElement("span");
      const editButton = document.createElement("button");

      label.className = "exercise-item";
      checkbox.type = "checkbox";
      checkbox.checked = exercise.completed;
      name.textContent = exercise.name;

      checkbox.addEventListener("change", () => {
        exercises[index].completed = checkbox.checked;
        saveExercises();
      });

      editButton.type = "button";
      editButton.className = "exercise-edit-button";
      editButton.textContent = "✎";
      editButton.setAttribute("aria-label", `Edit ${exercise.name}`);
      editButton.title = "Edit exercise";
      editButton.addEventListener("click", () => {
        editingIndex = index;
        const editInput = renderExercises();
        editInput.focus();
      });

      label.append(checkbox, name);
      item.append(label, editButton);
    }

    exerciseList.append(item);
  });

  return editInputToFocus;
}

exerciseInput.addEventListener("input", () => {
  exerciseInput.setCustomValidity("");
});

exerciseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = exerciseInput.value.trim();

  if (!name) {
    exerciseInput.setCustomValidity("Please enter an exercise.");
    exerciseInput.reportValidity();
    return;
  }

  exercises.push({ name, completed: false });
  saveExercises();
  renderExercises();
  exerciseInput.value = "";
});

renderExercises();

const calendarGrid = document.querySelector("#calendar-grid");
const calendarMonth = document.querySelector("#calendar-month");
const calendarSelectedDate = document.querySelector("#calendar-selected-date");
const calendarForm = document.querySelector("#calendar-form");
const calendarPlanInput = document.querySelector("#calendar-plan");
const calendarPlanList = document.querySelector("#calendar-plan-list");
const calendarStorageKey = "health-tracker-calendar-plans";
let calendarDate = new Date();
let selectedCalendarDate = today;

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getCalendarPlans() {
  const savedPlans = JSON.parse(localStorage.getItem(calendarStorageKey) || "{}");
  return savedPlans && typeof savedPlans === "object" ? savedPlans : {};
}

function saveCalendarPlans(plans) {
  localStorage.setItem(calendarStorageKey, JSON.stringify(plans));
}

function renderCalendarPlans() {
  const plans = getCalendarPlans();
  const datePlans = Array.isArray(plans[selectedCalendarDate]) ? plans[selectedCalendarDate] : [];

  calendarSelectedDate.textContent = selectedCalendarDate;
  calendarPlanList.replaceChildren();

  datePlans.forEach((plan, index) => {
    const item = document.createElement("li");
    const name = document.createElement("span");
    const removeButton = document.createElement("button");

    name.textContent = plan;
    removeButton.type = "button";
    removeButton.textContent = "×";
    removeButton.setAttribute("aria-label", `Remove ${plan}`);
    removeButton.addEventListener("click", () => {
      datePlans.splice(index, 1);
      if (datePlans.length === 0) {
        delete plans[selectedCalendarDate];
      } else {
        plans[selectedCalendarDate] = datePlans;
      }
      saveCalendarPlans(plans);
      renderCalendarPlans();
    });

    item.append(name, removeButton);
    calendarPlanList.append(item);
  });
}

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
    dayButton.textContent = String(date.getDate());
    dayButton.setAttribute("aria-label", date.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    }));
    dayButton.classList.toggle("is-outside", date.getMonth() !== month);
    dayButton.classList.toggle("is-selected", key === selectedCalendarDate);
    dayButton.addEventListener("click", () => {
      selectedCalendarDate = key;
      renderCalendar();
      renderCalendarPlans();
    });

    calendarGrid.append(dayButton);
  }

  renderCalendarPlans();
}

document.querySelector("#calendar-prev").addEventListener("click", () => {
  calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1);
  renderCalendar();
});

document.querySelector("#calendar-next").addEventListener("click", () => {
  calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1);
  renderCalendar();
});

calendarForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const plan = calendarPlanInput.value.trim();

  if (!plan) {
    calendarPlanInput.setCustomValidity("Please enter an exercise plan.");
    calendarPlanInput.reportValidity();
    return;
  }

  const plans = getCalendarPlans();
  const datePlans = Array.isArray(plans[selectedCalendarDate]) ? plans[selectedCalendarDate] : [];
  datePlans.push(plan);
  plans[selectedCalendarDate] = datePlans;
  saveCalendarPlans(plans);
  calendarPlanInput.value = "";
  renderCalendarPlans();
});

calendarPlanInput.addEventListener("input", () => {
  calendarPlanInput.setCustomValidity("");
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
  "chair-squat": { head: "55 16", body: "M55 24V46 M55 31L42 39 M55 31L68 39 M55 46L44 58L43 72 M55 46L66 58L68 72", detail: "M79 42V73 M79 50H93 M79 55H93" },
  "wall-push": { head: "34 19", body: "M38 27L52 45 M43 32L58 42L78 45 M52 45L47 63L42 75 M52 45L65 61L72 74", detail: "M86 20V77" },
  "bird-dog": { head: "28 36", body: "M35 42L61 46 M43 43L35 59 M58 46L68 58 M43 43L25 29 M60 46L79 32", detail: "" },
  "seated-stretch": { head: "36 22", body: "M36 30L42 48 M42 48L30 59 M42 48L56 52L77 52 M30 59L27 72 M77 52L82 72", detail: "" },
  "calf-stretch": { head: "37 19", body: "M39 27L48 46 M48 46L64 57L79 66 M48 46L35 59L25 72 M48 46L62 59L68 72", detail: "M88 18V77 M79 66H89" },
  "shoulder-stretch": { head: "55 17", body: "M55 25V48 M55 31L41 40L30 39 M55 31L69 40L80 34 M55 48L46 63L46 74 M55 48L64 63L64 74", detail: "M30 39L69 40" },
  "cat-cow": { head: "28 39", body: "M36 45L61 43 M42 44L36 62 M59 44L66 62 M39 45L29 32 M61 43L76 49", detail: "" },
  "shoulder-circles": { head: "55 17", body: "M55 25V51 M55 32L38 39 M55 32L72 39 M55 51L46 70 M55 51L64 70", detail: "M31 27C23 33 23 43 29 48 M79 27C87 33 87 43 81 48" },
  "ankle-circles": { head: "40 20", body: "M40 28V46 M40 35L29 43 M40 35L50 43 M40 46L31 57L28 70 M40 46L51 56L66 61", detail: "M67 54C77 54 81 62 76 68" },
  walking: { head: "51 17", body: "M51 25L54 46 M53 31L39 40 M53 31L68 37 M54 46L42 58L38 73 M54 46L67 56L74 68", detail: "M19 70H92" },
  dance: { head: "55 17", body: "M55 25V48 M55 32L38 21L31 27 M55 32L72 20L80 27 M55 48L43 59L37 73 M55 48L69 58L77 70", detail: "M20 32L25 29 M86 35L91 32 M31 13L35 10 M77 11L81 14" },
  marching: { head: "54 17", body: "M54 25V47 M54 32L40 40 M54 32L68 40 M54 47L44 59L40 73 M54 47L69 53L70 68", detail: "M82 34V75 M82 42H91" },
  breathing: { head: "55 22", body: "M55 30V50 M55 36L40 43 M55 36L70 43 M55 50L43 59L36 67 M55 50L67 59L74 67", detail: "M28 31C24 35 24 40 28 44 M82 31C86 35 86 40 82 44" },
  "gentle-reach": { head: "55 17", body: "M55 25V49 M55 32L41 40 M55 32L69 24L70 7 M55 49L45 62L44 74 M55 49L65 62L66 74", detail: "" },
  balance: { head: "55 17", body: "M55 25V50 M55 32L42 42 M55 32L69 42 M55 50L45 64L43 74 M55 50L67 58L72 48", detail: "M84 26V75 M80 75H90" }
};

const libraryCategoryView = document.querySelector("#library-category-view");
const libraryCategoryGrid = document.querySelector("#library-category-grid");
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
  svg.setAttribute("viewBox", "0 0 110 86");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `Simple illustration for ${exerciseName}`);

  const head = document.createElementNS(svgNamespace, "circle");
  const [headX, headY] = pose.head.split(" ");
  head.setAttribute("cx", headX);
  head.setAttribute("cy", headY);
  head.setAttribute("r", "7");
  head.setAttribute("class", "illustration-head");

  const body = document.createElementNS(svgNamespace, "path");
  body.setAttribute("d", pose.body);
  body.setAttribute("class", "illustration-lines");

  svg.append(head, body);

  if (pose.detail) {
    const detail = document.createElementNS(svgNamespace, "path");
    detail.setAttribute("d", pose.detail);
    detail.setAttribute("class", "illustration-detail");
    svg.append(detail);
  }

  return svg;
}

function renderLibraryCategories() {
  libraryCategoryGrid.replaceChildren();

  exerciseLibraryCategories.forEach((category) => {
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
    libraryCategoryGrid.append(button);
  });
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
  const selectedCategoryButton = libraryCategoryGrid.querySelector(`[data-category="${selectedLibraryCategory?.key}"]`);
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
const pageButtons = document.querySelectorAll("[data-page]");
const pageBackButtons = document.querySelectorAll("[data-back]");
let currentPage = "";
const pageHistory = [];

function showPage(pageName, recordHistory = true) {
  if (pageName === currentPage) {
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
}

function goBack() {
  const previousPage = pageHistory.pop() || "home";
  showPage(previousPage, false);
}

pageButtons.forEach((button) => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

pageBackButtons.forEach((button) => {
  button.addEventListener("click", goBack);
});

renderCalendar();
showPage("home", false);
