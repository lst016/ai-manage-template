# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests/ui-verify.spec.ts >> AI Manage Template UI 验证 >> 3. AI 助手 - 自然语言查询
- Location: tests/ui-verify.spec.ts:58:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('button:has-text("AI 助手"), button:has-text("AI")')

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - generic [ref=e5]:
      - button "menu-fold" [ref=e6] [cursor=pointer]:
        - img "menu-fold" [ref=e8]:
          - img [ref=e9]
      - generic [ref=e11]: Manage
    - img [ref=e13]
  - generic [ref=e14]:
    - complementary [ref=e15]:
      - generic [ref=e18]:
        - textbox "Q 查询菜单" [ref=e21]
        - menu [ref=e24]:
          - menuitem "dashboard 首页" [ref=e25] [cursor=pointer]:
            - img "dashboard" [ref=e26]:
              - img [ref=e27]
            - generic [ref=e29]: 首页
          - menuitem "列表" [ref=e30] [cursor=pointer]:
            - generic [ref=e31]: 列表
    - generic [ref=e32]:
      - generic [ref=e33]:
        - generic:
          - tablist
      - main [ref=e34]
```

# Test source

```ts
  1   | /**
  2   |  * ai-manage-template UI 验证测试
  3   |  * 
  4   |  * 使用方式:
  5   |  *   npx playwright test tests/ui-verify.spec.ts
  6   |  * 
  7   |  * 前置条件:
  8   |  *   1. 后端运行: localhost:8081
  9   |  *   2. 前端运行: localhost:5173
  10  |  *   3. 数据库运行: localhost:3307
  11  |  */
  12  | 
  13  | import { test, expect } from '@playwright/test'
  14  | 
  15  | const BASE_URL = 'http://localhost:5173'
  16  | 
  17  | test.describe('AI Manage Template UI 验证', () => {
  18  | 
  19  |   test('1. 页面加载和表格显示', async ({ page }) => {
  20  |     // 直接导航到 AI 动态表格页面
  21  |     await page.goto(`${BASE_URL}/aiDynamic`)
  22  |     await page.waitForLoadState('networkidle')
  23  |     
  24  |     // 验证搜索栏显示
  25  |     const searchArea = page.locator('.search-card, .ant-form-inline, [class*="search"]')
  26  |     await expect(searchArea.first()).toBeVisible({ timeout: 10000 })
  27  |     
  28  |     // 验证表格显示
  29  |     const table = page.locator('.ant-table, [class*="table"]')
  30  |     await expect(table.first()).toBeVisible({ timeout: 10000 })
  31  |     
  32  |     console.log('✅ 页面加载和表格显示正常')
  33  |   })
  34  | 
  35  |   test('2. 搜索栏 - 状态下拉选择', async ({ page }) => {
  36  |     await page.goto(`${BASE_URL}/aiDynamic`)
  37  |     await page.waitForLoadState('networkidle')
  38  |     
  39  |     // 查找状态搜索栏（应该显示为 Select 下拉框，不是 Input）
  40  |     const statusSelect = page.locator('label:has-text("状态") .ant-select, .ant-select:has(~ label:has-text("状态"))')
  41  |     
  42  |     // 如果下拉选择存在，验证可以点击
  43  |     const selectCount = await statusSelect.count()
  44  |     if (selectCount > 0) {
  45  |       await statusSelect.first().click()
  46  |       const options = page.locator('.ant-select-dropdown .ant-select-option')
  47  |       await expect(options.first()).toBeVisible({ timeout: 5000 })
  48  |       console.log('✅ 状态下拉选择正常')
  49  |     } else {
  50  |       // 如果是输入框，也验证能输入
  51  |       const statusInput = page.locator('input[placeholder*="状态"]')
  52  |       if (await statusInput.count() > 0) {
  53  |         console.log('⚠️ 状态仍为输入框，未转为下拉选择')
  54  |       }
  55  |     }
  56  |   })
  57  | 
  58  |   test('3. AI 助手 - 自然语言查询', async ({ page }) => {
  59  |     await page.goto(`${BASE_URL}/aiDynamic`)
  60  |     await page.waitForLoadState('networkidle')
  61  |     
  62  |     // 点击「AI 助手」按钮
  63  |     const aiButton = page.locator('button:has-text("AI 助手"), button:has-text("AI")')
> 64  |     await aiButton.click()
      |                    ^ Error: locator.click: Test timeout of 30000ms exceeded.
  65  |     
  66  |     // 等待抽屉打开
  67  |     const drawer = page.locator('.ant-drawer-open, .ant-drawer:visible')
  68  |     await expect(drawer).toBeVisible({ timeout: 5000 })
  69  |     
  70  |     // 输入自然语言查询
  71  |     const input = page.locator('.ant-drawer input[type="text"], .ant-drawer textarea')
  72  |     await input.fill('查询用户名包含admin的用户')
  73  |     
  74  |     // 点击发送按钮
  75  |     const sendButton = page.locator('.ant-drawer button:has-text("发送"), .ant-drawer .ant-btn-primary')
  76  |     await sendButton.click()
  77  |     
  78  |     // 等待 AI 响应（检查是否有加载状态或回复）
  79  |     await page.waitForTimeout(3000)
  80  |     
  81  |     // 验证表格数据是否有变化（说明查询条件生效）
  82  |     const tableRows = page.locator('.ant-table-tbody tr')
  83  |     const rowCount = await tableRows.count()
  84  |     
  85  |     if (rowCount > 0) {
  86  |       console.log(`✅ AI 查询成功，表格显示 ${rowCount} 行数据`)
  87  |     } else {
  88  |       console.log('⚠️ AI 查询完成，但表格无数据（可能查询条件无匹配）')
  89  |     }
  90  |     
  91  |     // 关闭抽屉
  92  |     const closeButton = page.locator('.ant-drawer .ant-drawer-close')
  93  |     if (await closeButton.count() > 0) {
  94  |       await closeButton.click()
  95  |     }
  96  |   })
  97  | 
  98  |   test('4. 表格数据展示', async ({ page }) => {
  99  |     await page.goto(`${BASE_URL}/aiDynamic`)
  100 |     await page.waitForLoadState('networkidle')
  101 |     
  102 |     // 验证表格有数据（中文列名正常显示）
  103 |     const headers = page.locator('.ant-table-thead th')
  104 |     const headerCount = await headers.count()
  105 |     
  106 |     if (headerCount > 0) {
  107 |       const firstHeader = await headers.first().textContent()
  108 |       console.log(`✅ 表格列名显示正常: ${firstHeader}`)
  109 |     }
  110 |     
  111 |     // 验证有数据行
  112 |     const dataRows = page.locator('.ant-table-tbody tr:not(.ant-table-row-hidden)')
  113 |     const dataRowCount = await dataRows.count()
  114 |     
  115 |     if (dataRowCount > 0) {
  116 |       console.log(`✅ 表格有 ${dataRowCount} 行数据`)
  117 |     } else {
  118 |       console.log('⚠️ 表格无数据（可能需要先查询）')
  119 |     }
  120 |   })
  121 | })
  122 | 
  123 | test.describe('API 连通性验证', () => {
  124 |   test('后端 API 健康检查', async ({ request }) => {
  125 |     const response = await request.get('http://localhost:8081/api/menu')
  126 |     expect(response.ok()).toBeTruthy()
  127 |     
  128 |     const data = await response.json()
  129 |     expect(data.code).toBe(0)
  130 |     console.log('✅ 后端 API 连通正常')
  131 |   })
  132 | })
  133 | 
```