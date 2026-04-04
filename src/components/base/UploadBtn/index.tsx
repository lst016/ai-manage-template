import { Upload, Button, message } from 'antd'
import type { UploadFile, UploadProps } from 'antd'
import type { RcFile } from 'antd/es/upload/interface'

type CustomRequestOptions = Parameters<NonNullable<UploadProps['customRequest']>>[0]
import { UploadOutlined } from '@ant-design/icons'
import { useState, useCallback } from 'react'
import request from '@/request'
import { useTranslation } from '@/hooks/useTranslation'

// ---- 类型 ----
interface BaseUploadBtnProps {
  value?: string | string[]
  onChange?: (value: string | string[]) => void
  /** 自定义上传接口地址，由 customRequest 请求 */
  uploadUrl?: string
  attrs?: Partial<UploadProps> & { limit?: number }
}

// ---- 工具 ----
function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const defaultUploadUrl = import.meta.env.VITE_UPLOAD_URL ?? '/fileUpload/uploadKnowledgeMedia'

// ---- 组件 ----
function BaseUploadBtn(props: BaseUploadBtnProps) {
  const { onChange, uploadUrl = defaultUploadUrl, attrs = {} } = props
  const limit = attrs.limit != null ? Math.max(1, Number(attrs.limit)) : 1
  const isSingle = limit <= 1
  const uploadFailedText = useTranslation('upload.failed')

  const [fileList, setFileList] = useState<UploadFile[]>(
    () => (attrs.defaultFileList as UploadFile[] | undefined) ?? []
  )

  const syncValue = useCallback(
    (list: UploadFile[]) => {
      const urls = list
        .map((f) => f.url as string)
        .filter(Boolean)
      if (urls.length === 0) {
        onChange?.(isSingle ? '' : [])
      } else if (isSingle) {
        onChange?.(urls[urls.length - 1] ?? '')
      } else {
        onChange?.(urls)
      }
    },
    [onChange, isSingle]
  )

  const handleRemove = useCallback(
    (file: UploadFile) => {
      setFileList((prev) => {
        const next = prev.filter((x) => x.uid !== file.uid)
        syncValue(next)
        return next
      })
    },
    [syncValue]
  )

  const customRequest: UploadProps['customRequest'] = useCallback(
    async (options: CustomRequestOptions) => {
      const { file, onSuccess, onError } = options
      const f = file as RcFile
      try {
        const formData = new FormData()
        formData.append('file', f)
        /** request 响应拦截器已解包，res 即为接口 data 层 { url?, name? } */
        const res = (await request.post(uploadUrl, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })) as { url?: string; name?: string }
        const url = res?.url
        if (!url) throw new Error('未返回 url')
        const name = res?.name ?? (f as File).name
        const doneFile: UploadFile = {
          uid: f.uid,
          name,
          status: 'done',
          size: (f as File).size,
          url,
          originFileObj: f
        }
        setFileList((prev) => {
          const next = prev
            .filter((x) => x.uid !== f.uid && x.status === 'done')
            .concat(doneFile)
            .slice(-limit)
          syncValue(next)
          return next
        })
        onSuccess?.({ url, name }, res as unknown as XMLHttpRequest)
      } catch (e) {
        setFileList((prev) => {
          const next = prev.filter((x) => x.uid !== f.uid)
          syncValue(next)
          return next
        })
        message.error(uploadFailedText)
        onError?.(e as Error)
      }
    },
    [uploadUrl, limit, syncValue, uploadFailedText]
  )

  const uploadProps: UploadProps = {
    ...(attrs as Partial<UploadProps>),
    fileList,
    onRemove: handleRemove,
    customRequest,
    maxCount: limit,
    showUploadList: {
      showRemoveIcon: true,
      showDownloadIcon: true,
      extra: (file) => (
        <span style={{ color: '#999', marginLeft: 4 }}>
          ({formatSize((file as UploadFile).size ?? 0)})
        </span>
      ),
      ...(attrs.showUploadList && typeof attrs.showUploadList === 'object'
        ? attrs.showUploadList
        : {})
    }
  }

  return (
    <Upload {...uploadProps}>
      {attrs.children ?? <Button icon={<UploadOutlined />}>上传</Button>}
    </Upload>
  )
}

BaseUploadBtn.defaultValue = ''
BaseUploadBtn.initColSpan = () => ({ xs: 24, sm: 24, md: 12, lg: 8, xl: 8, xxl: 8 })
export default BaseUploadBtn
