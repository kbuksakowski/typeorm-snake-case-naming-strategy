import { test } from "node:test";
import assert from "node:assert/strict";
import { SnakeNamingStrategy as Reference } from "typeorm-naming-strategies";
import { SnakeNamingStrategy } from "../src";
import { customNames, embeddedPrefixes, names } from "./inputs";

const ours = new SnakeNamingStrategy();
const reference = new Reference();

function check(method: string, args: unknown[]): void {
  const actual = (ours as any)[method](...args);
  const expected = (reference as any)[method](...args);
  assert.equal(actual, expected, `${method}(${JSON.stringify(args)})`);
}

test("tableName", () => {
  for (const name of names)
    for (const custom of customNames) check("tableName", [name, custom]);
});

test("columnName", () => {
  for (const name of names)
    for (const custom of customNames)
      for (const prefixes of embeddedPrefixes)
        check("columnName", [name, custom, prefixes]);
});

test("relationName", () => {
  for (const name of names) check("relationName", [name]);
});

test("joinColumnName", () => {
  for (const a of names) for (const b of names) check("joinColumnName", [a, b]);
});

test("joinTableName", () => {
  for (const first of names)
    for (const second of names.slice(0, 12))
      for (const property of names)
        check("joinTableName", [first, second, property, "other"]);
});

test("joinTableColumnName", () => {
  for (const table of names)
    for (const property of names)
      for (const column of [undefined, "", "id", "userID", "customId"])
        check("joinTableColumnName", [table, property, column]);
});

test("joinTableInverseColumnName", () => {
  for (const table of names)
    for (const property of names)
      for (const column of [undefined, "id", "userID"])
        check("joinTableInverseColumnName", [table, property, column]);
});

test("classTableInheritanceParentColumnName", () => {
  for (const a of names)
    for (const b of names) check("classTableInheritanceParentColumnName", [a, b]);
});

test("eagerJoinRelationAlias", () => {
  for (const a of names)
    for (const b of names) check("eagerJoinRelationAlias", [a, b]);
});
