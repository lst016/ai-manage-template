# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests/ui-verify.spec.ts >> API 连通性验证 >> 后端 API 健康检查
- Location: tests/ui-verify.spec.ts:124:3

# Error details

```
Error: apiRequestContext.get: connect ECONNREFUSED ::1:8081
Call log:
  - → GET http://localhost:8081/api/menu
    - user-agent: Playwright/1.59.1 (arm64; macOS 26.3) node/22.10
    - accept: */*
    - accept-encoding: gzip,deflate,br

```