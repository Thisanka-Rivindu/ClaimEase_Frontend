import '@ant-design/v5-patch-for-react-19'
import { App as AntdApp, ConfigProvider } from 'antd'
import { BrowserRouter } from 'react-router'
import AuthProvider from './context/AuthProvider'
import AppRoutes from './routes/AppRoutes'
import { theme } from './theme'

export default function App() {
  return (
    <ConfigProvider theme={theme}>
      <AntdApp>
        <BrowserRouter>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </BrowserRouter>
      </AntdApp>
    </ConfigProvider>
  )
}
