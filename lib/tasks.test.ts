import { beforeEach, describe, expect, it } from "vitest";
import { openDb } from "./db";
import { createTask, listTasks, moveTask, RuleViolation } from "./tasks";
import type { DatabaseSync } from "node:sqlite";

let db: DatabaseSync;
beforeEach(() => {
  db = openDb(":memory:");
});

describe("tasks", () => {
  it("creates a task in todo", () => {
    const t = createTask(db, { title: "Write the team agreement", estimateHours: 2 });
    expect(t.status).toBe("todo");
    expect(listTasks(db)).toHaveLength(1);
  });

  it("rejects an empty title", () => {
    expect(() => createTask(db, { title: "  " })).toThrow(RuleViolation);
  });

  it("follows todo → doing → done and keeps done final", () => {
    const t = createTask(db, { title: "Add a hook" });
    moveTask(db, t.id, "doing");
    moveTask(db, t.id, "done");
    expect(() => moveTask(db, t.id, "todo")).toThrow(RuleViolation);
  });

  it("does not skip doing", () => {
    const t = createTask(db, { title: "Path rule" });
    expect(() => moveTask(db, t.id, "done")).toThrow(RuleViolation);
  });
});

describe("estimateHours (TASK-7: whole hours 1..40)", () => {
  const MESSAGE = "estimateHours must be a whole number 1..40";

  it.each([1, 40])("accepts the boundary %s", (estimateHours) => {
    expect(createTask(db, { title: "Estimate", estimateHours }).estimateHours).toBe(estimateHours);
  });

  it.each([
    ["0", 0],
    ["41", 41],
    ["1.5", 1.5],
    ['the string "3"', "3"],
    ['the string "abc"', "abc"],
    ["null", null],
  ])("rejects %s with the whole-number message", (_label, estimateHours) => {
    expect(() => createTask(db, { title: "Estimate", estimateHours })).toThrow(new RuleViolation(MESSAGE));
    expect(() => createTask(db, { title: "Estimate", estimateHours })).toThrow(RuleViolation);
  });

  it("stores nothing when the estimate is rejected", () => {
    expect(() => createTask(db, { title: "Estimate", estimateHours: 1.5 })).toThrow(RuleViolation);
    expect(listTasks(db)).toHaveLength(0);
  });

  it("creates a task without estimateHours, stored as null", () => {
    expect(createTask(db, { title: "No estimate" }).estimateHours).toBeNull();
  });
});
