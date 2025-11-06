// todosStore.ts
import { useSyncExternalStore } from "react";

export type Stage = "unassigned" | "inprogress" | "completed";

export type Todo = {
  id: string;
  title: string;
  stage: Stage;
  tags: string[];
  childIds: string[];   // nested tree
  parentId: string | null;
};

type State = {
  byId: Map<string, Todo>;
  lists: Record<Stage, string[]>;
};

type Listener = () => void;

function createStore() {
  let state: State = {
    byId: new Map(),
    lists: { unassigned: [], inprogress: [], completed: [] },
  };
  const listeners = new Set<Listener>();

  const notify = () => {
    // We don’t notify blindly on every change; we still will,
    // but React will skip re-renders if the selector result is referentially equal.
    for (const l of listeners) l();
  };

  const getState = () => state;

  const setState = (updater: (prev: State) => State) => {
    state = updater(state);
    notify();
  };

  const subscribe = (l: Listener) => {
    listeners.add(l);
    return () => listeners.delete(l);
  };

  // ----- Mutations (immutably update only changed parts) -----

  const addTodo = (title: string, parentId: string | null = null, stage: Stage = "unassigned") => {
    const id = crypto.randomUUID();
    const todo: Todo = {
      id,
      title,
      stage: parentId
            ? state.byId.get(parentId)?.stage ?? "unassigned"
            : stage, // ✅ use the column’s stage if provided
      tags: [],
      childIds: [],
      parentId,
    };

    console.log("[store.addTodo] parentId:", parentId, "stage arg:", stage, "=> todo.stage:", todo.stage);


    setState(prev => {
      // clone byId, but keep references for unchanged todos
      const byId = new Map(prev.byId);
      byId.set(id, todo);

      // if it's a child: only touch that parent and keep its new identity
      if (parentId) {
        const parent = byId.get(parentId)!;
        byId.set(parentId, { ...parent, childIds: [...parent.childIds, id] });

        // lists unchanged (child lives under parent, not column)
        return { ...prev, byId };
      }

      const lists = { ...prev.lists, [stage]: [...prev.lists[stage], id] };
      console.log("[store.addTodo] push into lists['" + stage + "']:", lists[stage]);
      return { byId, lists };
    });
  };

  const updateTodo = (id: string, patch: Partial<Todo>) => {
    setState(prev => {
      const old = prev.byId.get(id);
      if (!old) return prev;

      const byId = new Map(prev.byId);
      const nextTodo = { ...old, ...patch };
      byId.set(id, nextTodo);

      // If stage changed and it's a root (no parent), update lists
      let lists = prev.lists;
      if (!old.parentId && patch.stage && patch.stage !== old.stage) {
        const removeFrom = (arr: string[], x: string) => (arr.includes(x) ? arr.filter(i => i !== x) : arr);
        lists = {
          ...prev.lists,
          unassigned: old.stage === "unassigned" ? removeFrom(prev.lists.unassigned, id) : prev.lists.unassigned,
          inprogress: old.stage === "inprogress" ? removeFrom(prev.lists.inprogress, id) : prev.lists.inprogress,
          completed: old.stage === "completed" ? removeFrom(prev.lists.completed, id) : prev.lists.completed,
        };
        lists = { ...lists, [patch.stage]: [...lists[patch.stage], id] };
      }

      return lists === prev.lists ? { ...prev, byId } : { byId, lists };
    });
  };

  const moveTodo = (id: string, stage: Stage) => updateTodo(id, { stage });

  const addTag = (id: string, tag: string) => {
    setState(prev => {
      const t = prev.byId.get(id);
      if (!t) return prev;
      if (t.tags.includes(tag)) return prev;
      const byId = new Map(prev.byId);
      byId.set(id, { ...t, tags: [...t.tags, tag] });
      return { ...prev, byId };
    });
  };

  const removeTag = (id: string, tag: string) => {
    setState(prev => {
      const t = prev.byId.get(id);
      if (!t) return prev;
      if (!t.tags.includes(tag)) return prev;
      const byId = new Map(prev.byId);
      byId.set(id, { ...t, tags: t.tags.filter(x => x !== tag) });
      return { ...prev, byId };
    });
  };

  // Public API
  return {
    // subscription
    subscribe,
    getState,
    // selectors hook
    useSelector<T>(selector: (s: State) => T): T {
      return useSyncExternalStore(subscribe, () => selector(state));
    },

    // mutations
    addTodo,
    updateTodo,
    moveTodo,
    addTag,
    removeTag,
  };
}

export const todosStore = createStore();
