let db;

// --------------------
// OPEN DATABASE
// --------------------
const request = indexedDB.open("TaskManagerDB", 1);

request.onupgradeneeded = function (e) {
  db = e.target.result;

  const store = db.createObjectStore("tasks", {
    keyPath: "id",
    autoIncrement: true
  });

  store.createIndex("title", "title", { unique: false });
  store.createIndex("project", "project", { unique: false });
};

request.onsuccess = function (e) {
  db = e.target.result;
  readTasks();
};

request.onerror = () => alert("DB Error");

// --------------------
// OFFLINE INDICATOR
// --------------------
function updateStatus() {
  document.getElementById("status").innerText =
    navigator.onLine ? "🟢 Online" : "🔴 Offline";
}

window.addEventListener("online", updateStatus);
window.addEventListener("offline", updateStatus);
updateStatus();

// --------------------
// ADD TASK
// --------------------
function addTask() {
  const task = {
    title: title.value,
    project: project.value,
    description: description.value,
    dueDate: dueDate.value,
    priority: priority.value,
    attachment: file.files[0] || null,
    createdAt: new Date(),
    syncStatus: "pending",
    subtasks: []
  };

  const tx = db.transaction("tasks", "readwrite");
  tx.objectStore("tasks").add(task);

  tx.oncomplete = () => readTasks();
}

// --------------------
// READ TASKS
// --------------------
function readTasks() {
  const tx = db.transaction("tasks", "readonly");
  const store = tx.objectStore("tasks");

  store.getAll().onsuccess = e => {
    renderTasks(e.target.result);
  };
}

// --------------------
// RENDER TASKS
// --------------------
function renderTasks(tasks) {
  const list = document.getElementById("taskList");
  list.innerHTML = "";

  tasks.forEach(t => {
    list.innerHTML += `
      <div class="task">
        <h4>${t.title} (${t.priority})</h4>
        <p>${t.description}</p>
        <small>Project: ${t.project}</small><br>
        <small>Due: ${t.dueDate}</small><br>
        <small>Status: ${t.syncStatus}</small><br>
        <button onclick="deleteTask(${t.id})">Delete</button>
      </div>
    `;
  });
}

// --------------------
// DELETE TASK
// --------------------
function deleteTask(id) {
  const tx = db.transaction("tasks", "readwrite");
  tx.objectStore("tasks").delete(id);
  tx.oncomplete = () => readTasks();
}

// --------------------
// SEARCH (FULL TEXT)
// --------------------
document.getElementById("search").addEventListener("input", function () {
  const value = this.value.toLowerCase();

  const tx = db.transaction("tasks", "readonly");
  tx.objectStore("tasks").getAll().onsuccess = e => {
    const filtered = e.target.result.filter(t =>
      t.title.toLowerCase().includes(value) ||
      t.description.toLowerCase().includes(value)
    );
    renderTasks(filtered);
  };
});

// --------------------
// BACKUP DATABASE
// --------------------
function backupDB() {
  const tx = db.transaction("tasks", "readonly");
  tx.objectStore("tasks").getAll().onsuccess = e => {
    const blob = new Blob(
      [JSON.stringify(e.target.result, null, 2)],
      { type: "application/json" }
    );

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "task-backup.json";
    a.click();
  };
}

// --------------------
// RESTORE DATABASE
// --------------------
function restoreDB(event) {
  const file = event.target.files[0];
  const reader = new FileReader();

  reader.onload = function () {
    const data = JSON.parse(reader.result);
    const tx = db.transaction("tasks", "readwrite");
    const store = tx.objectStore("tasks");

    data.forEach(task => {
      delete task.id;
      store.add(task);
    });

    tx.oncomplete = () => readTasks();
  };

  reader.readAsText(file);
}
