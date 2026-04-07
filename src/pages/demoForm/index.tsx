import CustomForm from '@/components/common/form'
import type { Form } from '@/types'
import { usePageMeta } from '@/hooks/usePageMeta'
import { definePageMeta } from '@/hooks'
import { useTranslation } from 'react-i18next'

definePageMeta({ path: 'demoForm', title: 'page.demoForm.title' })

export default function DemoForm() {
    const { title } = usePageMeta()
    const { t } = useTranslation()
    const columns: Form.BaseFormItemConfig[] = [
        {
            title: t('page.demoForm.field.name'),
            field: 'name',
            type: 'input',
            rules: [
                {
                    required: true,
                    message: t('page.demoForm.validation.nameRequired')
                }
            ]
        },
        {
            title: t('page.demoForm.field.value'),
            field: 'value',
            children: [
                {
                    title: t('page.demoForm.field.value1'),
                    field: 'value1',
                    type: 'input'
                },
                {
                    title: t('page.demoForm.field.value2'),
                    field: 'value2',
                    type: 'input'
                },
                {
                    title: t('page.demoForm.field.value3'),
                    field: 'value3',
                    children: [
                        {
                            title: t('page.demoForm.field.value31'),
                            field: 'value31',
                            type: 'input'
                        },
                        {
                            title: t('page.demoForm.field.value33'),
                            field: 'value33',
                            type: 'input'
                        },
                        {
                            title: t('page.demoForm.field.value32'),
                            field: 'value32',
                            children: [
                                {
                                    title: t('page.demoForm.field.value321'),
                                    field: 'value321',
                                    type: 'input'
                                },
                                {
                                    title: t('page.demoForm.field.value322'),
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
