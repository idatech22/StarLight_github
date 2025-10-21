import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('raw_ingest')
export class RawIngest {
  @PrimaryGeneratedColumn('uuid')
  ingest_id: string;

  @Column({ type: 'text' })
  source_type: string;

  @Column({ type: 'text' })
  source_platform: string;

  @Column({ type: 'text' })
  platform_item_id: string;

  @Column({ type: 'json' })
  raw_payload: any;

  @Column({ type: 'varchar', nullable: true })
  data_hash: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', nullable: true })
  ingested_at: Date;

  @Column({ type: 'boolean', default: false, nullable: true })
  parsed: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  // 注意：数据库中没有updated_at字段，所以移除它
}