const test = require('node:test');
const assert = require('node:assert');
const { TaskTracker } = require('./app.js');

test('TaskTracker: add task and calculate stats', () => {
  const tracker = new TaskTracker();
  assert.strictEqual(tracker.tasks.length, 0);

  const item = tracker.addTask('Build awesome UI', 'high');
  assert.ok(item);
  assert.strictEqual(item.title, 'Build awesome UI');
  assert.strictEqual(item.priority, 'high');
  assert.strictEqual(item.completed, false);

  const stats = tracker.getStats();
  assert.strictEqual(stats.total, 1);
  assert.strictEqual(stats.active, 1);
  assert.strictEqual(stats.completed, 0);
});

test('TaskTracker: toggle completion and filter tasks', () => {
  const tracker = new TaskTracker();
  const item1 = tracker.addTask('Task 1');
  tracker.addTask('Task 2');

  tracker.toggleTask(item1.id);
  assert.strictEqual(item1.completed, true);

  tracker.setFilter('completed');
  assert.strictEqual(tracker.getVisibleTasks().length, 1);
  assert.strictEqual(tracker.getVisibleTasks()[0].id, item1.id);

  tracker.setFilter('active');
  assert.strictEqual(tracker.getVisibleTasks().length, 1);
});

test('TaskTracker: delete and clear completed', () => {
  const tracker = new TaskTracker();
  const t1 = tracker.addTask('Task A');
  const t2 = tracker.addTask('Task B');
  tracker.toggleTask(t1.id);

  const cleared = tracker.clearCompleted();
  assert.strictEqual(cleared, 1);
  assert.strictEqual(tracker.tasks.length, 1);
  assert.strictEqual(tracker.tasks[0].id, t2.id);

  const deleted = tracker.deleteTask(t2.id);
  assert.strictEqual(deleted.id, t2.id);
  assert.strictEqual(tracker.tasks.length, 0);
});