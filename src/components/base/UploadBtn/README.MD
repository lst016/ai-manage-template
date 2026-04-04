### !!!!!非常主要
图片上传返回值的处理要根据项目自定义的返回风格进行适配实现回显

### 默认上传地址
通过环境变量配置：`VITE_UPLOAD_URL`（路径，如 `/fileUpload/uploadKnowledgeMedia`），会与 `VITE_APP_API_BASE` 拼接为完整地址。未设置时默认 `/api/fileUpload/uploadKnowledgeMedia`。