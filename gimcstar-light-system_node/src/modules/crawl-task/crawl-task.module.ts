import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CrawlTask } from '../../database/entities/crawl-task.entity';
import { InfluencerCurrent } from '../../database/entities/influencer-current.entity';
import { CrawlTaskController } from './crawl-task.controller';
import { CrawlTaskService } from './crawl-task.service';
import { CrawlerClientService } from './crawler-client.service';
import { CrawlerIntegrationService } from './crawler-integration.service';
import { DataProcessorService } from './data-processor.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([CrawlTask], 'postgres'),
    TypeOrmModule.forFeature([InfluencerCurrent], 'postgres'),
  ],
  controllers: [CrawlTaskController],
  providers: [CrawlTaskService, CrawlerClientService, CrawlerIntegrationService, DataProcessorService],
  exports: [CrawlTaskService, CrawlerClientService, CrawlerIntegrationService, DataProcessorService],
})
export class CrawlTaskModule {}