import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RawIngest } from '../../database/entities/raw-ingest.entity';
import { RawIngestController } from './raw-ingest.controller';
import { RawIngestService } from './raw-ingest.service';

@Module({
  imports: [TypeOrmModule.forFeature([RawIngest], 'postgres')],
  controllers: [RawIngestController],
  providers: [RawIngestService],
  exports: [RawIngestService],
})
export class RawIngestModule {}