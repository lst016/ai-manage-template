import React from 'react'
import { Collapse, Tag } from 'antd'
import type { Form as FormTypes } from '@/types'

type FormItemConfig = FormTypes.BaseFormItemConfig
type RenderFormItem = (item: FormItemConfig, index: number) => React.ReactNode

function countLeaves(cols: FormItemConfig[]): number {
  return cols.reduce((n, c) => n + (c.children?.length ? countLeaves(c.children) : 1), 0)
}

export interface FormNestedGroupProps {
  columns: FormItemConfig[]
  depth: number
  inline: boolean
  renderItem: RenderFormItem
}

export function FormNestedGroup({ columns, depth, inline, renderItem }: FormNestedGroupProps) {
  const visible = columns.filter((it) => !it.hide && it.visible !== false)
  const groups = visible.filter(it => it.children?.length)
  const leaves = visible.filter(it => !it.children?.length)

  return (
    <>
      {leaves.map((item, index) => (
        <React.Fragment key={item.field}>{renderItem(item, index)}</React.Fragment>
      ))}
      {groups.length > 0 && (
        <Collapse
          defaultActiveKey={groups.map(g => g.field)}
          style={{ marginBottom: 12 }}
          items={groups.map(item => ({
            key: item.field,
            label: (
              <span>
                <span style={{ fontWeight: 600 }}>{item.title}</span>
                <Tag color="blue" style={{ marginLeft: 8 }}>{countLeaves(item.children!)} 项</Tag>
              </span>
            ),
            children: (
              <FormNestedGroup
                columns={item.children!}
                depth={depth + 1}
                inline={inline}
                renderItem={renderItem}
              />
            ),
          }))}
        />
      )}
    </>
  )
}
