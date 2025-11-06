import React from "react";

export type Todo = {
  id: string;
  title: string;
  stage: "unassigned" | "inprogress" | "completed";
  tags: string[];
  childIds: string[];
};

type Lists = Record<Todo["stage"], string[]>;

const TodosByIdContext = React.createContext<Map<string, Todo> | null>(null);
const StageListsContext = React.createContext<Lists | null>(null);
const TodosDispatchContext = React.createContext<any>(null);

export function TodosProvider({ children }: { children: React.ReactNode }) {
  const [byId, setById] = React.useState<Map<string, Todo>>(new Map());
  const [lists, setLists] = React.useState<Lists>({
    unassigned: [],
    inprogress: [],
    completed: [],
  });

  const addTodo = React.useCallback((title: string) => {
    const id = crypto.randomUUID();
    const todo: Todo = {
      id,
      title,
      stage: "unassigned",
      tags: [],
      childIds: [],
    };
    setById((prev) => new Map(prev).set(id, todo));
    setLists((prev) => ({
      ...prev,
      unassigned: [...prev.unassigned, id],
    }));
  }, []);

  const updateTodo = React.useCallback((id: string, patch: Partial<Todo>) => {
    setById((prev) => {
      const todo = prev.get(id);
      if (!todo) return prev;
      const next = new Map(prev);
      next.set(id, { ...todo, ...patch });
      return next;
    });
  }, []);

  const moveTodo = React.useCallback((id: string, stage: Todo["stage"]) => {
    setById((prev) => {
      const todo = prev.get(id);
      if (!todo || todo.stage === stage) return prev;
      const next = new Map(prev);
      next.set(id, { ...todo, stage });
      return next;
    });
    setLists((prev) => {
      const next = { ...prev };
      for (const k of Object.keys(next) as (keyof Lists)[]) {
        next[k] = next[k].filter((x) => x !== id);
      }
      next[stage] = [...next[stage], id];
      return next;
    });
  }, []);

  const dispatch = React.useMemo(
    () => ({ addTodo, updateTodo, moveTodo }),
    [addTodo, updateTodo, moveTodo]
  );

  return (
    <TodosByIdContext.Provider value={byId}>
      <StageListsContext.Provider value={lists}>
        <TodosDispatchContext.Provider value={dispatch}>
          {children}
        </TodosDispatchContext.Provider>
      </StageListsContext.Provider>
    </TodosByIdContext.Provider>
  );
}

export function useTodo(id: string): Todo | undefined {
  const map = React.useContext(TodosByIdContext)!;
  return map.get(id);
}

export function useStageIds(stage: Todo["stage"]): string[] {
  const lists = React.useContext(StageListsContext)!;
  return lists[stage];
}

export function useTodosDispatch() {
  return React.useContext(TodosDispatchContext)!;
}
