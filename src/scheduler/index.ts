import cron from 'node-cron'
import type { ScheduledTask } from '../types/index.js'
import { sendMessage } from '../services/dingtalk.js'

const activeTasks: Map<string, cron.ScheduledTask> = new Map()

export function registerTask(task: ScheduledTask): void {
  if (!cron.validate(task.cron)) {
    throw new Error(`无效的 Cron 表达式: ${task.cron}`)
  }

  if (activeTasks.has(task.name)) {
    throw new Error(`任务 "${task.name}" 已存在`)
  }

  const cronTask = cron.schedule(task.cron, async () => {
    const timestamp = new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
    process.stdout.write(`[${timestamp}] 执行定时任务: ${task.name}\n`)

    try {
      const message = task.message()
      const result = await sendMessage(message)
      process.stdout.write(`[${timestamp}] 任务 "${task.name}" 发送成功: ${result.errmsg}\n`)
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error)
      process.stderr.write(`[${timestamp}] 任务 "${task.name}" 发送失败: ${errMsg}\n`)
    }
  })

  activeTasks.set(task.name, cronTask)
  process.stdout.write(`已注册定时任务: "${task.name}" [${task.cron}]\n`)
}

export function stopTask(name: string): void {
  const task = activeTasks.get(name)
  if (task) {
    task.stop()
    activeTasks.delete(name)
    process.stdout.write(`已停止定时任务: "${name}"\n`)
  }
}

export function stopAllTasks(): void {
  for (const [name, task] of activeTasks) {
    task.stop()
    process.stdout.write(`已停止定时任务: "${name}"\n`)
  }
  activeTasks.clear()
}

export function listTasks(): readonly string[] {
  return [...activeTasks.keys()]
}
