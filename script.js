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

const trackerPage = document.querySelector("#tracker-page");
const calendarPage = document.querySelector("#calendar-page");
const pageButtons = document.querySelectorAll("[data-page]");

function showPage(pageName) {
  trackerPage.hidden = pageName !== "tracker";
  calendarPage.hidden = pageName !== "calendar";

  pageButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.page === pageName);
  });

  if (pageName === "calendar") {
    renderCalendar();
  }
}

pageButtons.forEach((button) => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

renderCalendar();
showPage("tracker");
