export default {
  common: {
    confirm: 'Confirm',
    cancel: 'Cancel',
    reset: 'Reset',
    search: 'Search',
    submit: 'Submit',
    add: 'Add',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save',
    back: 'Back'
  },
  menu: {
    dashboard: 'Dashboard',
    list: 'List',
    searchPlaceholder: 'Search menu'
  },
  layout: {
    title: 'Manage'
  },
  table: {
    selectItems: 'Selected {num}',
    addSuccess: 'Added successfully',
    modifySuccess: 'Modified successfully',
    removeSuccess: 'Removed successfully',
    remove: 'Remove',
    removeConfirm: 'Remove {num} item(s)?',
    copySuccess: 'Copied',
    copyFailed: 'Copy failed'
  },
  searchForm: {
    query: 'Search',
    reset: 'Reset',
    expand: 'Expand',
    collapse: 'Collapse'
  },
  versionCompare: {
    versionInfo: 'Version Info',
    version: 'Version',
    primaryKey: 'Primary Key',
    selectVersion: 'Select version',
    time: 'Time',
    operator: 'Operator',
    currentVersion: 'Current',
    changeDetail: 'Change Detail',
    totalChanges: '{{total}} changes, {{add}} added, {{mod}} modified, {{del}} deleted',
    changesCount: '{{count}} changes',
    onlyChanges: 'Changes only',
    listMode: 'List',
    codeMode: 'Code',
    expand: 'Expand',
    collapse: 'Collapse',
    fetchVersionListFailed: 'Failed to fetch version list',
    rollbackVersion: 'Rollback',
    rollbackSuccess: 'Rollback succeeded',
    alreadyLatest: 'Already the latest version',
  },
  diffEditor: {
    currentVersion: 'Current version',
    copyJson: 'Copy JSON',
    copySuccess: 'JSON copied',
    copyFailed: 'Copy failed',
    statsDetail: '{{total}} change(s) in total, {{add}} added, {{mod}} modified, {{del}} deleted',
    showOnlyChanges: 'Show only changes',
  },
  textDiffViewer: {
    currentVersion: 'Current version',
    copy: 'Copy',
    copySuccess: 'Copied',
    copyFailed: 'Copy failed',
    statsDetail: '{{total}} change(s) in total, {{add}} added, {{mod}} modified, {{del}} deleted',
    showOnlyChanges: 'Show only changes',
  },
  rollbackConfirm: {
    title: 'Confirm rollback',
    field: 'Field',
    afterRollback: 'After rollback',
    beforeRollback: 'Before rollback',
  },
  compareModal: {
    close: 'Close',
    field: 'Field',
    noChanges: 'No changes',
  },
  upload: {
    failed: 'Upload failed',
  },
  tableSetting: {
    tabSearch: 'Search',
    tabTable: 'Table columns',
    noSearchItems: 'No search items configured',
    noTableColumns: 'No table columns configured',
  },
  formRules: {
    dateRangeRequired: 'Please select a time range',
    dateRangeMax: 'Time range exceeds limit',
    dateRangeMaxDays: 'Time range must not exceed {{num}} day(s)',
    dateRangeMaxWeeks: 'Time range must not exceed {{num}} week(s)',
    dateRangeMaxMonths: 'Time range must not exceed {{num}} month(s)',
    dateRangeMaxYears: 'Time range must not exceed {{num}} year(s)',
    email: 'Invalid email',
    url: 'Invalid URL',
    ipv4: 'Invalid IP address',
    idCardCN: 'Invalid ID number',
    bankCard: 'Invalid bank card number',
    zipCN: 'Invalid postal code',
    chinese: 'Chinese characters only',
    english: 'English letters only',
    alphaNum: 'Letters or numbers only',
    username: 'Invalid username',
    noSpace: 'No spaces allowed',
    integer: 'Please enter an integer',
    positiveInt: 'Please enter a positive integer',
    number: 'Please enter a number',
    money: 'Invalid amount format',
    strongPassword: 'Password must be at least 8 characters and include letters and numbers',
    fieldRequired: 'Value is not empty',
    phone: {
      mobile: {
        CN: 'Invalid mobile number',
        TW: 'Invalid Taiwan mobile number',
        ID: 'Invalid Indonesia mobile number',
        SEA: 'Invalid mobile number',
        US: 'Invalid US mobile number',
      },
      tel: {
        CN: 'Invalid phone number',
        TW: 'Invalid Taiwan phone number',
        ID: 'Invalid Indonesia phone number',
        SEA: 'Invalid phone number',
        US: 'Invalid US phone number',
      }
    },
    numberRange: {
      startGreaterThanEnd: 'Start value cannot be greater than end value',
    }
  }
}
