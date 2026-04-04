import '@wangeditor/editor/dist/css/style.css'
import { Editor, Toolbar } from '@wangeditor/editor-for-react'
import { IDomEditor, IEditorConfig, IToolbarConfig } from '@wangeditor/editor'
import { useEffect, useState } from 'react'
import request from '@/request'


const DEFAULT_IMAGE_UPLOAD_URL =
  import.meta.env.VITE_UPLOAD_URL ?? '/fileUpload/uploadKnowledgeMedia'
const DEFAULT_VIDEO_UPLOAD_URL =
  import.meta.env.VITE_VIDEO_UPLOAD_URL ?? import.meta.env.VITE_UPLOAD_URL ?? '/fileUpload/uploadKnowledgeMedia'

interface BaseRichTextEditorProps {
    value?: string
    onChange?: (value: string) => void
    /** 图片上传接口地址，不传则使用默认路径 */
    imageUploadUrl?: string
    /** 视频上传接口地址，不传则使用默认路径 */
    videoUploadUrl?: string
    attrs?: {
        toolbarConfig?: Partial<IToolbarConfig>
        editorConfig?: Partial<IEditorConfig>
    }
}

type InsertFnType = (url: string, alt: string, href: string) => void

// 根据自己项目的接口进行修改
function createUploadHandler(uploadUrl: string) {
    return async (file: File, insertFn: InsertFnType) => {
        try {
            const formData = new FormData()
            formData.append('file', file)
            const res = await request.post(uploadUrl, formData) as { url?: string; name?: string }
            const url = res?.url ?? ''
            if (!url) return
            insertFn(url, file.name ?? '', url)
        } catch (e) {
            console.error('upload failed', e)
        }
    }
}

function BaseRichTextEditor({
    value = '',
    onChange,
    imageUploadUrl = DEFAULT_IMAGE_UPLOAD_URL,
    videoUploadUrl = DEFAULT_VIDEO_UPLOAD_URL,
    attrs
}: BaseRichTextEditorProps) {
    const [editor, setEditor] = useState<IDomEditor | null>(null)

    const toolbarConfig: Partial<IToolbarConfig> = attrs?.toolbarConfig ?? {}
    const editorConfig: Partial<IEditorConfig> = attrs?.editorConfig ?? { placeholder: '' }

    if (!editorConfig.MENU_CONF) editorConfig.MENU_CONF = {}
    editorConfig.MENU_CONF['uploadImage'] = { customUpload: createUploadHandler(imageUploadUrl) }
    editorConfig.MENU_CONF['uploadVideo'] = { customUpload: createUploadHandler(videoUploadUrl) }


    useEffect(() => {
        return () => {
            if (editor == null) return
            editor.destroy()
            setEditor(null)
        }
    }, [editor])

    return (
        <>
            <div style={{ border: '1px solid #ccc', zIndex: 100 }}>
                <Toolbar
                    editor={editor}
                    defaultConfig={toolbarConfig}
                    mode="default"
                    style={{ borderBottom: '1px solid #ccc' }}
                />
                <Editor
                    defaultConfig={editorConfig}
                    value={value ?? ''}
                    onCreated={setEditor}
                    onChange={(editorInstance) => {
                        const nextHtml = editorInstance.getHtml()
                        onChange?.(nextHtml)
                    }}
                    mode="default"
                    style={{ height: '500px', overflowY: 'hidden' }}
                />
            </div>
        </>
    )
}

BaseRichTextEditor.defaultValue = ''
BaseRichTextEditor.initColSpan = () => ({ xs: 24, sm: 24, md: 12, lg: 8, xl: 8, xxl: 8 })
export default BaseRichTextEditor