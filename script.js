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
    drop.setAttribute(
      "aria-label",
      `Cup ${index + 1}, ${isFilled ? "filled" : "empty"}`
    );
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
  localStorage.setItem(
    exerciseStorageKey,
    JSON.stringify({ date: today, exercises })
  );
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
      const saveButton = document.createElement("button");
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
      saveButton.type = "button";
      saveButton.className = "exercise-save-button";
      saveButton.textContent = "Save";
      deleteButton.type = "button";
      deleteButton.className = "exercise-delete-button";
      deleteButton.textContent = "Delete";
      cancelButton.type = "button";
      cancelButton.className = "exercise-cancel-button";
      cancelButton.textContent = "×";
      cancelButton.setAttribute("aria-label", "Cancel editing");
      cancelButton.title = "Cancel";

      editInput.addEventListener("input", () => {
        editInput.setCustomValidity("");
      });

      saveButton.addEventListener("click", () => {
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
      });

      deleteButton.addEventListener("click", () => {
        exercises.splice(index, 1);
        editingIndex = null;
        saveExercises();
        renderExercises();
      });

      cancelButton.addEventListener("click", () => {
        editingIndex = null;
        renderExercises();
      });

      actions.append(saveButton, deleteButton, cancelButton);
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
