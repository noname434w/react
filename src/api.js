import axios from 'axios';

// Відкритий API для тестування. Дані на сервері не зберігаються,
// тому нові записи (id > 200) змінюються лише локально.
const api = axios.create({
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 8000,
});

export const MAX_SERVER_ID = 200;
export const isServerId = (id) => typeof id === 'number' && id <= MAX_SERVER_ID;

const toTask = (item) => ({ id: item.id, text: item.title, done: item.completed });

export async function fetchTasks(limit = 5) {
  const res = await api.get('/todos', { params: { _limit: limit } });
  return res.data.map(toTask);
}

export async function createTask(text) {
  const res = await api.post('/todos', { title: text, completed: false, userId: 1 });
  return toTask(res.data);
}

export async function updateTask(task) {
  if (!isServerId(task.id)) return task; // локальний запис — сервер його не знає
  await api.put(`/todos/${task.id}`, {
    id: task.id,
    title: task.text,
    completed: task.done,
    userId: 1,
  });
  return task;
}

export async function deleteTask(id) {
  if (!isServerId(id)) return;
  await api.delete(`/todos/${id}`);
}
