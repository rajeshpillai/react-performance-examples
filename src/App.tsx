// App.tsx
import React from "react";
import "./App.css";
import { TodosProvider } from "./store/todos-provider";
import { Level0, Level1, Level2 } from "./components/Levels";

export default function App() {
  console.log("App render");
  return (
    <TodosProvider>
      <h1>Todo List</h1>
      <Level0>
        <Level1>
          <Level2 />
        </Level1>
      </Level0>
    </TodosProvider>
  );
}
