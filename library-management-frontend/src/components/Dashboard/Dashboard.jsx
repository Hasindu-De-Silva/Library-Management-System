import { useContext, useEffect, useState } from 'react';
import { Typography, Card, Row, Col, Statistic, Spin, Divider } from 'antd';
import { BookOutlined, TeamOutlined, DollarOutlined, SwapOutlined, PlusOutlined, FileSearchOutlined, HistoryOutlined } from '@ant-design/icons';
import { AuthContext } from '../../context/AuthContext';
import { getDashboardStats } from '../../services/dashboardService';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const { Title, Paragraph } = Typography;

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await getDashboardStats();
                if (response.data && response.data.success) {
                    setStats(response.data.data);
                }
            } catch (error) {
                console.error("Failed to load dashboard statistics:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    // Get time-based greeting
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 18) return 'Good Afternoon';
        return 'Good Evening';
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                <Spin size="large" tip="Loading statistics..." />
            </div>
        );
    }

    const isAdminOrLibrarian = user?.role === 'ADMIN' || user?.role === 'LIBRARIAN';

    return (
        <div>
            {/* Premium Welcome Banner */}
            <div className="dashboard-welcome-card">
                <h1 className="welcome-title">{getGreeting()}, {user?.username || 'User'}!</h1>
                <div className="welcome-subtitle">
                    Welcome to your LibSys Dashboard. You are logged in as a <strong>{user?.role}</strong>. 
                    {isAdminOrLibrarian 
                        ? ' Use the panels below to manage books, monitor active borrowing, view member profiles, and waive or pay fines.' 
                        : ' Browse the catalog, check your active borrowed books, and track pending fines below.'
                    }
                </div>
            </div>

            {/* Dynamic Statistics Cards */}
            <Row gutter={[24, 24]}>
                <Col xs={24} sm={12} md={6}>
                    <Card hoverable className="stat-card" onClick={() => navigate('/books')}>
                        <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(43, 103, 119, 0.1)', color: '#2b6777' }}>
                            <BookOutlined />
                        </div>
                        <div className="stat-title">Total Books</div>
                        <div className="stat-value">{stats?.totalBooks ?? 0}</div>
                    </Card>
                </Col>
                
                <Col xs={24} sm={12} md={6}>
                    <Card hoverable className="stat-card" onClick={() => isAdminOrLibrarian ? navigate('/members') : undefined}>
                        <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(82, 171, 152, 0.15)', color: '#52ab98' }}>
                            <TeamOutlined />
                        </div>
                        <div className="stat-title">Active Members</div>
                        <div className="stat-value">{stats?.activeMembers ?? 0}</div>
                    </Card>
                </Col>
                
                <Col xs={24} sm={12} md={6}>
                    <Card hoverable className="stat-card" onClick={() => navigate('/issues')}>
                        <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(200, 216, 228, 0.4)', color: '#2b6777' }}>
                            <SwapOutlined />
                        </div>
                        <div className="stat-title">Pending Issues</div>
                        <div className="stat-value">{stats?.pendingIssues ?? 0}</div>
                    </Card>
                </Col>
                
                <Col xs={24} sm={12} md={6}>
                    <Card hoverable className="stat-card" onClick={() => navigate('/fines')}>
                        <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
                            <DollarOutlined />
                        </div>
                        <div className="stat-title">{isAdminOrLibrarian ? 'Outstanding Fines' : 'My Fines'}</div>
                        <div className="stat-value">
                            ${stats?.totalFines != null ? parseFloat(stats.totalFines).toFixed(2) : '0.00'}
                        </div>
                    </Card>
                </Col>
            </Row>

            <Divider style={{ margin: '40px 0 30px' }} />

            {/* Quick Actions Grid */}
            <Title level={4} style={{ color: '#2b6777', marginBottom: '20px', fontWeight: 700 }}>Quick Actions</Title>
            <Row gutter={[16, 16]}>
                {isAdminOrLibrarian ? (
                    <>
                        <Col xs={24} sm={8}>
                            <Card className="quick-action-card" onClick={() => navigate('/issues')}>
                                <SwapOutlined className="quick-action-icon" />
                                <div className="quick-action-title">Issue Book</div>
                                <div className="quick-action-desc">Lend a book to a library member.</div>
                            </Card>
                        </Col>
                        <Col xs={24} sm={8}>
                            <Card className="quick-action-card" onClick={() => navigate('/books')}>
                                <PlusOutlined className="quick-action-icon" />
                                <div className="quick-action-title">Add New Book</div>
                                <div className="quick-action-desc">Add a new book title to the catalog.</div>
                            </Card>
                        </Col>
                        <Col xs={24} sm={8}>
                            <Card className="quick-action-card" onClick={() => navigate('/members')}>
                                <TeamOutlined className="quick-action-icon" />
                                <div className="quick-action-title">Manage Members</div>
                                <div className="quick-action-desc">View, update, or suspend member accounts.</div>
                            </Card>
                        </Col>
                    </>
                ) : (
                    <>
                        <Col xs={24} sm={8}>
                            <Card className="quick-action-card" onClick={() => navigate('/books')}>
                                <FileSearchOutlined className="quick-action-icon" />
                                <div className="quick-action-title">Search Catalog</div>
                                <div className="quick-action-desc">Find books by title, author, or ISBN.</div>
                            </Card>
                        </Col>
                        <Col xs={24} sm={8}>
                            <Card className="quick-action-card" onClick={() => navigate('/issues')}>
                                <HistoryOutlined className="quick-action-icon" />
                                <div className="quick-action-title">Borrowing History</div>
                                <div className="quick-action-desc">Check your active issues and return due dates.</div>
                            </Card>
                        </Col>
                        <Col xs={24} sm={8}>
                            <Card className="quick-action-card" onClick={() => navigate('/fines')}>
                                <DollarOutlined className="quick-action-icon" />
                                <div className="quick-action-title">View Fines</div>
                                <div className="quick-action-desc">Check pending overdue fine amounts and statuses.</div>
                            </Card>
                        </Col>
                    </>
                )}
            </Row>
        </div>
    );
};

export default Dashboard;
