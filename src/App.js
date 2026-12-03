import './App.css';
import { useState, useEffect } from 'react';
import TodoList from './components/todoList';
import UpdateList from './components/updateList';
import * as api from './api';

const FILTERS = [
  { key: 'all', label: 'Усі' },
  { key: 'active', label: 'Активні' },
  { key: 'done', label: 'Виконані' },
];

function App() {
  const [tasks, updateTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Завантаження даних при відкритті сторінки
  useEffect(() => {
    const load = async () => {
      try {
        updateTasks(await api.fetchTasks());
      } catch (err) {
        console.error(err);
        setError('Не вдалося завантажити завдання з API.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const addTask = async (text) => {
    setError('');
    try {
      const created = await api.createTask(text);
      // jsonplaceholder завжди повертає id=201 — робимо унікальний локальний id
      updateTasks((prev) => [...prev, { ...created, id: Date.now() }]);
    } catch (err) {
      setError('Не вдалося додати завдання.');
    }
  };

  const removeTask = async (id) => {
    setError('');
    try {
      await api.deleteTask(id);
      updateTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError('Не вдалося видалити завдання.');
    }
  };

  const editTask = async (id, newText) => {
    setError('');
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    try {
      const updated = { ...task, text: newText };
      await api.updateTask(updated);
      updateTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setError('Не вдалося зберегти зміни.');
    }
  };

  // Трекінг: відмітка виконано / не виконано
  const toggleTask = async (id) => {
    setError('');
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    try {
      const updated = { ...task, done: !task.done };
      await api.updateTask(updated);
      updateTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setError('Не вдалося змінити статус.');
    }
  };

  const clearDone = () => {
    updateTasks((prev) => prev.filter((t) => !t.done));
  };

  const visible = tasks.filter((t) =>
    filter === 'all' ? true : filter === 'done' ? t.done : !t.done
  );
  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <div className="container">
      <h2>Tasks list</h2>
      <UpdateList onAddTask={addTask} />

      {error && <p className="error">{error}</p>}

      <div className="toolbar">
        <div className="filters">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={filter === f.key ? 'active' : ''}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <span className="counter">
          Виконано: {doneCount} / {tasks.length}
        </span>
      </div>

      {loading ? (
        <p>Завантаження...</p>
      ) : visible.length === 0 ? (
        <p className="empty">Завдань немає</p>
      ) : (
        <TodoList
          tasks={visible}
          onDelete={removeTask}
          onEdit={editTask}
          onToggle={toggleTask}
        />
      )}

      {doneCount > 0 && (
        <button className="clear" onClick={clearDone}>
          Очистити виконані
        </button>
      )}
    </div>
  );
}

export default App;
