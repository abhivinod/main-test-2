class TaskTracker {
  constructor(initial = []) {
    this.tasks = Array.isArray(initial) ? [...initial] : [];
    this.filter = 'all';
  }

  addTask(title, priority = 'medium') {
    const text = (title || '').trim();
    if (!text) return null;
    const item = {
      id: Date.now().toString() + '-' + Math.random().toString(36).slice(2, 6),
      title: text,
      priority,
      completed: false
    };
    this.tasks.unshift(item);
    return item;
  }

  toggleTask(id) {
    const t = this.tasks.find(x => x.id === id);
    if (t) {
      t.completed = !t.completed;
      return t;
    }
    return null;
  }

  deleteTask(id) {
    const idx = this.tasks.findIndex(x => x.id === id);
    if (idx !== -1) {
      return this.tasks.splice(idx, 1)[0];
    }
    return null;
  }

  clearCompleted() {
    const before = this.tasks.length;
    this.tasks = this.tasks.filter(x => !x.completed);
    return before - this.tasks.length;
  }

  setFilter(filter) {
    if (['all', 'active', 'completed'].includes(filter)) {
      this.filter = filter;
    }
  }

  getVisibleTasks() {
    if (this.filter === 'active') return this.tasks.filter(x => !x.completed);
    if (this.filter === 'completed') return this.tasks.filter(x => x.completed);
    return [...this.tasks];
  }

  getStats() {
    const total = this.tasks.length;
    const completed = this.tasks.filter(x => x.completed).length;
    const active = total - completed;
    return { total, active, completed };
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { TaskTracker };
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const tracker = new TaskTracker([
      { id: '1', title: 'Check out animations and theme toggle', priority: 'high', completed: false },
      { id: '2', title: 'Complete first milestone task', priority: 'medium', completed: true }
    ]);

    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const prioritySelect = document.getElementById('priority-select');
    const taskList = document.getElementById('task-list');
    const emptyState = document.getElementById('empty-state');
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const countAll = document.getElementById('count-all');
    const countActive = document.getElementById('count-active');
    const countCompleted = document.getElementById('count-completed');
    const clearCompletedBtn = document.getElementById('clear-completed-btn');
    const filterBtns = document.querySelectorAll('.filter-btn');

    function update() {
      const items = tracker.getVisibleTasks();
      taskList.innerHTML = '';
      if (items.length === 0) {
        emptyState.classList.remove('hidden');
      } else {
        emptyState.classList.add('hidden');
        items.forEach(t => {
          const li = document.createElement('li');
          li.className = `task-item ${t.completed ? 'completed' : ''}`;
          li.innerHTML = `
            <div class="task-left">
              <button class="btn-check" data-action="toggle" data-id="${t.id}">
                ${t.completed ? '&#10003;' : ''}
              </button>
              <span class="task-text">${escapeHtml(t.title)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="badge badge-${t.priority}">${t.priority}</span>
              <button class="btn-del" data-action="del" data-id="${t.id}">&times;</button>
            </div>
          `;
          taskList.appendChild(li);
        });
      }
      const stats = tracker.getStats();
      countAll.textContent = stats.total;
      countActive.textContent = stats.active;
      countCompleted.textContent = stats.completed;
    }

    function escapeHtml(str) {
      const p = document.createElement('p');
      p.textContent = str;
      return p.innerHTML;
    }

    taskForm.addEventListener('submit', (e) => {
      e.preventDefault();
      tracker.addTask(taskInput.value, prioritySelect.value);
      taskInput.value = '';
      update();
    });

    taskList.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const action = btn.dataset.action;
      const id = btn.dataset.id;
      if (action === 'toggle') tracker.toggleTask(id);
      if (action === 'del') tracker.deleteTask(id);
      update();
    });

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        tracker.setFilter(btn.dataset.filter);
        update();
      });
    });

    clearCompletedBtn.addEventListener('click', () => {
      tracker.clearCompleted();
      update();
    });

    themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      themeToggleBtn.textContent = next === 'light' ? '☀️ Mode' : '🌙 Mode';
    });

    update();
  });
}