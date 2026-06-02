import { useState, useEffect, useContext, useCallback } from 'react';
import { Card, Typography, Avatar, Button, Upload, Form, Input, Row, Col, List, Divider, Space, message, Tooltip, Tag, Modal } from 'antd';
import { 
    UploadOutlined, 
    UserOutlined, 
    HeartFilled, 
    CompassOutlined, 
    PhoneOutlined, 
    MailOutlined, 
    CalendarOutlined,
    SafetyOutlined,
    BookOutlined
} from '@ant-design/icons';
import { AuthContext } from '../../context/AuthContext';
import { getMemberById, getMemberByUserId, updateMember, removeFavorite } from '../../services/memberService';
import { getBookById } from '../../services/bookService';
import { getMemberIssues, returnBook } from '../../services/issueService';

const { Title, Text, Paragraph } = Typography;

const Profile = () => {
    const { user } = useContext(AuthContext);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [borrowings, setBorrowings] = useState([]);
    const [issuesLoading, setIssuesLoading] = useState(false);
    const [favoriteBooks, setFavoriteBooks] = useState([]);
    const [form] = Form.useForm();

    const fetchFavorites = useCallback(async (favIds) => {
        if (!favIds || favIds.length === 0) {
            setFavoriteBooks([]);
            return;
        }
        try {
            const promises = favIds.map(id => getBookById(id));
            const results = await Promise.all(promises);
            const booksList = results
                .filter(res => res.data.success)
                .map(res => res.data.data);
            setFavoriteBooks(booksList);
        } catch {
            console.error('Failed to load favorite book details');
        }
    }, []);


    const fetchBorrowings = useCallback(async (memberId) => {
        if (!memberId) return;
        setIssuesLoading(true);
        try {
            const response = await getMemberIssues(memberId, 0, 100);
            if (response.data.success) {
                setBorrowings(response.data.data.content);
            }
        } catch {
            console.error('Failed to load borrowings history');
        } finally {
            setIssuesLoading(false);
        }
    }, []);

    const fetchProfile = useCallback(async () => {
        const memberIdToUse = user?.memberId;
        const userIdToUse = user?.userId;
        if (!memberIdToUse && !userIdToUse) return;

        setLoading(true);
        try {
            const response = memberIdToUse 
                ? await getMemberById(memberIdToUse)
                : await getMemberByUserId(userIdToUse);

            if (response.data.success) {
                const data = response.data.data;
                setProfile(data);
                form.setFieldsValue({
                    fullName: data.fullName,
                    phone: data.phone,
                    address: data.address
                });
                fetchFavorites(data.favorites);
                fetchBorrowings(data.id);
            }
        } catch {
            message.error('Failed to retrieve profile data');
        } finally {
            setLoading(false);
        }
    }, [user?.memberId, user?.userId, form, fetchFavorites, fetchBorrowings]);

    const handleReturnBook = async (issueId) => {
        Modal.confirm({
            title: 'Confirm Book Return',
            content: 'Are you sure you want to return this book?',
            okText: 'Return',
            cancelText: 'Cancel',
            onOk: async () => {
                try {
                    await returnBook(issueId);
                    message.success('Book returned successfully!');
                    if (profile) {
                        fetchBorrowings(profile.id);
                    }
                } catch (error) {
                    message.error(error.response?.data?.message || 'Failed to return book');
                }
            }
        });
    };

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const getBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    };

    const handlePhotoUpload = async ({ file }) => {
        if (!profile) return;
        
        // Basic validations
        const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
        if (!isJpgOrPng) {
            message.error('You can only upload JPG/PNG images');
            return;
        }
        const isLt2M = file.size / 1024 / 1024 < 2;
        if (!isLt2M) {
            message.error('Image must be smaller than 2MB');
            return;
        }

        setUploading(true);
        try {
            const base64Str = await getBase64(file);
            const response = await updateMember(profile.id, {
                ...profile,
                profileImage: base64Str
            });
            if (response.data.success) {
                message.success('Profile picture updated successfully!');
                setProfile(response.data.data);
            }
        } catch {
            message.error('Failed to upload image file');
        } finally {
            setUploading(false);
        }
    };

    const handleSaveProfileDetails = async (values) => {
        if (!profile) return;
        setLoading(true);
        try {
            const response = await updateMember(profile.id, {
                ...profile,
                fullName: values.fullName,
                phone: values.phone,
                address: values.address
            });
            if (response.data.success) {
                message.success('Contact info updated successfully!');
                setProfile(response.data.data);
            }
        } catch {
            message.error('Failed to update profile details');
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveFavorite = async (bookId) => {
        if (!profile) return;
        try {
            await removeFavorite(profile.id, bookId);
            message.success('Removed from reading list');
            fetchProfile();
        } catch {
            message.error('Failed to remove from reading list');
        }
    };

    if (!user?.memberId && !user?.userId) {
        return (
            <Card style={{ borderRadius: '16px', textAlign: 'center', padding: '40px 0' }}>
                <UserOutlined style={{ fontSize: '48px', color: '#2b6777', marginBottom: 16 }} />
                <Title level={4}>Log In Required</Title>
                <Paragraph type="secondary">Only registered library members have access to a personal profile page.</Paragraph>
            </Card>
        );
    }

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0px' }}>
            <Row gutter={[24, 24]}>
                {/* Left Side: Avatar Card */}
                <Col xs={24} md={8}>
                    <Card 
                        loading={loading}
                        style={{ 
                            borderRadius: '16px', 
                            boxShadow: '0 4px 12px rgba(0,0,0,0.04)',
                            textAlign: 'center',
                            height: '100%'
                        }}
                    >
                        <Space direction="vertical" size={16} style={{ width: '100%', marginTop: 8 }}>
                            <div style={{ position: 'relative', display: 'inline-block' }}>
                                <Avatar 
                                    size={120} 
                                    src={profile?.profileImage}
                                    icon={<UserOutlined />}
                                    style={{ 
                                        border: '4px solid #c8d8e4',
                                        boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                                    }}
                                />
                            </div>

                            <div>
                                <Upload
                                    customRequest={handlePhotoUpload}
                                    showUploadList={false}
                                >
                                    <Button 
                                        icon={<UploadOutlined />} 
                                        loading={uploading}
                                        style={{ borderRadius: '6px' }}
                                    >
                                        Change Photo
                                    </Button>
                                </Upload>
                            </div>

                            <Divider style={{ margin: '12px 0' }} />

                            <div>
                                <Title level={4} style={{ margin: 0, color: '#2b6777' }}>{profile?.fullName}</Title>
                                <Tag color="blue" style={{ marginTop: 8, fontWeight: 5, borderRadius: '4px' }}>
                                    {profile?.patronType || 'PUBLIC'} MEMBER
                                </Tag>
                            </div>

                            <div style={{ textAlign: 'left', marginTop: 12 }}>
                                <Space direction="vertical" size={10} style={{ width: '100%' }}>
                                    <Text type="secondary">
                                        <MailOutlined style={{ marginRight: 8 }} /> {profile?.email}
                                    </Text>
                                    <Text type="secondary">
                                        <CalendarOutlined style={{ marginRight: 8 }} /> Joined {profile?.membershipDate}
                                    </Text>
                                    <Text type="secondary">
                                        <SafetyOutlined style={{ marginRight: 8 }} /> Status: <Tag color={profile?.status === 'ACTIVE' ? 'green' : profile?.status === 'SUSPENDED' ? 'red' : 'default'} style={{ borderRadius: '4px' }}>{profile?.status}</Tag>
                                    </Text>
                                </Space>
                            </div>
                        </Space>
                    </Card>
                </Col>

                {/* Right Side: Account Details & Favorites */}
                <Col xs={24} md={16}>
                    <Space direction="vertical" size={24} style={{ width: '100%' }}>
                        
                        {/* Edit Info Card */}
                        <Card 
                            title="Personal Contact Information" 
                            style={{ borderRadius: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}
                        >
                            <Form form={form} layout="vertical" onFinish={handleSaveProfileDetails}>
                                <Form.Item name="fullName" label="Full Name" rules={[{ required: true }]}>
                                    <Input />
                                </Form.Item>
                                <Row gutter={16}>
                                    <Col span={24}>
                                        <Form.Item name="phone" label="Phone Number">
                                            <Input prefix={<PhoneOutlined />} />
                                        </Form.Item>
                                    </Col>
                                </Row>
                                <Form.Item name="address" label="Address">
                                    <Input.TextArea prefix={<CompassOutlined />} rows={2} />
                                </Form.Item>
                                <Form.Item style={{ margin: 0, textAlign: 'right' }}>
                                    <Button 
                                        type="primary" 
                                        htmlType="submit" 
                                        loading={loading}
                                        style={{ backgroundColor: '#2b6777', borderColor: '#2b6777' }}
                                    >
                                        Save Updates
                                    </Button>
                                </Form.Item>
                            </Form>
                        </Card>

                        {/* Borrowed Books Card */}
                        <Card 
                            title={<span><BookOutlined style={{ color: '#2b6777', marginRight: 8 }} />My Borrowed Books</span>}
                            style={{ borderRadius: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}
                            loading={issuesLoading}
                        >
                            {borrowings.length > 0 ? (
                                <List
                                    itemLayout="horizontal"
                                    dataSource={borrowings}
                                    renderItem={(item) => {
                                        const isReturned = item.status === 'RETURNED';
                                        return (
                                            <List.Item
                                                actions={[
                                                    !isReturned && (
                                                        <Button 
                                                            type="primary" 
                                                            size="small" 
                                                            style={{ backgroundColor: '#2b6777', borderColor: '#2b6777', borderRadius: '4px' }}
                                                            onClick={() => handleReturnBook(item.id)}
                                                        >
                                                            Return
                                                        </Button>
                                                    )
                                                ].filter(Boolean)}
                                            >
                                                <List.Item.Meta
                                                    avatar={<Avatar icon={<BookOutlined />} style={{ backgroundColor: isReturned ? '#e2e8f0' : '#c8d8e4', color: '#2b6777' }} />}
                                                    title={<Text strong style={{ color: '#2b6777' }}>{item.bookTitle}</Text>}
                                                    description={
                                                        <Space direction="vertical" size={2}>
                                                            <Space size={12}>
                                                                <Text type="secondary">Issued: {item.issueDate}</Text>
                                                                <Text type="secondary">Due: {item.dueDate}</Text>
                                                                {item.returnDate && <Text type="secondary">Returned: {item.returnDate}</Text>}
                                                            </Space>
                                                            <Tag color={isReturned ? 'green' : item.status === 'OVERDUE' ? 'red' : 'blue'} style={{ borderRadius: '4px' }}>
                                                                {item.status}
                                                            </Tag>
                                                        </Space>
                                                    }
                                                />
                                            </List.Item>
                                        );
                                    }}
                                />
                            ) : (
                                <div style={{ padding: '24px 0', textAlign: 'center' }}>
                                    <Text type="secondary">You do not have any active or past borrowings. Browse the catalog to borrow books online!</Text>
                                </div>
                            )}
                        </Card>

                        {/* Favorites List Card */}
                        <Card 
                            title={<span><HeartFilled style={{ color: '#ff4d4f', marginRight: 8 }} />My Reading List (Favorites)</span>}
                            style={{ borderRadius: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}
                        >
                            {favoriteBooks.length > 0 ? (
                                <List
                                    itemLayout="horizontal"
                                    dataSource={favoriteBooks}
                                    renderItem={(book) => (
                                        <List.Item
                                            actions={[
                                                <Tooltip title="Remove Favorite" key="unfav">
                                                    <Button 
                                                        type="text" 
                                                        icon={<HeartFilled style={{ color: '#ff4d4f' }} />} 
                                                        onClick={() => handleRemoveFavorite(book.id)} 
                                                    />
                                                </Tooltip>
                                            ]}
                                        >
                                            <List.Item.Meta
                                                avatar={<Avatar icon={<BookOutlined />} style={{ backgroundColor: '#c8d8e4', color: '#2b6777' }} />}
                                                title={<Text strong style={{ color: '#2b6777' }}>{book.title}</Text>}
                                                description={
                                                    <Space size={12}>
                                                        <Text type="secondary">by {book.author}</Text>
                                                        <Tag color="cyan">{book.category}</Tag>
                                                    </Space>
                                                }
                                            />
                                        </List.Item>
                                    )}
                                />
                            ) : (
                                <div style={{ padding: '24px 0', textAlign: 'center' }}>
                                    <Text type="secondary">You haven't added any resources to your favorites yet. Browse the catalog to start building your reading list!</Text>
                                </div>
                            )}
                        </Card>
                    </Space>
                </Col>
            </Row>
        </div>
    );
};

export default Profile;
