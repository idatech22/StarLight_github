import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from '../app.module';
import { InfluencerSeedService } from '../database/seeds/influencer-seed.service';

async function bootstrap() {
  const logger = new Logger('SeedScript');
  
  try {
    // 创建应用实例
    const app = await NestFactory.createApplicationContext(AppModule);
    
    // 获取种子服务
    const seedService = app.get(InfluencerSeedService);
    
    // 解析命令行参数
    const args = process.argv.slice(2);
    const action = args[0] || 'all';
    
    // 解析选项
    const options = {
      count: parseInt(args.find(arg => arg.startsWith('--count='))?.split('=')[1] || '1000'),
      taskCount: parseInt(args.find(arg => arg.startsWith('--task-count='))?.split('=')[1] || '50'),
      clearExisting: !args.includes('--no-clear')
    };
    
    logger.log(`执行操作: ${action}`);
    logger.log(`选项: ${JSON.stringify(options)}`);
    
    switch (action) {
      case 'all':
        await seedService.seedAll({
          influencerCount: options.count,
          taskCount: options.taskCount,
          clearExisting: options.clearExisting
        });
        break;
        
      case 'influencers':
        await seedService.seedInfluencers(options.count);
        break;
        
      case 'tasks':
        await seedService.seedCrawlTasks(options.taskCount);
        break;
        
      case 'clear':
        await seedService.clearData();
        break;
        
      case 'stats':
        const stats = await seedService.getDataStats();
        console.log('\n=== 数据统计信息 ===');
        console.log(`达人总数: ${stats.influencerCount}`);
        console.log(`任务总数: ${stats.taskCount}`);
        
        console.log('\n平台分布:');
        stats.platformStats.forEach(stat => {
          console.log(`  ${stat.platform || '未知'}: ${stat.count}`);
        });
        
        console.log('\n任务状态分布:');
        stats.statusStats.forEach(stat => {
          console.log(`  ${stat.status}: ${stat.count}`);
        });
        console.log('==================\n');
        break;
        
      case 'update':
        await seedService.updateRandomInfluencers(options.count);
        break;
        
      default:
        logger.error(`未知操作: ${action}`);
        showHelp();
        process.exit(1);
    }
    
    logger.log('操作完成');
    await app.close();
    
  } catch (error) {
    logger.error('脚本执行失败:', error);
    process.exit(1);
  }
}

function showHelp() {
  console.log(`
使用方法:
  npm run seed:data [action] [options]

操作:
  all         执行完整数据种植 (默认)
  influencers 只生成达人数据
  tasks       只生成任务数据
  clear       清空所有数据
  stats       显示数据统计
  update      更新现有数据

选项:
  --count=<number>           生成达人数据的数量 (默认: 1000)
  --task-count=<number>      生成任务数据的数量 (默认: 50)
  --no-clear                 不清空现有数据

示例:
  npm run seed:data                                    # 执行完整数据种植
  npm run seed:data influencers --count=500            # 生成500条达人数据
  npm run seed:data tasks --task-count=20              # 生成20条任务数据
  npm run seed:data all --count=2000 --task-count=100  # 生成2000条达人和100条任务数据
  npm run seed:data clear                              # 清空所有数据
  npm run seed:data stats                              # 显示统计信息
  npm run seed:data update --count=50                  # 更新50条数据
  `);
}

// 如果直接运行此脚本
if (require.main === module) {
  bootstrap();
}