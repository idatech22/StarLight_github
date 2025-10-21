import { PartialType } from '@nestjs/swagger';
import { CreateCrawlTaskDto } from './create-crawl-task.dto';

export class UpdateCrawlTaskDto extends PartialType(CreateCrawlTaskDto) {}