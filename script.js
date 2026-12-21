const taskForm = document.querySelector('#taskForm');
const taskList = document.querySelector('#taskList');
const emptyState = document.querySelector('#emptyState');
const filterSelect = document.querySelector('#filterSelect');
const totalCount = document.querySelector('#totalCount');
const doneCount = document.querySelector('#doneCount');
const progressText = document.querySelector('#progressText');
const progressBar = document.querySelector('#progressBar');

let tasks = JSON.parse(localStorage.getItem('studybuddy-tasks') || '[]');

function saveTasks() {
  localStorage.setItem('studybuddy-tasks', JSON.stringify(tasks));
}

function formatDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    day: 'numeric', month: 'short', year: 'numeric'
  });
}

function visibleTasks() {
  const filter = filterSelect.value;
  if (filter === 'pending') return tasks.filter(task => !task.done);
  if (filter === 'done') return tasks.filter(task => task.done);
  if (filter === 'High') return tasks.filter(task => task.priority === 'High');
  return tasks;
}

function renderTasks() {
  const shown = visibleTasks();
  taskList.innerHTML = '';

  shown.forEach(task => {
    const item = document.createElement('li');
    item.className = `task${task.done ? ' done' : ''}`;

    const details = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'task-title';
    title.textContent = task.title;

    const meta = document.createElement('div');
    meta.className = 'task-meta';
    meta.append(`${task.subject} · Due ${formatDate(task.date)} · `);
    const badge = document.createElement('span');
    badge.className = `badge ${task.priority}`;
    badge.textContent = task.priority;
    meta.appendChild(badge);

    details.append(title, meta);

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.textContent = task.done ? 'Undo' : 'Done';
    toggle.addEventListener('click', () => {
      task.done = !task.done;
      saveTasks();
      renderTasks();
    });

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'delete';
    remove.textContent = 'Delete';
    remove.addEventListener('click', () => {
      tasks = tasks.filter(itemTask => itemTask.id !== task.id);
      saveTasks();
      renderTasks();
    });

    actions.append(toggle, remove);
    item.append(details, actions);
    taskList.appendChild(item);
  });

  emptyState.hidden = shown.length !== 0;
  const completed = tasks.filter(task => task.done).length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  totalCount.textContent = tasks.length;
  doneCount.textContent = completed;
  progressText.textContent = `${progress}%`;
  progressBar.style.width = `${progress}%`;
}

taskForm.addEventListener('submit', event => {
  event.preventDefault();
  tasks.unshift({
    id: Date.now(),
    title: document.querySelector('#taskInput').value.trim(),
    subject: document.querySelector('#subjectInput').value.trim(),
    priority: document.querySelector('#priorityInput').value,
    date: document.querySelector('#dateInput').value,
    done: false
  });
  saveTasks();
  taskForm.reset();
  document.querySelector('#priorityInput').value = 'Medium';
  renderTasks();
});

filterSelect.addEventListener('change', renderTasks);

// Pomodoro timer
const timerDisplay = document.querySelector('#timer');
const startTimerButton = document.querySelector('#startTimer');
let secondsLeft = 25 * 60;
let timerId = null;

function renderTimer() {
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');
  timerDisplay.textContent = `${minutes}:${seconds}`;
}

startTimerButton.addEventListener('click', () => {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
    startTimerButton.textContent = 'Start';
    return;
  }

  startTimerButton.textContent = 'Pause';
  timerId = setInterval(() => {
    secondsLeft -= 1;
    if (secondsLeft <= 0) {
      secondsLeft = 0;
      clearInterval(timerId);
      timerId = null;
      startTimerButton.textContent = 'Start';
      alert('Focus session complete. Take a short break!');
    }
    renderTimer();
  }, 1000);
});

document.querySelector('#resetTimer').addEventListener('click', () => {
  clearInterval(timerId);
  timerId = null;
  secondsLeft = 25 * 60;
  startTimerButton.textContent = 'Start';
  renderTimer();
});

renderTasks();
renderTimer();
