import React from 'react'
import { Input, Form, Row, Col, Button } from 'antd'
import { SearchOutlined, ClearOutlined } from '@ant-design/icons'

const { Search } = Input

interface SearchBarProps {
  onSearch: (value: string) => void
  onReset?: () => void
  placeholder?: string
}

function SearchBar({ onSearch, onReset, placeholder = '搜索...' }: SearchBarProps) {
  const [form] = Form.useForm()

  const handleSearch = (value: string) => {
    onSearch(value)
  }

  const handleReset = () => {
    form.resetFields()
    onReset?.()
  }

  return (
    <Form form={form} layout="inline" style={{ marginBottom: 16 }}>
      <Row gutter={16} style={{ width: '100%' }}>
        <Col flex="auto">
          <Form.Item name="search" style={{ marginBottom: 0 }}>
            <Search
              placeholder={placeholder}
              allowClear
              enterButton={<><SearchOutlined /> 搜索</>}
              onSearch={handleSearch}
            />
          </Form.Item>
        </Col>
        <Col>
          <Form.Item style={{ marginBottom: 0 }}>
            <Button icon={<ClearOutlined />} onClick={handleReset}>
              重置
            </Button>
          </Form.Item>
        </Col>
      </Row>
    </Form>
  )
}

export default SearchBar
