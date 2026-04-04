import type { DetailConfigProcess } from './common'


export default {
  inputDataProcess: (data) => data,
  outputDataProcess: (data) => data,
  columnProcess: () => ({ title: '参数', field: 'value' }),
  codeMode: 'text',
} as DetailConfigProcess
