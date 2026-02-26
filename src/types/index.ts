export interface TextMessage {
  readonly msgtype: 'text'
  readonly text: {
    readonly content: string
  }
  readonly at?: {
    readonly atMobiles?: readonly string[]
    readonly atUserIds?: readonly string[]
    readonly isAtAll?: boolean
  }
}

export interface MarkdownMessage {
  readonly msgtype: 'markdown'
  readonly markdown: {
    readonly title: string
    readonly text: string
  }
  readonly at?: {
    readonly atMobiles?: readonly string[]
    readonly atUserIds?: readonly string[]
    readonly isAtAll?: boolean
  }
}

export interface LinkMessage {
  readonly msgtype: 'link'
  readonly link: {
    readonly title: string
    readonly text: string
    readonly messageUrl: string
    readonly picUrl?: string
  }
}

export type DingTalkMessage = TextMessage | MarkdownMessage | LinkMessage

export interface DingTalkResponse {
  readonly errcode: number
  readonly errmsg: string
}

export interface ScheduledTask {
  readonly name: string
  readonly cron: string
  readonly message: () => DingTalkMessage
}
