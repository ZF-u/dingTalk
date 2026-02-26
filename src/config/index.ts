import { config } from 'dotenv'
import { z } from 'zod'

config()

const envSchema = z.object({
  // 钉钉自定义机器人 Webhook URL (必填)
  DINGTALK_WEBHOOK_URL: z
    .string()
    .url('请填写有效的钉钉 Webhook URL'),

  // 钉钉加签密钥 (可选，以 SEC 开头)
  DINGTALK_SECRET: z
    .string()
    .optional()
    .default(''),

  // Cron 表达式，默认每天早上 9:00
  CRON_SCHEDULE: z
    .string()
    .optional()
    .default('0 9 * * *'),
})

function loadConfig() {
  const result = envSchema.safeParse(process.env)

  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n')

    throw new Error(`环境变量校验失败:\n${formatted}\n\n请复制 .env.example 为 .env 并填写配置`)
  }

  return Object.freeze(result.data)
}

export const appConfig = loadConfig()
