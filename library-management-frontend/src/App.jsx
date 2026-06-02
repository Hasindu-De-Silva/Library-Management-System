import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/Auth/ProtectedRoute';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import AppLayout from './components/Common/AppLayout';
import Dashboard from './components/Dashboard/Dashboard';
import BookList from './components/Books/BookList';
import MemberList from './components/Members/MemberList';
import IssueList from './components/Issues/IssueList';
import FineList from './components/Fines/FineList';
import AcquisitionList from './components/Acquisitions/AcquisitionList';
import Profile from './components/Members/Profile';
import { ConfigProvider } from 'antd';

const App = () => {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#2b6777',      // Deep Teal Primary
          colorInfo: '#52ab98',         // Sage Green Accent
          colorBgBase: '#ffffff',       // Pure White Base
          colorBgLayout: '#f2f2f2',     // Off-White Layout Background
          colorTextBase: '#2b6777',     // Deep Teal Text Base for contrast
          borderRadius: 12,             // Modern rounded corners
          fontFamily: "'Inter', sans-serif",
        },
        components: {
          Layout: {
            siderBg: '#2b6777',         // Sider Teal
            headerBg: '#ffffff',        // White Header
            bodyBg: '#f2f2f2',          // Off-White Body
          },
          Card: {
            borderRadiusLG: 16,         // Smoother card edges
            colorBgContainer: '#ffffff',
          },
          Button: {
            borderRadius: 8,
          },
          Menu: {
            itemBg: '#2b6777',
            itemColor: '#c8d8e4',       // Soft Gray-Blue menu text
            itemSelectedBg: '#52ab98',  // Sage Green for selected menu
            itemSelectedColor: '#ffffff',
            itemHoverColor: '#ffffff',
          }
        }
      }}
    >
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/books" element={<BookList />} />
                <Route path="/members" element={<MemberList />} />
                <Route path="/issues" element={<IssueList />} />
                <Route path="/fines" element={<FineList />} />
                <Route path="/acquisitions" element={<AcquisitionList />} />
                <Route path="/profile" element={<Profile />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ConfigProvider>
  );
};

export default App;
