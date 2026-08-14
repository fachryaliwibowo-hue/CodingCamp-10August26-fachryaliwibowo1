"use strict";

/* ============================================================
   FocusFlow Dashboard — script.js
   Vanilla JavaScript, no external libraries or frameworks.
   Architecture: single appState object, write-through to
   LocalStorage, full re-render on every state change.
   ============================================================ */

/* ----------------------------------------------------------
   APPLICATION STATE
   Single source of truth for all runtime data.
   ---------------------------------------------------------- */
let appState = {
  tasks:          [],    // Task[]
  links:          [],    // Link[]
  username:       '',    // string
  theme:          'light', // 'light' | 'dark'
  timerDuration:  1500,  // number — seconds (default 25 min)
  timerRemaining: 1500,  // number — seconds left
  timerRunning:   false, // boolean
  timerInterval:  null   // number | null — setInterval ID
};

/* ----------------------------------------------------------
   LOCALSTORAGE KEYS
   ---------------------------------------------------------- */
const STORAGE_KEYS = {
  tasks:    'focusflow_tasks',
  links:    'focusflow_links',
  username: 'focusflow_username',
  theme:    'focusflow_theme',
  duration: 'focusflow_timer_duration'
};

/* ============================================================
   ENTRY POINT
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {
  initApp();
});

/**
 * Entry point — initialise all components in the correct order.
 */
function initApp() {
  loadUserSettings();
  applyTheme(appState.theme);
  updateClock();
  setInterval(updateClock, 1000);
  renderTasks();
  renderLinks();
  updateTimerDisplay();
  bindEventListeners();
}

/* ============================================================
   CLOCK & GREETING
   ============================================================ */

/**
 * Update the clock display and greeting every tick.
 */
function updateClock() {
  const now = new Date();
  const elTime = document.getElementById('clock-time');
  const elDate = document.getElementById('clock-date');
  const elGreeting = document.getElementById('greeting');

  if (elTime) elTime.textContent = formatTime(now);
  if (elDate) elDate.textContent = formatDate(now);
  if (elGreeting) elGreeting.textContent = getGreeting(now.getHours(), appState.username);
}

/**
 * Format a Date to "HH:MM:SS" — always two digits per segment.
 * @param {Date} date
 * @returns {string}
 */
function formatTime(date) {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

/**
 * Format a Date to "Weekday, Month DD, YYYY".
 * e.g. "Tuesday, January 27, 2026"
 * @param {Date} date
 * @returns {string}
 */
function formatDate(date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year:    'numeric',
    month:   'long',
    day:     'numeric'
  });
}

/**
 * Return the appropriate greeting based on hour and optional name.
 * 05–11 → "Good Morning"
 * 12–17 → "Good Afternoon"
 * 18–23, 00–04 → "Good Evening"
 * @param {number} hour   — 0–23
 * @param {string} name   — may be empty
 * @returns {string}
 */
function getGreeting(hour, name) {
  let base;
  if (hour >= 5 && hour <= 11) {
    base = 'Good Morning';
  } else if (hour >= 12 && hour <= 17) {
    base = 'Good Afternoon';
  } else {
    base = 'Good Evening';
  }
  const trimmedName = (name || '').trim();
  return trimmedName ? `${base}, ${trimmedName}` : base;
}

/* ============================================================
   FOCUS TIMER
   ============================================================ */

/**
 * Start the countdown. Ignores if already running (Req 2.5).
 */
function startTimer() {
  if (appState.timerRunning) return;

  appState.timerRunning = true;
  appState.timerInterval = setInterval(function () {
    appState.timerRemaining -= 1;

    updateTimerDisplay();

    if (appState.timerRemaining <= 0) {
      appState.timerRemaining = 0;
      stopTimer();
      onTimerFinished();
    }
  }, 1000);

  updateTimerStatusText('Running...');
}

/**
 * Stop the countdown — clear the interval, keep remaining time.
 */
function stopTimer() {
  if (appState.timerInterval !== null) {
    clearInterval(appState.timerInterval);
    appState.timerInterval = null;
  }
  appState.timerRunning = false;
  updateTimerStatusText('');
}

/**
 * Stop + reset remaining time to the configured duration.
 */
