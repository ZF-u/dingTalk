import crypto from 'node:crypto'
import type { DingTalkMessage, DingTalkResponse } from '../types/index.js'
import { appConfig } from '../config/index.js'

function generateSign(secret: string, timestamp: number): string {
  const stringToSign = `${timestamp}\n${secret}`
  const hmac = crypto.createHmac('sha256', secret)
  hmac.update(stringToSign)
  return encodeURIComponent(hmac.digest('base64'))
}

function buildWebhookUrl(): string {
  const { DINGTALK_WEBHOOK_URL, DINGTALK_SECRET } = appConfig
  const baseUrl = DINGTALK_WEBHOOK_URL

  if (!DINGTALK_SECRET) {
    return baseUrl
  }

  const timestamp = Date.now()
  const sign = generateSign(DINGTALK_SECRET, timestamp)

  const separator = baseUrl.includes('?') ? '&' : '?'
  return `${baseUrl}${separator}timestamp=${timestamp}&sign=${sign}`
}

export async function sendMessage(message: DingTalkMessage): Promise<DingTalkResponse> {
  const url = buildWebhookUrl()

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(message),
  })

  if (!response.ok) {
    throw new Error(`HTTP 请求失败: ${response.status} ${response.statusText}`)
  }

  const result = (await response.json()) as DingTalkResponse

  if (result.errcode !== 0) {
    throw new Error(`钉钉 API 错误: [${result.errcode}] ${result.errmsg}`)
  }

  return result
}

export function createTextMessage(content: string): DingTalkMessage {
  return {
    msgtype: 'text',
    text: { content },
  }
}

export function createMarkdownMessage(title: string, text: string): DingTalkMessage {
  return {
    msgtype: 'markdown',
    markdown: { title, text },
  }
}
