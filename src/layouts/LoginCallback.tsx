import {useEffect, useState} from 'react'
import request from '@/request'
import {useNavigate, useSearchParams} from 'react-router-dom'
import {Button, Card, Result} from 'antd'
import {toWooLoginPage} from '@/utils/wooUtils'
import PageLoading from '@/layouts/PageLoading'

const fetchData = async (ticket: string | null) => {
  return request.get<string>('/sso/callback', {
    params: {ticket}
  })
}

export default function LoginCallback() {

  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [loginFailed, setLoginFailed] = useState(false)

  useEffect(() => {
    fetchData(searchParams.get('ticket')).then(() => {
      navigate('/')
    }).catch(() => {
      setLoginFailed(true)
    })
  }, [])

  return (
    <div>
      {loginFailed ? <LoginError/> : <PageLoading/>}
    </div>
  )
}

function LoginError() {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.4)',
        zIndex: 2000,
        padding: 16
      }}
    >
      <Card style={{width: 420, maxWidth: '90vw', textAlign: 'center'}}>
        <Result
          status="error"
          title="登录失败"
          subTitle={'Ticket换取用户失败'}
          extra={
            <Button type="primary" size="large" onClick={() => {
              toWooLoginPage()
            }}>
              重新登录
            </Button>
          }
        />
      </Card>
    </div>
  )
}