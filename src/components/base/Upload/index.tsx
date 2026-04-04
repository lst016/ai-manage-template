import { Upload, Image, message } from 'antd'
import type { GetProp, UploadFile, UploadProps } from 'antd'
import type { RcFile } from 'antd/es/upload/interface'
import { PlusOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import request from '@/request'
import { useTranslation } from '@/hooks/useTranslation'

interface BaseUploadProps {
  value?: string | string[]
  onChange?: (value: string | string[]) => void
  uploadUrl?: string
  attrs?: Partial<UploadProps> & { limit?: number }
}

/** 根据 limit 将 value 归一为 URL 数组：单图(limit<=1)只取第一个，多图用数组 */
function toFileList(v: string | string[] | undefined, limit: number): UploadFile[] {
  if (v == null) return []
  let arr: string[] = Array.isArray(v) ? v.filter(Boolean).map(String) : (typeof v === 'string' && v.trim() ? [v] : [])
  if (limit <= 1 && arr.length > 0) arr = [arr[0]]
  return arr.map((url, i) => {
    const s = String(url).trim()
    if (!s) return null
    return {
      uid: `url-${i}-${s.slice(-48)}`,
      name: s.split('/').pop() ?? `file-${i}`,
      status: 'done' as const,
      url: s,
      thumbUrl: s
    }
  }).filter(Boolean) as UploadFile[]
}


const DEFAULT_COL = { xs: 24, sm: 24, md: 12, lg: 8, xl: 8, xxl: 8 }

type FileType = Parameters<GetProp<UploadProps, 'beforeUpload'>>[0];

const getBase64 = (file: FileType): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
});

const uploadButton = (
  <button style={{ border: 0, background: 'none' }} type="button">
    <PlusOutlined />
  </button>
);

const defaultUploadUrl = import.meta.env.VITE_UPLOAD_URL ?? '/fileUpload/uploadKnowledgeMedia'

function BaseUpload({
  value,
  onChange,
  uploadUrl = defaultUploadUrl,
  attrs = {}
}: BaseUploadProps) {
  const limit = attrs.limit != null ? Math.max(1, Number(attrs.limit)) : 1
  const isSingle = limit <= 1
  const [fileList, setFileList] = useState<UploadFile[]>(() => toFileList(value, limit))
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewImage, setPreviewImage] = useState('')

  const valueKey = Array.isArray(value) ? value.join('\0') : (value ?? '')
  useEffect(() => {
    setFileList(toFileList(value, limit))
  }, [valueKey, limit])

  const uploadFailedText = useTranslation('upload.failed')

  const updateValue = (list: UploadFile[]) => {
    const urls = list.map((f) => f.url).filter(Boolean) as string[]
    if (urls.length === 0) {
      onChange?.(isSingle ? '' : [])
    } else if (isSingle) {
      onChange?.(urls[0] ?? '')
    } else {
      onChange?.(urls)
    }
  }

  const customRequest: UploadProps['customRequest'] = async ({ file, onSuccess, onError }) => {
    const f = file as RcFile
    try {
      const formData = new FormData()
      formData.append('file', f)
      const res = await request.post(uploadUrl, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      }) as { url?: string; name?: string }
      const url = res.url ?? ''
      if (!url) throw new Error('未返回 url')
      const newFile: UploadFile = {
        uid: f.uid ?? String(Date.now()),
        name: res.name ?? f.name,
        status: 'done',
        url,
        thumbUrl: url,
        originFileObj: f
      }
      setFileList((prev) => {
        const next = prev.filter((x) => x.uid !== f.uid && x.status === 'done')
        next.push(newFile)
        updateValue(next)
        return next
      })
      onSuccess?.(res)
    } catch (e) {
      setFileList((prev) => {
        const next = prev.filter((x) => x.uid !== f.uid)
        updateValue(next)
        return next
      })
      message.error(uploadFailedText)
      onError?.(e as Error)
    }
  }

  const handleRemove = (file: UploadFile) => {
    const next = fileList.filter((f) => f.uid !== file.uid)
    setFileList(next)
    updateValue(next)
  }

  const handlePreview = async (file: UploadFile) => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj as FileType);
    }

    setPreviewImage(file.url || (file.preview as string));
    setPreviewOpen(true);
  };

  return (
    <div>
      <Upload
        listType="picture-card"
        fileList={fileList}
        customRequest={customRequest}
        onRemove={handleRemove}
        onPreview={handlePreview}
        maxCount={limit}
        {...attrs}
      >
        {fileList.length >= limit ? null : attrs.children ?? uploadButton}
      </Upload>
      {previewImage && (
        <Image
          wrapperStyle={{ display: 'none' }}
          preview={{
            visible: previewOpen,
            onVisibleChange: (visible) => setPreviewOpen(visible),
            afterOpenChange: (visible) => !visible && setPreviewImage(''),
          }}
          src={previewImage}
        />
      )}
    </div>
  )
}

BaseUpload.defaultValue = ''
BaseUpload.initColSpan = () => DEFAULT_COL
export default BaseUpload
