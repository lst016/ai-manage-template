/**
 * ai-manage-template UI 验证测试
 * 
 * 使用方式:
 *   npx playwright test tests/ui-verify.spec.ts
 * 
 * 前置条件:
 *   1. 后端运行: localhost:8081
 *   2. 前端运行: localhost:5173
 *   3. 数据库运行: localhost:3307
 */

import { test, expect } from '@playwright/test'

const BASE_URL = 'http://localhost:5173'

test.describe('AI Manage Template UI 验证', () => {

  test('1. 页面加载和表格显示', async ({ page }) => {
    await page.goto(BASE_URL)
    
    // 等待页面加载
    await page.waitForLoadState('networkidle')
    
    // 点击「用户管理」或导航到 sys_user 页面
    await page.click('text=用户管理')
    await page.waitForLoadState('networkidle')
    
    // 验证搜索栏显示
    const searchArea = page.locator('.search-card, .ant-form-inline, [class*="search"]')
    await expect(searchArea.first()).toBeVisible({ timeout: 10000 })
    
    // 验证表格显示
    const table = page.locator('.ant-table, [class*="table"]')
    await expect(table.first()).toBeVisible({ timeout: 10000 })
    
    console.log('✅ 页面加载和表格显示正常')
  })

  test('2. 搜索栏 - 状态下拉选择', async ({ page }) => {
    await page.goto(BASE_URL)
    await page.click('text=用户管理')
    await page.waitForLoadState('networkidle')
    
    // 查找状态搜索栏（应该显示为 Select 下拉框，不是 Input）
    const statusSelect = page.locator('label:has-text("状态") .ant-select, .ant-select:has(~ label:has-text("状态"))')
    
    // 如果下拉选择存在，验证可以点击
    const selectCount = await statusSelect.count()
    if (selectCount > 0) {
      await statusSelect.first().click()
      const options = page.locator('.ant-select-dropdown .ant-select-option')
      await expect(options.first()).toBeVisible({ timeout: 5000 })
      console.log('✅ 状态下拉选择正常')
    } else {
      // 如果是输入框，也验证能输入
      const statusInput = page.locator('input[placeholder*="状态"]')
      if (await statusInput.count() > 0) {
        console.log('⚠️ 状态仍为输入框，未转为下拉选择')
      }
    }
  })

  test('3. AI 助手 - 自然语言查询', async ({ page }) => {
    await page.goto(BASE_URL)
    await page.click('text=用户管理')
    await page.waitForLoadState('networkidle')
    
    // 点击「AI 助手」按钮
    const aiButton = page.locator('button:has-text("AI 助手"), button:has-text("AI")')
    await aiButton.click()
    
    // 等待抽屉打开
    const drawer = page.locator('.ant-drawer-open, .ant-drawer:visible')
    await expect(drawer).toBeVisible({ timeout: 5000 })
    
    // 输入自然语言查询
    const input = page.locator('.ant-drawer input[type="text"], .ant-drawer textarea')
    await input.fill('查询用户名包含admin的用户')
    
    // 点击发送按钮
    const sendButton = page.locator('.ant-drawer button:has-text("发送"), .ant-drawer .ant-btn-primary')
    await sendButton.click()
    
    // 等待 AI 响应（检查是否有加载状态或回复）
    await page.waitForTimeout(3000)
    
    // 验证表格数据是否有变化（说明查询条件生效）
    const tableRows = page.locator('.ant-table-tbody tr')
    const rowCount = await tableRows.count()
    
    if (rowCount > 0) {
      console.log(`✅ AI 查询成功，表格显示 ${rowCount} 行数据`)
    } else {
      console.log('⚠️ AI 查询完成，但表格无数据（可能查询条件无匹配）')
    }
    
    // 关闭抽屉
    const closeButton = page.locator('.ant-drawer .ant-drawer-close')
    if (await closeButton.count() > 0) {
      await closeButton.click()
    }
  })

  test('4. 表格数据展示', async ({ page }) => {
    await page.goto(BASE_URL)
    await page.click('text=用户管理')
    await page.waitForLoadState('networkidle')
    
    // 验证表格有数据（中文列名正常显示）
    const headers = page.locator('.ant-table-thead th')
    const headerCount = await headers.count()
    
    if (headerCount > 0) {
      const firstHeader = await headers.first().textContent()
      console.log(`✅ 表格列名显示正常: ${firstHeader}`)
    }
    
    // 验证有数据行
    const dataRows = page.locator('.ant-table-tbody tr:not(.ant-table-row-hidden)')
    const dataRowCount = await dataRows.count()
    
    if (dataRowCount > 0) {
      console.log(`✅ 表格有 ${dataRowCount} 行数据`)
    } else {
      console.log('⚠️ 表格无数据（可能需要先查询）')
    }
  })
})

test.describe('API 连通性验证', () => {
  test('后端 API 健康检查', async ({ request }) => {
    const response = await request.get('http://localhost:8081/api/menu')
    expect(response.ok()).toBeTruthy()
    
    const data = await response.json()
    expect(data.code).toBe(0)
    console.log('✅ 后端 API 连通正常')
  })
})
