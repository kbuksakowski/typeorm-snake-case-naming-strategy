// Copied from TypeORM 0.3.31, src/util/StringUtils.ts (MIT).
// Copyright (c) 2015-2025 TypeORM. http://typeorm.github.io
// Kept here so this package does not import TypeORM internals.
// TypeORM 1.x uses the same two regular expressions.

export function snakeCase(str: string): string {
  return (
    str
      // ABc -> a_bc
      .replace(/([A-Z])([A-Z])([a-z])/g, "$1_$2$3")
      // aC -> a_c
      .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
      .toLowerCase()
  );
}
