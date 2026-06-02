import { useContext, useState, useEffect } from 'react';
import { Layout, Menu, Button, Avatar, Dropdown, theme } from 'antd';
import {
    DashboardOutlined,
    BookOutlined,
    TeamOutlined,
    SwapOutlined,
    DollarOutlined,
    LogoutOutlined,
    UserOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    ShopOutlined
} from '@ant-design/icons';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getMemberById, getMemberByUserId } from '../../services/memberService';
import './AppLayout.css';

const { Header, Sider, Content } = Layout;

const AppLayout = () => {
    const [collapsed, setCollapsed] = useState(false);
    const {
        token: { colorBgContainer, borderRadiusLG },
    } = theme.useToken();
    
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const [memberProfile, setMemberProfile] = useState(null);

    useEffect(() => {
        const loadProfile = async () => {
            const memberIdToUse = user?.memberId;
            const userIdToUse = user?.userId;
            if (!memberIdToUse && !userIdToUse) return;

            try {
                const res = memberIdToUse
                    ? await getMemberById(memberIdToUse)
                    : await getMemberByUserId(userIdToUse);
                if (res.data.success) {
                    setMemberProfile(res.data.data);
                }
            } catch (e) {
                console.error('Failed to load user profile avatar in layout', e);
            }
        };
        loadProfile();
    }, [user?.memberId, user?.userId]);

    const menuItems = [
        {
            key: '/dashboard',
            icon: <DashboardOutlined />,
            label: 'Dashboard',
        },
        {
            key: '/books',
            icon: <BookOutlined />,
            label: 'Books',
        },
        {
            key: '/issues',
            icon: <SwapOutlined />,
            label: 'Issue / Return',
        },
    ];

    if (user?.role === 'ADMIN' || user?.role === 'LIBRARIAN') {
        menuItems.splice(2, 0, {
            key: '/members',
            icon: <TeamOutlined />,
            label: 'Members',
        });
        menuItems.push({
            key: '/fines',
            icon: <DollarOutlined />,
            label: 'Fine Management',
        });
        menuItems.push({
            key: '/acquisitions',
            icon: <ShopOutlined />,
            label: 'Acquisitions',
        });
    } else {
        menuItems.push({
            key: '/fines',
            icon: <DollarOutlined />,
            label: 'My Fines',
        });
    }

    const userMenu = [
        {
            key: 'profile',
            label: 'Profile',
            icon: <UserOutlined />,
            onClick: () => navigate('/profile'),
        },
        {
            type: 'divider',
        },
        {
            key: 'logout',
            label: 'Logout',
            icon: <LogoutOutlined />,
            danger: true,
            onClick: logout,
        },
    ];

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sider trigger={null} collapsible collapsed={collapsed} className="app-sider" width={250}>
                <div className="logo-container">
                    <BookOutlined className="logo-icon" />
                    {!collapsed && <span className="logo-text">LibSys</span>}
                </div>
                <Menu
                    theme="dark"
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    items={menuItems}
                    onClick={({ key }) => navigate(key)}
                />
            </Sider>
            <Layout>
                <Header style={{ padding: 0, background: colorBgContainer }} className="app-header">
                    <Button
                        type="text"
                        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                        onClick={() => setCollapsed(!collapsed)}
                        className="trigger-btn"
                    />
                    <div className="header-right">
                        <Dropdown menu={{ items: userMenu }} placement="bottomRight">
                            <div className="user-profile">
                                <Avatar src={memberProfile?.profileImage} icon={<UserOutlined />} className="user-avatar" />
                                <span className="user-name">{user?.username}</span>
                            </div>
                        </Dropdown>
                    </div>
                </Header>
                <Content
                    style={{
                        margin: '24px 16px',
                        padding: 24,
                        minHeight: 280,
                        background: 'transparent',
                        borderRadius: borderRadiusLG,
                        overflow: 'initial'
                    }}
                >
                    <Outlet />
                </Content>
            </Layout>
        </Layout>
    );
};

export default AppLayout;
