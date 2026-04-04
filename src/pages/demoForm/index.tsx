import CustomForm from '@/components/common/form'
import type { Form } from '@/types'
import { usePageMeta } from '@/hooks/usePageMeta'
import { definePageMeta } from '@/hooks'

definePageMeta({ path: 'demoForm', title: 'demoForm' })

export default function DemoForm() {
    const { title } = usePageMeta()
    const columns: Form.BaseFormItemConfig[] = [
        {
            title: '姓名',
            field: 'name',
            type: 'input',
            rules: [
                {
                    required: true,
                    message: '请输入姓名'
                }
            ]
        },
        {
            title: 'value',
            field: 'value',
            children: [
                {
                    title: 'value1',
                    field: 'value1',
                    type: 'input'
                },
                {
                    title: 'value2',
                    field: 'value2',
                    type: 'input'
                },
                {
                    title: 'value3',
                    field: 'value3',
                    children: [
                        {
                            title: 'value31',
                            field: 'value31',
                            type: 'input'
                        },
                        {
                            title: 'value33',
                            field: 'value33',
                            type: 'input'
                        },
                        {
                            title: 'value32',
                            field: 'value32',
                            children: [
                                {
                                    title: 'value321',
                                    field: 'value321',
                                    type: 'input'
                                },
                                {
                                    title: 'value322',
                                    field: 'value322',
                                    type: 'dateTime'
                                }
                            ]
                        },
                        
                    ]
                }
            ]
        }
    ]


    return (
        <div style={{ width: '400px' }}>
        <h1>{title}</h1>
        <CustomForm columns={columns} autoLabelWidth={true} />
        </div>

    )
}