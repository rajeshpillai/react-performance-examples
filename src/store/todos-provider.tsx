// TodosProvider.tsx
import React from "react";
import { todosStore } from "./todo-store";
import type { Stage } from "./todo-store";

type Commands = {
  addTodo: (title: string, parentId?: string | null, stage?: Stage) => void;
  updateTodo: (id: string, patch: any) => void;
  moveTodo: (id: string, stage: Stage) => void;
  addTag: (id: string, tag: string) => void;
  removeTag: (id: string, tag: string) => void;
};

const TodosCommandsContext = React.createContext<Commands | null>(null);

export function TodosProvider({ children }: { children: React.ReactNode }) {
  const commands = React.useMemo<Commands>(() => ({
    addTodo: (title: string, parentId: string | null = null, stage: Stage = "unassigned") => {
        console.log("[Provider.addTodo] got:", { title, parentId, stage });
        return todosStore.addTodo(title, parentId, stage); // ← MUST pass stage
    },
    updateTodo: (id, patch) => todosStore.updateTodo(id, patch),
    moveTodo: (id, stage) => todosStore.moveTodo(id, stage),
    addTag: (id, tag) => todosStore.addTag(id, tag),
    removeTag: (id, tag) => todosStore.removeTag(id, tag),
  }), []);

  return (
    <TodosCommandsContext.Provider value={commands}>
      {children}
    </TodosCommandsContext.Provider>
  );
}

export function useTodos() {
  const api = React.useContext(TodosCommandsContext);
  if (!api) throw new Error("useTodos must be used within TodosProvider");
  return api;
}
