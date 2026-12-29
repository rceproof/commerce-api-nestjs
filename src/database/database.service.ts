import { Injectable, Logger, type OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool, type PoolClient } from 'pg';

// DB 연결. 다른 class는 this.db.pool.query(...)로 SQL을 실행
@Injectable()
export class DatabaseService implements OnApplicationShutdown {
  private readonly logger = new Logger(DatabaseService.name);
  readonly pool: Pool;

  constructor(config: ConfigService) {
    // getOrThrow: .env에 값이 없으면 서버가 켜지지 않음
    this.pool = new Pool({
      host: config.getOrThrow<string>('DB_HOST'),
      port: Number(config.get('DB_PORT')) || 5432,
      user: config.getOrThrow<string>('DB_USER'),
      password: config.getOrThrow<string>('DB_PASSWORD'),
      database: config.getOrThrow<string>('DB_NAME'),
    });

    // DB가 재시작돼 연결이 끊겨도 서버가 꺼지지 않게 함 (받는 곳이 없으면 프로세스가 죽음)
    this.pool.on('connect', (client) => {
      client.on('error', (err) =>
        this.logger.error(`DB 연결 끊김: ${err.message}`),
      );
    });
    this.pool.on('error', () => {}); // 쉬고 있던 연결은 여기로도 옴 (로그는 위에서 남김)
  }

  // 트랜잭션 — work 안의 SQL이 전부 성공하면 저장, 하나라도 실패하면 전부 되돌림
  async transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      // 연결이 끊겨 ROLLBACK까지 실패해도 원래 에러를 전달
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  // 서버가 꺼질 때 연결 정리
  async onApplicationShutdown() {
    await this.pool.end();
  }
}
