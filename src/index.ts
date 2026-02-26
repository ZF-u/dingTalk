import { appConfig } from './config/index.js'
import { sendMessage, createTextMessage, createMarkdownMessage } from './services/dingtalk.js'
import { registerTask, stopAllTasks } from './scheduler/index.js'

async function testSendNow(): Promise<void> {
  process.stdout.write('--- 立即发送测试消息 ---\n')

  const message = createTextMessage('钉钉机器人测试消息: 连接成功!')

  try {
    const result = await sendMessage(message)
    process.stdout.write(`发送成功: ${result.errmsg}\n`)
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error)
    process.stderr.write(`发送失败: ${errMsg}\n`)
  }
}

function startScheduledTasks(): void {
  process.stdout.write('--- 启动定时任务 ---\n')

  // 示例 1: 使用 .env 中配置的 cron 表达式
  registerTask({
    name: '每日提醒',
    cron: appConfig.CRON_SCHEDULE,
    message: () => {
      const now = new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
      return createTextMessage(`[定时提醒] ${now} - 这是一条定时推送消息`)
    },
  })

  // 示例 2: 每分钟发送一次 (仅用于测试，验证通过后请注释掉)
  registerTask({
    name: '测试-每分钟',
    cron: '*/1 * * * *',
    message: () =>
      createMarkdownMessage(
        '测试消息',
        `### 定时推送测试\n\n- **时间**: ${new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}\n- **状态**: 正常运行中`,
      ),
  })

  process.stdout.write('\n定时任务已启动，按 Ctrl+C 退出\n')
}

function setupGracefulShutdown(): void {
  const shutdown = () => {
    process.stdout.write('\n正在停止所有定时任务...\n')
    stopAllTasks()
    process.exit(0)
  }

  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

async function main(): Promise<void> {
  process.stdout.write('=== 钉钉消息推送服务 ===\n\n')

  // 启动时先发送一条测试消息验证连接
  await testSendNow()

  process.stdout.write('\n')

  // 启动定时任务
  startScheduledTasks()

  // 优雅退出
  setupGracefulShutdown()
}

main().catch((error) => {
  process.stderr.write(`启动失败: ${error instanceof Error ? error.message : String(error)}\n`)
  process.exit(1)
})
