import { PartialType } from '@nestjs/swagger';
import { CreateInfluencerCurrentDto } from './create-influencer-current.dto';

export class UpdateInfluencerCurrentDto extends PartialType(CreateInfluencerCurrentDto) {}