// Levels.tsx
import React from "react";
import { Column } from "./todos-view"

export function Level0({ children }: { children: React.ReactNode }) {
  console.log("Level0 render");
  return (
    <div className="level level0">
      <p>Level 0</p>
      {children}
    </div>
  );
}

export function Level1({ children }: { children: React.ReactNode }) {
  console.log("Level1 render");
  return (
    <div className="level level1">
      <p>Level 1</p>
      {children}
    </div>
  );
}

export function Level2() {
  console.log("Level2 render");
  return (
    <div className="level level2">
      <p>Level 2 — Board</p>
      <div style={{ display: "flex", gap: "1rem" }}>
        <Column stage="unassigned" title="Unassigned" />
        <Column stage="inprogress" title="In Progress" />
        <Column stage="completed"  title="Completed" />
      </div>
    </div>
  );
}
