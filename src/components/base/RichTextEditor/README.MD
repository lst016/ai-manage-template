### !!!!!非常主要
图片上传返回值的处理要根据项目自定义的返回风格进行适配实现回显

### 默认上传地址
- 图片：环境变量 `VITE_UPLOAD_URL`（路径，如 `/fileUpload/uploadKnowledgeMedia`），未设置时默认同上。
- 视频：环境变量 `VITE_VIDEO_UPLOAD_URL`，未设置时使用 `VITE_UPLOAD_URL`。