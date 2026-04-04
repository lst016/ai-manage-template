export default {
  common: {
    confirm: '确定',
    cancel: '取消',
    reset: '重置',
    search: '搜索',
    submit: '提交',
    add: '新增',
    edit: '编辑',
    delete: '删除',
    save: '保存',
    back: '返回'
  },
  menu: {
    dashboard: '首页',
    list: '列表',
    searchPlaceholder: 'Q 查询菜单'
  },
  layout: {
    title: 'Manage'
  },
  table: {
    selectItems: '已选 {{num}} 条',
    addSuccess: '新增成功',
    modifySuccess: '修改成功',
    removeSuccess: '删除成功',
    remove: '删除',
    removeConfirm: '确定删除 {{num}} 条？',
    copySuccess: '复制成功',
    copyFailed: '复制失败'
  },
  searchForm: {
    query: '查询',
    reset: '重置',
    expand: '展开',
    collapse: '收起'
  },
  versionCompare: {
    versionInfo: '版本信息',
    primaryKey: '主键',
    version: '版本',
    selectVersion: '选择版本',
    time: '时间',
    operator: '操作人',
    currentVersion: '当前版本',
    changeDetail: '改动详情',
    totalChanges: '共 {{total}} 项改动，{{add}} 个新增，{{mod}} 个修改，{{del}} 个删除',
    changesCount: '共{{count}}项改动',
    onlyChanges: '只看变动项',
    listMode: '列表模式',
    codeMode: '代码模式',
    expand: '展开',
    collapse: '收起',
    fetchVersionListFailed: '获取版本列表失败',
    rollbackVersion: '回滚版本',
    rollbackSuccess: '回滚成功',
    alreadyLatest: '已经是最新的了',
  },
  diffEditor: {
    currentVersion: '当前版本',
    copyJson: '复制json',
    copySuccess: '已复制 JSON',
    copyFailed: '复制失败',
    statsDetail: '改动详情 共{{total}}项改动, {{add}}个新增, {{mod}}个修改, {{del}}个删除',
    showOnlyChanges: '只看变动项',
  },
  textDiffViewer: {
    currentVersion: '当前版本',
    copy: '复制',
    copySuccess: '已复制',
    copyFailed: '复制失败',
    statsDetail: '改动详情 共{{total}}项改动, {{add}}个新增, {{mod}}个修改, {{del}}个删除',
    showOnlyChanges: '只看变动项',
  },
  rollbackConfirm: {
    title: '请确认回滚',
    field: '字段',
    afterRollback: '回滚后',
    beforeRollback: '回滚前',
  },
  compareModal: {
    close: '关闭',
    field: '字段',
    noChanges: '没有变更',
  },
  upload: {
    failed: '上传失败',
  },
  tableSetting: {
    tabSearch: '搜索',
    tabTable: '表格列',
    noSearchItems: '暂无搜索项配置',
    noTableColumns: '暂无表格列配置',
  },
  formRules: {
    dateRangeRequired: '请选择时间范围',
    dateRangeMax: '时间范围超出限制',
    dateRangeMaxDays: '时间范围不能超过 {{num}} 天',
    dateRangeMaxWeeks: '时间范围不能超过 {{num}} 周',
    dateRangeMaxMonths: '时间范围不能超过 {{num}} 个月',
    dateRangeMaxYears: '时间范围不能超过 {{num}} 年',
    email: '邮箱格式不正确',
    url: 'URL格式不正确',
    ipv4: 'IP格式不正确',
    idCardCN: '身份证格式不正确',
    bankCard: '银行卡号格式不正确',
    zipCN: '邮编格式不正确',
    chinese: '仅支持中文',
    english: '仅支持英文',
    alphaNum: '仅支持字母或数字',
    username: '用户名格式不正确',
    noSpace: '不允许包含空格',
    integer: '请输入整数',
    positiveInt: '请输入正整数',
    number: '请输入数字',
    money: '金额格式不正确',
    strongPassword: '密码至少8位且包含字母和数字',
    fieldRequired: '值不为空',
    phone: {
      mobile: {
        CN: '手机号格式不正确',
        TW: '台湾手机号格式不正确',
        ID: '印尼手机号格式不正确',
        SEA: '手机号格式不正确',
        US: '美国手机号格式不正确',
      },
      tel: {
        CN: '电话格式不正确',
        TW: '台湾电话格式不正确',
        ID: '印尼电话格式不正确',
        SEA: '电话格式不正确',
        US: '美国电话格式不正确',
      }
    },
    numberRange: {
      startGreaterThanEnd: '起始值不能大于结束值',
    }
  }
}
