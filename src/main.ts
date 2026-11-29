import "./style.css";
import { COURSES } from "./types";
import type { Course, Filter, Status, Task } from "./types";

// ---------- Environment variables (non-rahasia) ----------
// Dibaca dari .env / Environment Variables hosting.
// Tanda || adalah nilai cadangan kalau variabelnya tidak ada atau kosong.
const APP_NAME: string = import.meta.env.VITE_APP_NAME || "Todo Kuliah";
const APP_VERSION: string = import.meta.env.VITE_APP_VERSION || "1.0.0";
const AUTHOR_NAME: string = import.meta.env.VITE_AUTHOR_NAME || "Tsulsi Khoirunisa";
const AUTHOR_NIM: string = import.meta.env.VITE_AUTHOR_NIM || "1247050119";

document.title = APP_NAME;
document.getElementById("app-title")!.textContent = APP_NAME;
document.getElementById("app-version")!.textContent = `v${APP_VERSION}`;
document.getElementById("author-name")!.textContent = AUTHOR_NAME;
document.getElementById("author-nim")!.textContent = AUTHOR_NIM;
document.getElementById("foot-author")!.textContent = `${AUTHOR_NAME} (${AUTHOR_NIM})`;

// ---------- Generics sederhana ----------
const STORAGE_KEY = "todo-kuliah";
function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function saveToStorage<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// ---------- State ----------
let tasks: Task[] = loadFromStorage<Task[]>(STORAGE_KEY, []); // array
let filter: Filter = "Semua";
let editingId: number | null = null; // union type: number | null
const statusOf = (done: boolean): Status => (done ? "Selesai" : "Belum Selesai");

// ---------- Elemen ----------
const form = document.getElementById("task-form") as HTMLFormElement;
const titleEl = document.getElementById("title") as HTMLInputElement;
const courseEl = document.getElementById("course") as HTMLSelectElement;
const deadlineEl = document.getElementById("deadline") as HTMLInputElement;
const submitBtn = document.getElementById("submit-btn") as HTMLButtonElement;
const cancelBtn = document.getElementById("cancel-btn") as HTMLButtonElement;
const listEl = document.getElementById("task-list") as HTMLUListElement;
const filtersEl = document.getElementById("filters") as HTMLElement;

// Isi pilihan mata kuliah dari daftar COURSES
COURSES.forEach((c) => courseEl.add(new Option(c, c)));

function persist(): void {
  saveToStorage<Task[]>(STORAGE_KEY, tasks);
  render();
}

function resetForm(): void {
  editingId = null;
  form.reset();
  submitBtn.textContent = "Tambah tugas";
  cancelBtn.hidden = true;
}

// ---------- CRUD ----------
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = titleEl.value.trim();
  const course = courseEl.value as Course;
  const deadline = deadlineEl.value;
  if (!title || !course || !deadline) return;

  if (editingId !== null) {
    tasks = tasks.map((t) => (t.id === editingId ? { ...t, title, course, deadline } : t));
  } else {
    tasks.unshift({ id: Date.now(), title, course, deadline, done: false, status: "Belum Selesai" });
  }
  resetForm();
  persist();
});

cancelBtn.addEventListener("click", resetForm);

function toggle(id: number): void {
  tasks = tasks.map((t) => (t.id === id ? { ...t, done: !t.done, status: statusOf(!t.done) } : t));
  persist();
}
function edit(id: number): void {
  const t = tasks.find((x) => x.id === id);
  if (!t) return;
  editingId = id;
  titleEl.value = t.title;
  courseEl.value = t.course;
  deadlineEl.value = t.deadline;
  submitBtn.textContent = "Simpan perubahan";
  cancelBtn.hidden = false;
  titleEl.focus();
}
function remove(id: number): void {
  if (!confirm("Hapus tugas ini?")) return;
  tasks = tasks.filter((t) => t.id !== id);
  if (editingId === id) resetForm();
  persist();
}

// ---------- Render ----------
const escapeHtml = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function dateParts(iso: string): { day: number; mon: string } {
  const d = new Date(iso + "T00:00:00");
  return { day: d.getDate(), mon: d.toLocaleDateString("id-ID", { month: "short" }) };
}

type Urgency = "late" | "soon" | "";
function urgencyOf(t: Task): Urgency {
  if (t.done) return "";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((new Date(t.deadline + "T00:00:00").getTime() - today.getTime()) / 86400000);
  if (diff < 0) return "late";
  if (diff <= 2) return "soon";
  return "";
}

function render(): void {
  // Statistik di header
  const doneCount = tasks.filter((t) => t.done).length;
  document.getElementById("st-total")!.textContent = String(tasks.length);
  document.getElementById("st-done")!.textContent = String(doneCount);
  document.getElementById("st-wait")!.textContent = String(tasks.length - doneCount);

  // Filter
  const options: Filter[] = ["Semua", "Belum Selesai", "Selesai"];
  filtersEl.innerHTML = options
    .map((o) => `<button data-filter="${o}" class="${o === filter ? "on" : ""}">${o}</button>`)
    .join("");

  const shown = tasks
    .filter((t) => filter === "Semua" || t.status === filter)
    .sort((a, b) => a.deadline.localeCompare(b.deadline)); // tenggat terdekat di atas

  if (shown.length === 0) {
    listEl.innerHTML = `<li class="empty">Belum ada tugas di sini. Tambahkan lewat formulir di atas.</li>`;
    return;
  }

  listEl.innerHTML = shown
    .map((t) => {
      const u = urgencyOf(t);
      const { day, mon } = dateParts(t.deadline);
      const flag = u === "late" ? `<span class="flag late">Terlambat</span>` : u === "soon" ? `<span class="flag soon">Segera</span>` : "";
      return `
    <li class="task ${t.done ? "done" : ""} ${u}">
      <input type="checkbox" data-act="toggle" data-id="${t.id}" ${t.done ? "checked" : ""} aria-label="Tandai selesai" />
      <div class="date"><b>${day}</b><span>${mon}</span></div>
      <div class="info">
        <strong>${escapeHtml(t.title)}</strong>
        <span>${escapeHtml(t.course)}</span>
      </div>
      <div class="tags">${flag}<span class="badge ${t.done ? "ok" : "wait"}">${t.status}</span></div>
      <div class="actions">
        <button data-act="edit" data-id="${t.id}">Edit</button>
        <button data-act="del" data-id="${t.id}">Hapus</button>
      </div>
    </li>`;
    })
    .join("");
}

filtersEl.addEventListener("click", (e) => {
  const f = (e.target as HTMLElement).dataset.filter as Filter | undefined;
  if (f) { filter = f; render(); }
});
listEl.addEventListener("click", (e) => {
  const el = e.target as HTMLElement;
  const id = Number(el.dataset.id);
  if (el.dataset.act === "edit") edit(id);
  if (el.dataset.act === "del") remove(id);
});
listEl.addEventListener("change", (e) => {
  const el = e.target as HTMLElement;
  if (el.dataset.act === "toggle") toggle(Number(el.dataset.id));
});

render();