function resetTimer() {
  stopTimer();
  appState.timerRemaining = appState.timerDuration;
  updateTimerDisplay();
  updateTimerStatusText('');
  const display = document.getElementById('timer-display');
  if (display) display.classList.remove('timer-finished');
}

/**
 * Called when the timer reaches 00:00.
 */
function onTimerFinished() {
  const display = document.getElementById('timer-display');
  if (display) display.classList.add('timer-finished');

  updateTimerStatusText('Time is up! Take a break.');
  showMessage('Focus session complete! Time for a break.', 'success');
  requestBrowserNotification('FocusFlow', 'Focus session complete! Time for a break.');
}

/**
 * Update the MM:SS display in the timer section.
 */
function updateTimerDisplay() {
  const el = document.getElementById('timer-display');
  if (!el) return;
  const mins = Math.floor(appState.timerRemaining / 60);
  const secs = appState.timerRemaining % 60;
  el.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Update the small status text below the timer digits.
 * @param {string} text
 */
function updateTimerStatusText(text) {
  const el = document.getElementById('timer-status');
  if (el) el.textContent = text;
}

/**
 * Request a browser desktop notification if the API is available.
 * Falls back silently if denied or unsupported.
 * @param {string} title
 * @param {string} body
 */
function requestBrowserNotification(title, body) {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    new Notification(title, { body: body });
  } else if (Notification.permission !== 'denied') {
    Notification.requestPermission().then(function (permission) {
      if (permission === 'granted') {
        new Notification(title, { body: body });
      }
    });
  }
}

/* ============================================================
   TASK MANAGER
   ============================================================ */

/**
 * Validate and add a new task.
 * @param {string} text — raw input from the user
 */
function handleAddTask(text) {
  const trimmed = text.trim();

  if (!trimmed) {
    showMessage('Tugas tidak boleh kosong.', 'warning');
    return;
  }

  if (isDuplicateTask(trimmed, appState.tasks)) {
    showMessage('Tugas ini sudah ada dalam daftar.', 'warning');
    return;
  }

  const task = {
    id:        generateId('task'),
    text:      trimmed,
    completed: false,
    createdAt: Date.now()
  };

  appState.tasks.push(task);
  saveToStorage(STORAGE_KEYS.tasks, appState.tasks);
  renderTasks();
  showMessage('Tugas berhasil ditambahkan.', 'success');
}

/**
 * Fully re-render the task list from appState.tasks.
 */
function renderTasks() {
  const list = document.getElementById('task-list');
  const empty = document.getElementById('task-empty-state');
  if (!list) return;

  list.innerHTML = '';

  if (appState.tasks.length === 0) {
    if (empty) empty.hidden = false;
    return;
  }

  if (empty) empty.hidden = true;

  appState.tasks.forEach(function (task) {
    const li = createTaskElement(task);
    list.appendChild(li);
  });
}

/**
 * Build a DOM element for a single task.
 * @param {Object} task
 * @returns {HTMLLIElement}
 */
function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = 'task-item' + (task.completed ? ' task-completed' : '');
  li.dataset.id = task.id;

  // Checkbox
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.checked = task.completed;
  checkbox.setAttribute('aria-label', `Mark "${task.text}" as ${task.completed ? 'incomplete' : 'complete'}`);
  checkbox.addEventListener('change', function () {
    toggleTask(task.id);
  });

  // Task text
  const span = document.createElement('span');
  span.className = 'task-text';
  span.textContent = task.text;

  // Actions wrapper
  const actions = document.createElement('div');
  actions.className = 'task-actions';

  // Edit button
  const btnEdit = document.createElement('button');
  btnEdit.type = 'button';
  btnEdit.className = 'btn btn-secondary btn-sm';
  btnEdit.setAttribute('aria-label', `Edit task: ${task.text}`);
  btnEdit.textContent = 'Edit';
  btnEdit.addEventListener('click', function () {
    editTask(task.id);
  });

  // Delete button
  const btnDelete = document.createElement('button');
  btnDelete.type = 'button';
  btnDelete.className = 'btn btn-destructive btn-sm';
  btnDelete.setAttribute('aria-label', `Delete task: ${task.text}`);
  btnDelete.textContent = 'Delete';
  btnDelete.addEventListener('click', function () {
    confirmDeleteTask(task.id, task.text);
  });

  actions.appendChild(btnEdit);
  actions.appendChild(btnDelete);

  li.appendChild(checkbox);
  li.appendChild(span);
  li.appendChild(actions);

  return li;
}

