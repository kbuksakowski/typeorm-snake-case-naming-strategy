import "reflect-metadata";
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DataSource, NamingStrategyInterface } from "typeorm";
import { SnakeNamingStrategy as Reference } from "typeorm-naming-strategies";
import { SnakeNamingStrategy } from "../src";
import { entities } from "./entities";

// The golden file is written on TypeORM 0.3 with typeorm-naming-strategies 4.1.0.
const golden = path.join(__dirname, "..", "..", "test", "golden", "names.json");

type Dump = Record<string, unknown>;

const version: string = JSON.parse(
  fs.readFileSync(path.join(path.dirname(require.resolve("typeorm")), "package.json"), "utf8"),
).version;

// Names TypeORM builds from the strategy, then the tables and columns
// SQLite actually has after synchronize.
async function dumpNames(namingStrategy: NamingStrategyInterface): Promise<Dump> {
  const dataSource = new DataSource({
    type: "sqljs",
    entities,
    namingStrategy,
    synchronize: true,
  });
  await dataSource.initialize();
  try {
    const metadata: Dump = {};
    for (const entity of dataSource.entityMetadatas) {
      metadata[entity.tableName] = {
        columns: entity.columns.map((c) => c.databaseName).sort(),
        joinColumns: entity.relations
          .flatMap((r) => r.joinColumns.map((c) => c.databaseName))
          .sort(),
        foreignKeys: entity.foreignKeys.map((fk) => fk.name).sort(),
        indices: entity.indices.map((i) => i.name).sort(),
        uniques: entity.uniques.map((u) => u.name).sort(),
      };
    }

    const database: Dump = {};
    const tables: { name: string }[] = await dataSource.query(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
    );
    for (const { name } of tables) {
      const columns: { name: string }[] = await dataSource.query(
        `PRAGMA table_info("${name}")`,
      );
      database[name] = columns.map((c) => c.name).sort();
    }

    return { metadata: sortKeys(metadata), database };
  } finally {
    await dataSource.destroy();
  }
}

function sortKeys(object: Dump): Dump {
  return Object.fromEntries(
    Object.keys(object)
      .sort()
      .map((key) => [key, object[key]]),
  );
}

test(`same names as typeorm-naming-strategies 4.1.0 on TypeORM ${version}`, async () => {
  const actual = await dumpNames(new SnakeNamingStrategy());
  const expected = await dumpNames(new Reference());
  assert.deepEqual(actual, expected);
});

test(`same names as the golden file on TypeORM ${version}`, async () => {
  const actual = await dumpNames(new SnakeNamingStrategy());
  if (process.env.UPDATE_GOLDEN) {
    assert.ok(version.startsWith("0.3."), "write the golden file on TypeORM 0.3");
    fs.mkdirSync(path.dirname(golden), { recursive: true });
    fs.writeFileSync(golden, JSON.stringify(actual, null, 2) + "\n");
  }
  const expected = JSON.parse(fs.readFileSync(golden, "utf8"));
  assert.deepEqual(actual, expected);
});
