import {Spin} from 'antd'
import {LoadingOutlined} from '@ant-design/icons'

export default function PageLoading() {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000
      }}
    >
      <Spin
        indicator={<LoadingOutlined style={{fontSize: 48, color: '#fff'}} spin/>}
        tip={<div style={{color: '#fff', marginTop: 16, fontSize: 18}}>登录中，请稍候...</div>}
        size="large"
      />
    </div>
  )
}