/**
 * Toggle the completed status of a task.
 * @param {string} id
 */
function toggleTask(id) {
  const task = appState.tasks.find(function (t) { return t.id === id; });
  if (!task) return;
  task.completed = !task.completed;
  saveToStorage(STORAGE_KEYS.tasks, appState.tasks);
  renderTasks();
}

/**
 * Activate inline editing for a task.
 * @param {string} id
 */
function editTask(id) {
  const task = appState.tasks.find(function (t) { return t.id === id; });
  if (!task) return;

  const li = document.querySelector(`.task-item[data-id="${id}"]`);
  if (!li) return;

  // Replace text span with an input
  const span = li.querySelector('.task-text');
  const actions = li.querySelector('.task-actions');

  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'task-edit-input';
  editInput.value = task.text;
  editInput.setAttribute('aria-label', 'Edit task text');
  editInput.maxLength = 200;

  span.replaceWith(editInput);
  editInput.focus();
  editInput.select();

  // Hide action buttons while editing
  if (actions) actions.style.display = 'none';

  function commitEdit() {
    const newText = editInput.value.trim();
    if (newText && newText !== task.text) {
      if (isDuplicateTask(newText, appState.tasks.filter(function (t) { return t.id !== id; }))) {
        showMessage('Tugas ini sudah ada dalam daftar.', 'warning');
        editInput.focus();
        return;
      }
      task.text = newText;
      saveToStorage(STORAGE_KEYS.tasks, appState.tasks);
      showMessage('Tugas berhasil diperbarui.', 'success');
    }
    renderTasks();
  }

  editInput.addEventListener('blur', commitEdit);
  editInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      editInput.removeEventListener('blur', commitEdit);
      commitEdit();
    } else if (e.key === 'Escape') {
      editInput.removeEventListener('blur', commitEdit);
      renderTasks();
    }
  });
}

/**
 * Show an inline confirmation then delete the task.
 * @param {string} id
 * @param {string} text — task text used in confirmation message
 */
function confirmDeleteTask(id, text) {
  // Uses a toast-based confirmation pattern (no alert/confirm)
  showConfirm(
    `Delete task "${text}"?`,
    function () { deleteTask(id); }
  );
}

/**
 * Remove a task from state and re-render.
 * @param {string} id
 */
function deleteTask(id) {
  appState.tasks = appState.tasks.filter(function (t) { return t.id !== id; });
  saveToStorage(STORAGE_KEYS.tasks, appState.tasks);
  renderTasks();
  showMessage('Tugas dihapus.', 'success');
}

/* ============================================================
   LINK MANAGER
   ============================================================ */

/**
 * Validate and add a new quick link.
 * @param {string} name
 * @param {string} url
 */
function handleAddLink(name, url) {
  const trimmedName = name.trim();
  const trimmedUrl  = url.trim();

  if (!trimmedName) {
    showMessage('Nama link tidak boleh kosong.', 'warning');
    return;
  }

  if (!isValidUrl(trimmedUrl)) {
    showMessage('Format URL tidak valid.', 'error');
    return;
  }

  const finalUrl = normalizeUrl(trimmedUrl);

  const link = {
    id:   generateId('link'),
    name: trimmedName,
    url:  finalUrl
  };

  appState.links.push(link);
  saveToStorage(STORAGE_KEYS.links, appState.links);
  renderLinks();
  showMessage('Link berhasil ditambahkan.', 'success');
}

/**
 * Fully re-render the link list from appState.links.
 */
function renderLinks() {
  const list  = document.getElementById('link-list');
  const empty = document.getElementById('link-empty-state');
  if (!list) return;

  list.innerHTML = '';

  if (appState.links.length === 0) {
    if (empty) empty.hidden = false;
    return;
  }

  if (empty) empty.hidden = true;

  appState.links.forEach(function (link) {
    const li = createLinkElement(link);
    list.appendChild(li);
  });
}

/**
 * Build a DOM element for a single link.
 * @param {Object} link
 * @returns {HTMLLIElement}
 */
