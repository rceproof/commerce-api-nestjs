import { Global, Module } from '@nestjs/common';
import { DatabaseService } from './database.service';

// @Global: 모든 기능이 DB를 쓰므로 모듈마다 imports에 적지 않아도 되게 함
@Global()
@Module({
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class DatabaseModule {}
