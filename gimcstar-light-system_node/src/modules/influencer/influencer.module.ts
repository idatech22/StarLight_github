import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InfluencerService } from './influencer.service';
import { InfluencerController } from './influencer.controller';
import { InfluencerAuthor } from '../../database/entities/influencer-author.entity';
import { Tag } from '../../database/entities/tag.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([InfluencerAuthor], 'postgres'),
    TypeOrmModule.forFeature([Tag], 'mysql')
  ],
  controllers: [InfluencerController],
  providers: [InfluencerService],
  exports: [InfluencerService],
})
export class InfluencerModule {}