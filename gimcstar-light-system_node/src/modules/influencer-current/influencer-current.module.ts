import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InfluencerCurrentService } from './influencer-current.service';
import { InfluencerCurrentController } from './influencer-current.controller';
import { InfluencerCurrent } from '../../database/entities/influencer-current.entity';
import { SourceAccount } from '../../database/entities/source-account.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([InfluencerCurrent, SourceAccount], 'postgres'),
  ],
  controllers: [InfluencerCurrentController],
  providers: [InfluencerCurrentService],
  exports: [InfluencerCurrentService],
})
export class InfluencerCurrentModule {}