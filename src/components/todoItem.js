import { useState } from 'react';

function TodoItem({ task, onDelete, onEdit, onToggle }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(task.text);

  const save = () => {
    const trimmed = value.trim();
    if (trimmed && trimmed !== task.text) onEdit(task.id, trimmed);
    else setValue(task.text);
    setEditing(false);
  };

  const cancel = () => {
    setValue(task.text);
    setEditing(false);
  };

  return (
    <li className={`task ${task.done ? 'done' : ''}`}>
      <input
        type="checkbox"
        checked={task.done}
        onChange={() => onToggle(task.id)}
        aria-label={`Виконано: ${task.text}`}
      />

      {editing ? (
        <input
          className="edit-input"
          type="text"
          value={value}
          autoFocus
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save();
            if (e.key === 'Escape') cancel();
          }}
        />
      ) : (
        <span className="text">{task.text}</span>
      )}

      {editing ? (
        <>
          <button onClick={save}>Save</button>
          <button onClick={cancel}>Cancel</button>
        </>
      ) : (
        <>
          <button onClick={() => setEditing(true)}>Edit</button>
          <button onClick={() => onDelete(task.id)} aria-label={`Delete ${task.text}`}>
            Delete
          </button>
        </>
      )}
    </li>
  );
}

export default TodoItem;
