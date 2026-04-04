import KeepAlive from '@/components/layout/KeepAlive'
import {Avatar, Button, Dropdown, Layout as AntLayout} from 'antd'
import {MenuFoldOutlined, MenuUnfoldOutlined} from '@ant-design/icons'
import {useTranslation as t} from '@/hooks/useTranslation'
import {useAppStore} from '@/store/useAppStore'
import SideMenu from '@/components/layout/SideMenu'
import {SettingModal, SettingModalRef} from '@/components/layout'
import {useEffect, useRef, useState} from 'react'
import PageTabs from '@/components/layout/PageTabs'
import {useLocation, useSearchParams} from 'react-router-dom'
import {usePageStore} from '@/store/usePageStore'
import {useAuthStore} from '@/store/useAuthStore'
import PageLoading from '@/layouts/PageLoading'

const {Header, Sider, Content} = AntLayout

function useIframeTab() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const {metas, addTab} = usePageStore()
  useEffect(() => {
    const path = location.pathname.replace(/^\//, '')
    const meta = metas[path]
    const query: Record<string, string> = {}
    searchParams.forEach((v, k) => {
      query[k] = v
    })
    addTab({
      path,
      title: meta?.title ?? path,
      closable: true,
      multiOpen: meta?.multiOpen,
      query: Object.keys(query).length ? query : undefined
    })
  }, [location.pathname, location.search, metas])
}

function IframeLayout() {
  useIframeTab()
  return (
    <AntLayout style={{height: '100vh', minHeight: 0, overflow: 'hidden'}}>
      <AntLayout.Content
        style={{
          padding: 12,
          background: '#fff',
          minHeight: 0,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div style={{height: '100%', width: '100%', overflow: 'hidden'}}>
          <KeepAlive/>
        </div>
      </AntLayout.Content>
    </AntLayout>
  )
}

function IframeTabLayout() {
  useIframeTab()
  return (
    <AntLayout style={{height: '100vh', minHeight: 0, overflow: 'hidden', flexDirection: 'column'}}>
      <PageTabs/>
      <AntLayout.Content
        style={{
          margin: '0 16px 16px',
          padding: 12,
          background: '#fff',
          borderRadius: '0 0 8px 8px',
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          overflow: 'hidden'
        }}
      >
        <div style={{height: '100%', width: '100%', overflow: 'hidden'}}>
          <KeepAlive/>
        </div>
      </AntLayout.Content>
    </AntLayout>
  )
}

function CollapseTrigger() {
  const collapsed = useAppStore((s) => s.collapsed)
  const toggleCollapsed = useAppStore((s) => s.toggleCollapsed)
  return (
    <Button
      type="text"
      icon={collapsed ? <MenuUnfoldOutlined/> : <MenuFoldOutlined/>}
      onClick={toggleCollapsed}
    />
  )
}

function AppSider() {
  const collapsed = useAppStore((s) => s.collapsed)
  return (
    <Sider
      trigger={null}
      collapsible
      collapsed={collapsed}
      width={220}
      collapsedWidth={64}
      style={{overflow: 'hidden', flexShrink: 0}}
    >
      <div
        style={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        <div style={{flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden'}}>
          <SideMenu/>
        </div>
      </div>
    </Sider>
  )
}

export default function Layout() {
  // 临时跳过认证，直接显示主页面
  // TODO: 后续添加真实登录逻辑
  return <LayoutInner/>
}

function LayoutInner() {
  useAppStore((s) => s.lang)
  const settingModalRef = useRef<SettingModalRef>(null)
  const [searchParams] = useSearchParams()


  const isIframe = searchParams.get('isIframe') === 'true'
  const isIframeTabPage = searchParams.get('isIframeTabPage') === 'true'
  if (isIframeTabPage) return <IframeTabLayout/>
  if (isIframe) return <IframeLayout/>

  return (
    <AntLayout style={{height: '100vh', minHeight: 0, overflow: 'hidden', flexDirection: 'column'}}>
      <Header
        style={{
          flexShrink: 0,
          padding: '0 16px',
          background: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
          <CollapseTrigger/>
          <span style={{fontSize: 16, fontWeight: 600}}>{t('layout.title')}</span>
        </div>
        <Dropdown menu={{
          items: [
            {key: '1', label: '设置', onClick: () => settingModalRef.current?.open()}
          ]
        }}>
          <Avatar src="https://picsum.photos/300/300" size={36}/>
        </Dropdown>
      </Header>
      <AntLayout style={{flex: 1, minHeight: 0, overflow: 'hidden'}}>
        <AppSider/>
        <AntLayout style={{flex: 1, minHeight: 0, overflow: 'hidden', flexDirection: 'column'}}>
          <PageTabs/>
          <Content
            style={{
              margin: '0 16px 16px',
              padding: 12,
              background: '#fff',
              borderRadius: '0 0 8px 8px',
              display: 'flex',
              flexDirection: 'column',
              minHeight: 0,
              overflow: 'hidden'
            }}
          >
            <div style={{height: '100%', width: '100%', overflow: 'hidden'}}>
              <KeepAlive/>
            </div>
          </Content>
        </AntLayout>
      </AntLayout>
      <SettingModal ref={settingModalRef}/>
    </AntLayout>
  )
}