function createLinkElement(link) {
  const li = document.createElement('li');
  li.className = 'link-card';
  li.dataset.id = link.id;

  const anchor = document.createElement('a');
  anchor.href = link.url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.className = 'link-anchor';
  anchor.textContent = link.name;
  anchor.setAttribute('aria-label', `Open ${link.name} in a new tab`);

  const btnDelete = document.createElement('button');
  btnDelete.type = 'button';
  btnDelete.className = 'link-delete-btn';
  btnDelete.setAttribute('aria-label', `Delete link: ${link.name}`);
  btnDelete.textContent = '×';
  btnDelete.addEventListener('click', function () {
    confirmDeleteLink(link.id, link.name);
  });

  li.appendChild(anchor);
  li.appendChild(btnDelete);

  return li;
}

/**
 * Show confirmation then delete the link.
 * @param {string} id
 * @param {string} name
 */
function confirmDeleteLink(id, name) {
  showConfirm(
    `Delete link "${name}"?`,
    function () { deleteLink(id); }
  );
}

/**
 * Remove a link from state and re-render.
 * @param {string} id
 */
function deleteLink(id) {
  appState.links = appState.links.filter(function (l) { return l.id !== id; });
  saveToStorage(STORAGE_KEYS.links, appState.links);
  renderLinks();
  showMessage('Link dihapus.', 'success');
}

/* ============================================================
   THEME CONTROLLER
   ============================================================ */

/**
 * Apply theme to <body> and persist to LocalStorage.
 * @param {'light'|'dark'} theme
 */
function setTheme(theme) {
  appState.theme = theme;
  if (theme === 'dark') {
    document.body.classList.add('dark-mode');
  } else {
    document.body.classList.remove('dark-mode');
  }
  localStorage.setItem(STORAGE_KEYS.theme, theme);
  updateThemeToggleButton(theme);
}

/**
 * Update the theme toggle button label/icon to reflect current theme.
 * @param {'light'|'dark'} theme
 */
function updateThemeToggleButton(theme) {
  const icon  = document.getElementById('theme-icon');
  const label = document.querySelector('#btn-theme-toggle .btn-icon-label');
  if (icon)  icon.textContent  = theme === 'dark' ? '☀️' : '🌙';
  if (label) label.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
}

/**
 * Convenience alias used in initApp.
 * @param {string} theme
 */
function applyTheme(theme) {
  setTheme(theme === 'dark' ? 'dark' : 'light');
}

/* ============================================================
   USER SETTINGS (USERNAME)
   ============================================================ */

/**
 * Save the username from the modal form, update greeting.
 * @param {string} name
 */
function saveUsername(name) {
  const trimmed = name.trim();
  if (trimmed) {
    appState.username = trimmed;
    localStorage.setItem(STORAGE_KEYS.username, trimmed);
  } else {
    appState.username = '';
    localStorage.removeItem(STORAGE_KEYS.username);
  }
  updateClock();
  updateUsernameButton();
  showMessage(trimmed ? `Hai, ${trimmed}!` : 'Nama dihapus.', 'success');
}

/**
 * Update the "Set Name" button text to show the current username.
 */
function updateUsernameButton() {
  const label = document.getElementById('btn-username-label');
  if (label) {
    label.textContent = appState.username ? appState.username : 'Set Name';
  }
}

/**
 * Open the username modal.
 */
function openUsernameModal() {
  const modal = document.getElementById('username-modal');
  const input = document.getElementById('input-username');
  if (!modal) return;
  if (input) input.value = appState.username;
  modal.showModal();
  if (input) input.focus();
}

/**
 * Close the username modal.
 */
function closeUsernameModal() {
  const modal = document.getElementById('username-modal');
  if (modal) modal.close();
}

/* ============================================================
   LOCALSTORAGE HELPERS
   ============================================================ */

/**
 * Load all persisted user settings into appState.
 */
function loadUserSettings() {
  appState.tasks    = loadFromStorage(STORAGE_KEYS.tasks,    []);
  appState.links    = loadFromStorage(STORAGE_KEYS.links,    []);
  appState.username = localStorage.getItem(STORAGE_KEYS.username) || '';
  appState.theme    = localStorage.getItem(STORAGE_KEYS.theme)    || 'light';

  const storedDuration = localStorage.getItem(STORAGE_KEYS.duration);
  if (storedDuration) {
    const parsed = parseInt(storedDuration, 10);
    if (!isNaN(parsed) && parsed > 0) {
      appState.timerDuration  = parsed * 60;
      appState.timerRemaining = parsed * 60;
    }
  }

  updateUsernameButton();
}

