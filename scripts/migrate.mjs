// 테이블 만들기 — npm run migrate:up (전부 적용) / npm run migrate:down (마지막 하나 되돌리기)
// 서버와 같은 .env의 DB_* 값을 써서, 서버와 다른 DB에 테이블을 만드는 실수를 막음
import 'dotenv/config';
import { runner } from 'node-pg-migrate';

const direction = process.argv[2] === 'down' ? 'down' : 'up';
const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;

console.log(`DB: ${DB_NAME} (${direction})`);
await runner({
  databaseUrl: {
    host: DB_HOST,
    port: Number(DB_PORT) || 5432,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
  },
  dir: 'migrations',
  migrationsTable: 'pgmigrations',
  direction,
  count: direction === 'up' ? Infinity : 1,
  log: () => {}, // 실행한 SQL 전체는 출력하지 않음
});
console.log('완료');
