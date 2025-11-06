// TodosView.tsx
import React from "react";
import { todosStore } from "../store/todo-store";
import type { Todo, Stage } from "../store/todo-store";
import { useTodos } from "../store/todos-provider";

// Column subscribes only to its ids array
export function Column({ stage, title }: { stage: Stage; title: string }) {
  console.log("Column render:", stage);
  const ids = todosStore.useSelector(s => s.lists[stage]); // ← must use 'stage' here
  const { addTodo } = useTodos();

  return (
    <section style={{ flex: 1, minWidth: 260 }}>
      <h3>{title}</h3>
      <button onClick={() => addTodo(`${title} Todo ${Date.now()}`, null, stage)}>
        + Add
      </button>
      <div style={{ marginTop: 8 }}>
        {ids.map(id => <TodoNode key={id} id={id} depth={0} />)}
      </div>
    </section>
  );
}

// Node subscribes only to *this* todo object
const TodoNode = React.memo(function TodoNode({ id, depth }: { id: string; depth: number }) {
  const todo = todosStore.useSelector(s => s.byId.get(id));
  const { updateTodo, moveTodo } = useTodos();

  if (!todo) return null;
  console.log("TodoNode render:", id);

  return (
    <div style={{ border: "1px solid #ddd", padding: 8, marginBottom: 6, marginLeft: depth * 12 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input
          value={todo.title}
          onChange={e => updateTodo(id, { title: e.target.value })}
          style={{ flex: 1 }}
        />
        <select value={todo.stage} onChange={e => moveTodo(id, e.target.value as Stage)}>
          <option value="unassigned">Unassigned</option>
          <option value="inprogress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <TagEditor id={id} />

      <div style={{ marginTop: 6 }}>
        <AddSubtodo id={id} />
        {todo.childIds.map(cid => (
          <TodoNode key={cid} id={cid} depth={depth + 1} />
        ))}
      </div>
    </div>
  );
});

// Tag editor subscribes only to the tags array of this todo
const TagEditor = React.memo(function TagEditor({ id }: { id: string }) {
  const todo = todosStore.useSelector(s => s.byId.get(id)!);
  const { addTag, removeTag } = useTodos();
  const [input, setInput] = React.useState("");

  console.log("TagEditor render:", id);

  return (
    <div style={{ marginTop: 6 }}>
      <small>tags: </small>
      {todo.tags.map(t => (
        <button key={t} onClick={() => removeTag(id, t)} style={{ marginRight: 6 }}>
          {t} ×
        </button>
      ))}
      <form
        onSubmit={e => {
          e.preventDefault();
          if (input.trim()) addTag(id, input.trim());
          setInput("");
        }}
        style={{ display: "inline-flex", gap: 6, marginLeft: 6 }}
      >
        <input placeholder="add tag…" value={input} onChange={e => setInput(e.target.value)} />
        <button type="submit">Add</button>
      </form>
    </div>
  );
});

// Adds a sub-todo under this node
const AddSubtodo = React.memo(function AddSubtodo({ id }: { id: string }) {
  const { addTodo } = useTodos();
  const [title, setTitle] = React.useState("");

  console.log("AddSubtodo render:", id);

  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        if (title.trim()) addTodo(title.trim(), id);
        setTitle("");
      }}
      style={{ display: "flex", gap: 6, marginTop: 6 }}
    >
      <input
        value={title}
        placeholder="Add sub-todo…"
        onChange={e => setTitle(e.target.value)}
      />
      <button type="submit">+ Sub</button>
    </form>
  );
});
