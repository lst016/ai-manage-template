import { Select } from 'antd'
import type { SelectProps } from 'antd'
import { useEffect, useState, useRef, useCallback } from 'react'
import { useDictStore } from '@/store/useDictStore'
import request from '@/request'
import { DictAttrs } from '@/types'


export type SelectOption = { value: string | number; label: string; style?: React.CSSProperties }

interface BaseSelectProps {
  value?: string | number | (string | number)[]
  onChange?: (value: string | number | (string | number)[]) => void
  attrs?: SelectProps
  options?: SelectOption[]
  extra?: DictAttrs
  allowCreate?: boolean
  dependencyCheck?: boolean | null
  initLoad?: boolean
  onExtraChange?: (value: string | number | (string | number)[]) => void
}

const DEFAULT_COL = { xs: 24, sm: 24, md: 12, lg: 8, xl: 8, xxl: 6 }

function BaseSelect({
                      value,
                      onChange,
                      attrs = {},
                      options = [],
                      extra = {},
                      dependencyCheck,
                      initLoad = true,
                      onExtraChange
                    }: BaseSelectProps) {
  const multiple = extra.multiple ?? false
  const [remoteList, setRemoteList] = useState<SelectOption[]>([])
  const [loading, setLoading] = useState(false)
  const remoteMethod = extra.remoteMethod
  const isRemote = typeof remoteMethod === 'function'
  const selectRef = useRef(null)
  const initedRef = useRef(false)

  const dictType = extra.type
  const dictKey = extra.key
  const getDict = useDictStore((s) => s.getDict)
  const [dictList, setDictList] = useState<SelectOption[]>([])

  const disabled = attrs.disabled ?? (dependencyCheck !== null && dependencyCheck !== true)

  const handleChange = (v: unknown) => {
    onChange?.(v as string | number | (string | number)[])
    onExtraChange?.(v as string | number | (string | number)[])
  }

  const handleSearch = async (q: string) => {
    if (!isRemote) return
    setLoading(true)
    try {
      const list = await remoteMethod({ query: q })
      setRemoteList(Array.isArray(list) ? list as unknown as SelectOption[] : [])
    } finally {
      setLoading(false)
    }
  }

  const fetchRemote = useCallback(async () => {
    if (dictType !== 'remote' || !dictKey) return
    setLoading(true)
    try {
      const res = await request.post<unknown, unknown[]>(dictKey)
      if (!Array.isArray(res)) { setDictList([]); return }
      let dicts = res;
      if (extra?.parseList) {
        dicts = extra.parseList(res)
      }
      setDictList(dicts.map((i: any) => ({ value: i.key, label: i.value })))
    } finally {
      setLoading(false)
    }
  }, [dictType, dictKey, extra.parseList])

  useEffect(() => {
    if (isRemote && initLoad) handleSearch('')
  }, [])

  useEffect(() => {
    if (!dictType || !dictKey) return
    if (dictType === 'constant') {
      setDictList(getDict('constant', dictKey))
    } else if (dictType === 'remote') {
      fetchRemote().then(() => { initedRef.current = true })
    }
  }, [dictType, dictKey])

  const handleDropdownOpen = (open: boolean) => {
    if (!open || dictType !== 'remote') return
    if (!initedRef.current) { initedRef.current = true; return }
    fetchRemote()
  }

  const optionList = dictType ? dictList : isRemote ? remoteList : options

  const filterOption: NonNullable<SelectProps['filterOption']> =
      attrs.filterOption ??
      ((input, option) =>
          (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase()))

  return (
    <Select
      ref={selectRef}
      value={value}
      onChange={handleChange}
      mode={multiple ? 'multiple' : undefined}
      options={optionList.map((o) => ({ value: o.value, label: o.label, style: o.style }))}
      disabled={disabled}
      allowClear
      maxTagCount="responsive"
      showSearch={isRemote || !!attrs.showSearch}
      onSearch={isRemote ? handleSearch : undefined}
      onOpenChange={handleDropdownOpen}
      loading={loading}
      filterOption={isRemote ? false : filterOption}
      {...attrs}
    />
  )
}

BaseSelect.defaultValue = undefined
BaseSelect.initColSpan = () => DEFAULT_COL
export default BaseSelect