/**
 * Persist all user settings from appState to LocalStorage.
 */
function saveUserSettings() {
  saveToStorage(STORAGE_KEYS.tasks, appState.tasks);
  saveToStorage(STORAGE_KEYS.links, appState.links);
  localStorage.setItem(STORAGE_KEYS.username, appState.username);
  localStorage.setItem(STORAGE_KEYS.theme, appState.theme);
  localStorage.setItem(STORAGE_KEYS.duration, String(Math.floor(appState.timerDuration / 60)));
}

/**
 * Write a value to LocalStorage as a JSON string.
 * @param {string} key
 * @param {*} value
 */
function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    showMessage('Gagal menyimpan data. Penyimpanan browser mungkin penuh.', 'error');
  }
}

/**
 * Read and JSON-parse a value from LocalStorage.
 * Returns defaultValue on error or when key is absent.
 * @param {string} key
 * @param {*} defaultValue
 * @returns {*}
 */
function loadFromStorage(key, defaultValue) {
  try {
    const item = localStorage.getItem(key);
    return item !== null ? JSON.parse(item) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
}

/* ============================================================
   UTILITY / PURE FUNCTIONS
   ============================================================ */

/**
 * Generate a unique ID with a given prefix.
 * Format: "{prefix}_{timestamp}_{randomHex}"
 * @param {string} prefix — 'task' | 'link'
 * @returns {string}
 */
function generateId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Normalise a URL — prepend https:// if no protocol is present.
 * @param {string} url
 * @returns {string}
 */
function normalizeUrl(url) {
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    return 'https://' + trimmed;
  }
  return trimmed;
}

/**
 * Basic URL validation — requires at least one dot after the domain.
 * Accepts strings starting with http(s):// or bare domain-like strings.
 * @param {string} url
 * @returns {boolean}
 */
function isValidUrl(url) {
  if (!url || !url.trim()) return false;
  try {
    const normalised = normalizeUrl(url.trim());
    const parsed = new URL(normalised);
    return parsed.hostname.includes('.');
  } catch (_) {
    return false;
  }
}

/**
 * Check if a task with the same text already exists (case-insensitive).
 * @param {string} text
 * @param {Object[]} tasks
 * @returns {boolean}
 */
function isDuplicateTask(text, tasks) {
  const normalised = text.trim().toLowerCase();
  return tasks.some(function (t) {
    return t.text.trim().toLowerCase() === normalised;
  });
}

/* ============================================================
   TOAST / CONFIRM MESSAGES
   ============================================================ */

/**
 * Display a transient toast notification.
 * @param {string} message
 * @param {'success'|'error'|'warning'} type
 * @param {number} [duration=3500] — ms before auto-dismiss
 */
