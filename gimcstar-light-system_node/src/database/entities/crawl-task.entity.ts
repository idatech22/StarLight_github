import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum TaskStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  PAUSED = 'paused',
}

export enum TaskType {
  INFLUENCER_CRAWL = 'influencer_crawl',
  DATA_SYNC = 'data_sync',
  BATCH_UPDATE = 'batch_update',
  CLEANUP = 'cleanup',
}

export enum TaskPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

@Entity('crawl_tasks')
@Index(['status'])
@Index(['task_type'])
@Index(['priority'])
@Index(['created_at'])
export class CrawlTask {
  @PrimaryGeneratedColumn('uuid')
  task_id: string;

  @Column({ type: 'varchar', length: 200, comment: '任务名称' })
  task_name: string;

  @Column({
    type: 'enum',
    enum: TaskType,
    comment: '任务类型',
  })
  task_type: TaskType;

  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.PENDING,
    comment: '任务状态',
  })
  status: TaskStatus;

  @Column({
    type: 'enum',
    enum: TaskPriority,
    default: TaskPriority.NORMAL,
    comment: '任务优先级',
  })
  priority: TaskPriority;

  @Column({ type: 'text', nullable: true, comment: '任务描述' })
  description: string;

  @Column({ type: 'json', nullable: true, comment: '任务配置参数' })
  config: any;

  @Column({ type: 'json', nullable: true, comment: '任务进度信息' })
  progress: any;

  @Column({ type: 'json', nullable: true, comment: '任务结果' })
  result: any;

  @Column({ type: 'text', nullable: true, comment: '错误信息' })
  error_message?: string;

  @Column({ type: 'varchar', length: 100, nullable: true, comment: '执行者' })
  executor: string;

  @Column({ type: 'timestamp', nullable: true, comment: '开始时间' })
  started_at: Date;

  @Column({ type: 'timestamp', nullable: true, comment: '完成时间' })
  completed_at: Date;

  @Column({ type: 'timestamp', nullable: true, comment: '预期完成时间' })
  expected_completion_at: Date;

  @Column({ type: 'integer', default: 0, comment: '重试次数' })
  retry_count: number;

  @Column({ type: 'integer', default: 3, comment: '最大重试次数' })
  max_retries: number;

  @Column({ type: 'timestamp', nullable: true, comment: '下次重试时间' })
  next_retry_at: Date;

  @Column({ type: 'varchar', length: 100, nullable: true, comment: '创建者' })
  created_by: string;

  @CreateDateColumn({ type: 'timestamp', comment: '创建时间' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp', comment: '更新时间' })
  updated_at: Date;
}