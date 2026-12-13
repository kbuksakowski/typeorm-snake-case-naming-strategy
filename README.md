# typeorm-snake-case-naming-strategy

snake_case naming strategy for TypeORM 0.3 and 1.x.
Same names as `typeorm-naming-strategies` 4.1.0.

## Install

```sh
npm i typeorm-snake-case-naming-strategy
```

## Use

```diff
- import { SnakeNamingStrategy } from 'typeorm-naming-strategies';
+ import { SnakeNamingStrategy } from 'typeorm-snake-case-naming-strategy';
```

```ts
new DataSource({
  // ...
  namingStrategy: new SnakeNamingStrategy(),
});
```

## Before / after

| | Column names |
|---|---|
| TypeORM default | `id`, `firstName`, `createdAt`, `homeTeamId` |
| `SnakeNamingStrategy` | `id`, `first_name`, `created_at`, `home_team_id` |

## Credits

Based on [typeorm-naming-strategies](https://github.com/tonivj5/typeorm-naming-strategies) by Toni Villena and `snakeCase` from [TypeORM](https://github.com/typeorm/typeorm). MIT.