function showMessage(message, type, duration) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type || 'success'}`;
  toast.setAttribute('role', 'alert');
  toast.textContent = message;

  container.appendChild(toast);

  const delay = (typeof duration === 'number') ? duration : 3500;

  setTimeout(function () {
    toast.classList.add('removing');
    toast.addEventListener('animationend', function () {
      toast.remove();
    }, { once: true });
  }, delay);
}

/**
 * Show an inline confirmation toast with Confirm / Cancel actions.
 * Avoids using window.confirm().
 * @param {string} message
 * @param {Function} onConfirm
 */
function showConfirm(message, onConfirm) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast toast-warning';
  toast.setAttribute('role', 'alertdialog');
  toast.setAttribute('aria-label', message);

  const text = document.createElement('span');
  text.textContent = message + ' ';

  const btnConfirm = document.createElement('button');
  btnConfirm.type = 'button';
  btnConfirm.className = 'btn btn-sm';
  btnConfirm.style.cssText = 'background:#fff;color:#e67700;margin-left:0.5rem;';
  btnConfirm.textContent = 'Yes';
  btnConfirm.setAttribute('aria-label', 'Confirm action');

  const btnCancel = document.createElement('button');
  btnCancel.type = 'button';
  btnCancel.className = 'btn btn-sm';
  btnCancel.style.cssText = 'background:transparent;color:#fff;border-color:rgba(255,255,255,0.5);margin-left:0.25rem;';
  btnCancel.textContent = 'No';
  btnCancel.setAttribute('aria-label', 'Cancel action');

  function dismiss() {
    toast.classList.add('removing');
    toast.addEventListener('animationend', function () { toast.remove(); }, { once: true });
  }

  btnConfirm.addEventListener('click', function () {
    dismiss();
    onConfirm();
  });

  btnCancel.addEventListener('click', dismiss);

  toast.appendChild(text);
  toast.appendChild(btnConfirm);
  toast.appendChild(btnCancel);
  container.appendChild(toast);

  btnConfirm.focus();
}

/* ============================================================
   EVENT LISTENERS
   ============================================================ */

/**
 * Attach all DOM event listeners after the app is initialised.
 */
function bindEventListeners() {
  /* --- Timer controls --- */
  const btnStart = document.getElementById('btn-timer-start');
  const btnStop  = document.getElementById('btn-timer-stop');
  const btnReset = document.getElementById('btn-timer-reset');
  const btnSet   = document.getElementById('btn-timer-set');
  const inputDuration = document.getElementById('input-timer-duration');

  if (btnStart) btnStart.addEventListener('click', startTimer);
  if (btnStop)  btnStop.addEventListener('click', stopTimer);
  if (btnReset) btnReset.addEventListener('click', resetTimer);

  if (btnSet && inputDuration) {
    btnSet.addEventListener('click', function () {
      const mins = parseInt(inputDuration.value, 10);
      if (!isNaN(mins) && mins >= 1 && mins <= 120) {
        resetTimer();
        appState.timerDuration  = mins * 60;
        appState.timerRemaining = mins * 60;
        localStorage.setItem(STORAGE_KEYS.duration, String(mins));
        updateTimerDisplay();
        showMessage(`Timer diatur ke ${mins} menit.`, 'success');
      } else {
        showMessage('Durasi harus antara 1–120 menit.', 'warning');
      }
    });
  }

  /* --- Add task form --- */
  const formTask  = document.getElementById('form-add-task');
  const inputTask = document.getElementById('input-task');

  if (formTask) {
    formTask.addEventListener('submit', function (e) {
      e.preventDefault();
      if (inputTask) {
        handleAddTask(inputTask.value);
        inputTask.value = '';
        inputTask.focus();
      }
    });
  }

  /* --- Add link form --- */
  const formLink      = document.getElementById('form-add-link');
  const inputLinkName = document.getElementById('input-link-name');
  const inputLinkUrl  = document.getElementById('input-link-url');

  if (formLink) {
    formLink.addEventListener('submit', function (e) {
      e.preventDefault();
      if (inputLinkName && inputLinkUrl) {
        handleAddLink(inputLinkName.value, inputLinkUrl.value);
        inputLinkName.value = '';
        inputLinkUrl.value  = '';
        inputLinkName.focus();
      }
    });
  }

  /* --- Theme toggle --- */
  const btnTheme = document.getElementById('btn-theme-toggle');
  if (btnTheme) {
    btnTheme.addEventListener('click', function () {
      setTheme(appState.theme === 'dark' ? 'light' : 'dark');
    });
  }

  /* --- Username button — open modal --- */
  const btnUsername = document.getElementById('btn-username');
  if (btnUsername) {
    btnUsername.addEventListener('click', openUsernameModal);
  }

  /* --- Username modal: save form --- */
  const formUsername  = document.getElementById('form-username');
  const inputUsername = document.getElementById('input-username');

  if (formUsername) {
    formUsername.addEventListener('submit', function (e) {
      e.preventDefault();
      if (inputUsername) {
        saveUsername(inputUsername.value);
        closeUsernameModal();
      }
    });
  }

  /* --- Username modal: cancel button --- */
  const btnCloseModal = document.getElementById('btn-close-modal');
  if (btnCloseModal) {
    btnCloseModal.addEventListener('click', closeUsernameModal);
  }

  /* --- Close modal on backdrop click --- */
  const modal = document.getElementById('username-modal');
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeUsernameModal();
    });
  }
}
