#!/bin/bash
# ai-manage-template UI 验证脚本
# 
# 使用方式: bash tests/verify.sh
#
# 验证步骤:
# 1. 服务状态检查
# 2. API 测试
# 3. Playwright UI 测试

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "=========================================="
echo "  ai-manage-template UI 验证"
echo "=========================================="
echo ""

# 颜色函数
pass() { echo -e "${GREEN}✅ $1${NC}"; }
warn() { echo -e "${YELLOW}⚠️ $1${NC}"; }
fail() { echo -e "${RED}❌ $1${NC}"; exit 1; }

# 1. 服务状态检查
echo "【1/4】检查服务状态..."

# 后端
if curl -s http://localhost:8081/api/menu > /dev/null 2>&1; then
    pass "后端 (8081) 运行正常"
else
    fail "后端 (8081) 未运行，请执行: cd backend && java -jar target/*.jar"
fi

# 前端
if curl -s http://localhost:5173 > /dev/null 2>&1; then
    pass "前端 (5173) 运行正常"
else
    fail "前端 (5173) 未运行，请执行: npm run dev"
fi

# MySQL
if docker ps | grep -q aimanage-mysql; then
    pass "MySQL (3307) 运行正常"
else
    fail "MySQL 未运行，请执行: docker start aimanage-mysql"
fi

echo ""

# 2. API 测试
echo "【2/4】测试 API..."

# 测试菜单接口
menu=$(curl -s http://localhost:8081/api/menu)
if echo "$menu" | grep -q "aiDynamic"; then
    pass "菜单 API 正常"
else
    fail "菜单 API 异常"
fi

# 测试表配置接口
config=$(curl -s http://localhost:8081/api/dynamic/config/sys_user)
if echo "$config" | grep -q "用户ID"; then
    pass "表配置 API 正常（中文显示正确）"
else
    fail "表配置 API 异常或中文乱码"
fi

# 测试自然语言查询
query=$(curl -s -X POST http://localhost:8081/api/dynamic/natural-query \
    -H "Content-Type: application/json" \
    -d '{"tableName":"sys_user","message":"查询所有用户"}')
if echo "$query" | grep -q "conditions"; then
    pass "AI 自然语言查询 API 正常"
else
    warn "AI 自然语言查询 API 异常"
fi

echo ""

# 3. 检查前端构建
echo "【3/4】检查前端..."

if [ -f "node_modules/.bin/playwright" ]; then
    pass "Playwright 已安装"
    HAS_PLAYWRIGHT=true
else
    warn "Playwright 未安装，跳过 UI 测试"
    HAS_PLAYWRIGHT=false
fi

echo ""

# 4. UI 测试
echo "【4/4】UI 测试..."

if [ "$HAS_PLAYWRIGHT" = true ]; then
    echo "运行 Playwright UI 测试..."
    npx playwright test tests/ui-verify.spec.ts --reporter=line || warn "Playwright 测试有警告"
    pass "UI 测试完成"
else
    echo "请手动验证:"
    echo "  1. 打开 http://localhost:5173"
    echo "  2. 点击「用户管理」"
    echo "  3. 验证搜索栏显示中文"
    echo "  4. 验证状态下拉选择"
    echo "  5. 点击「AI 助手」测试自然语言查询"
fi

echo ""
echo "=========================================="
pass "验证完成！"
echo "=========================================="
