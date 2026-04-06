import { forwardRef, useImperativeHandle, useState, useCallback, useEffect, useMemo } from 'react'
import { Modal, Tabs, Form, Radio, Select, Button } from 'antd'
import type { TabsProps } from 'antd'
import type { Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppStore } from '@/store/useAppStore'
import { useShallow } from 'zustand/shallow'
import classNames from 'classnames'
import styles from './SettingModal.module.scss'
import { supportedLangs } from '@/i18n/langs'
import { useTheme } from '@/hooks/useTheme'

// --- 订阅中心（内联）：按 tab 注册/调用保存方法 ---
// tab常量
const SETTING_TAB_KEYS = ['common'] as const
export type SettingTabKey = (typeof SETTING_TAB_KEYS)[number]

type SaveHandler = () => void
const saveHandlers: Partial<Record<SettingTabKey, SaveHandler>> = {}

const settingSaveCenter = {
  register(key: SettingTabKey, handler: SaveHandler) {
    saveHandlers[key] = handler
  },
  unregister(key: SettingTabKey) {
    delete saveHandlers[key]
  },
  invoke(key: SettingTabKey) {
    saveHandlers[key]?.()
  },
}
// ---

// 时区常量
const TIMEZONE_OFFSETS = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, -1, -2, -3, -4, -5, -6, -7, -8, -9, -10, -11] as const

function TimezoneLabel({ offset }: { offset: number }) {
  const variant = offset > 0 ? 'positive' : offset < 0 ? 'negative' : 'zero'
  const text = offset >= 0 ? `UTC+${offset}` : `UTC${offset}`
  return (
    <span className={classNames(styles.tzLabel, styles[`tzLabel--${variant}`])}>
      {text}
    </span>
  )
}

export interface SettingModalRef {
  open: () => void
  close: () => void
}

const TAB_KEY_COMMON: SettingTabKey = 'common'

const CommonSetting = () => {
    const { t } = useTranslation()
    const { lang, timeZone, setLang, setTimeZone, commonSetting, setCommonSetting } = useAppStore(
        useShallow((s) => ({
            lang: s.lang,
            setLang: s.setLang,
            timeZone: s.timeZone,
            setTimeZone: s.setTimeZone,
            commonSetting: s.commonSetting,
            setCommonSetting: s.setCommonSetting,
        }))
    )
    const { themeMode, setTheme } = useTheme()

    const [form] = Form.useForm()
    // 表单默认值
    const defaultValues = {
        tableSpacing: commonSetting.tableSpacing,
        fontSize: commonSetting.fontSize,
        lang: lang,
        timeZone: timeZone,
    }

    const handleSave = useCallback(() => {
        setCommonSetting({
            tableSpacing: form.getFieldValue('tableSpacing'),
            fontSize: form.getFieldValue('fontSize'),
        })
        setLang(form.getFieldValue('lang'))
        setTimeZone(form.getFieldValue('timeZone'))
        // 主题在 handleThemeChange 中已实时更新，这里不需要额外处理
    }, [form, setCommonSetting, setLang, setTimeZone])

    const handleThemeChange = useCallback((val: 'light' | 'dark') => {
        setTheme(val)
    }, [setTheme])

    useEffect(() => {
        settingSaveCenter.register(TAB_KEY_COMMON, handleSave)
        return () => settingSaveCenter.unregister(TAB_KEY_COMMON)
    }, [handleSave])

    return (
        <>
            <Form form={form} labelCol={{ span: 4 }} initialValues={defaultValues}>
                <Form.Item label={t('setting.tableSpacing')} name="tableSpacing">
                    <Radio.Group
                        value={commonSetting.tableSpacing}
                        options={[
                            { value: 'small', label: t('setting.small') },
                            { value: 'large', label: t('setting.large') },
                        ]}
                    />
                </Form.Item>
                <Form.Item label={t('setting.fontSize')} name="fontSize">
                    <Radio.Group
                        value={commonSetting.fontSize}
                        options={[
                            { value: 'small', label: t('setting.small') },
                            { value: 'medium', label: t('setting.medium') },
                            { value: 'large', label: t('setting.large') },
                        ]}
                    />
                </Form.Item>
                <Form.Item label={t('setting.lang')} name="lang">
                    <Select
                        value={lang}
                        options={supportedLangs.map((l) => ({
                            value: l,
                            label: l === 'zh' ? '中文' : 'English',
                        }))}
                        style={{ width: 200 }}
                    />
                </Form.Item>
                <Form.Item label={t('setting.timeZone')} name="timeZone">
                    <Select
                        value={timeZone}
                        options={TIMEZONE_OFFSETS.map((offset) => ({
                            value: offset,
                            label: <TimezoneLabel offset={offset} />,
                        }))}
                        style={{ width: 200 }}
                    />
                </Form.Item>
                <Form.Item label={t('setting.theme')} name="theme">
                    <Radio.Group
                        value={themeMode}
                        onChange={(e) => handleThemeChange(e.target.value)}
                        options={[
                            { value: 'light', label: t('setting.light') },
                            { value: 'dark', label: t('setting.dark') },
                        ]}
                    />
                </Form.Item>
            </Form>
        </>
    )
}

function SettingModal(_: object, ref: Ref<SettingModalRef>) {
    const { t } = useTranslation()
    const [open, setOpen] = useState(false)
    const [activeKey, setActiveKey] = useState<SettingTabKey>(TAB_KEY_COMMON)

    const settingItems = useMemo((): TabsProps['items'] => [
        {
            label: t('setting.common'),
            key: TAB_KEY_COMMON,
            children: <CommonSetting />
        }
    ], [t])

    useImperativeHandle(ref, () => ({
        open: () => setOpen(true),
        close: () => setOpen(false)
    }))

    const handleSave = useCallback(() => {
        settingSaveCenter.invoke(activeKey)
        setOpen(false)
    }, [activeKey])

    if(!open) return null

    return (
        <Modal
         open={open}
         onCancel={() => setOpen(false)}
         title={t('setting.title')}
         width={600}
         footer={[
            <Button key="save" type="primary" onClick={handleSave}>{t('common.save')}</Button>
         ]}
        >
            <Tabs
              tabPosition="left"
              activeKey={activeKey}
              onChange={(key) => key && setActiveKey(key as SettingTabKey)}
              items={settingItems}
            />
        </Modal>
    )
}

export default forwardRef(SettingModal)
