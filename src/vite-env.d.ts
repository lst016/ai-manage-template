/// <reference types="vite/client" />

interface Window {
  __USE_EN__?: boolean;
}

interface ImportMetaEnv {
  readonly VITE_APP_ENV: 'dev' | 'test' | 'prod'
  readonly VITE_APP_API_BASE: string
  /** 上传接口路径（可与 API_BASE 拼接），如 /fileUpload/uploadKnowledgeMedia；图片上传组件、富文本图片均使用 */
  readonly VITE_UPLOAD_URL?: string
  /** 富文本视频上传接口路径，不设则使用 VITE_UPLOAD_URL */
  readonly VITE_VIDEO_UPLOAD_URL?: string
  readonly VITE_CLIENT_ID: string
  readonly VITE_WOO_BASE_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
