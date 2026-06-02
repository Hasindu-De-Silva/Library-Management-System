import { useState, useEffect, useContext, useCallback } from 'react';
import { Table, Button, Input, Space, Card, Typography, Tag, Modal, Form, Select, InputNumber, message, Row, Col, Divider, Tooltip } from 'antd';
import { 
    PlusOutlined, 
    EditOutlined, 
    DeleteOutlined, 
    HeartOutlined, 
    HeartFilled, 
    FilterOutlined, 
    BookOutlined, 
    CompassOutlined, 
    TagOutlined, 
    AppstoreOutlined,
    ClockCircleOutlined
} from '@ant-design/icons';
import { getBooks, addBook, updateBook, deleteBook } from '../../services/bookService';
import { addFavorite, removeFavorite, getMemberById, getMemberByUserId } from '../../services/memberService';
import { placeHold } from '../../services/holdService';
import { issueBook } from '../../services/issueService';
import { AuthContext } from '../../context/AuthContext';

const { Title, Text } = Typography;
const { Option } = Select;

const BookList = () => {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
    
    // Facet Filter States
    const [searchText, setSearchText] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedMediaType, setSelectedMediaType] = useState('');
    const [selectedBranch, setSelectedBranch] = useState('');
    
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingBook, setEditingBook] = useState(null);
    const [form] = Form.useForm();
    const { user } = useContext(AuthContext);
    
    // Member profile for favorites list & hold placement
    const [memberProfile, setMemberProfile] = useState(null);

    const isAdminOrLibrarian = user?.role === 'ADMIN' || user?.role === 'LIBRARIAN';
    const isMember = user?.role === 'MEMBER';

    const fetchMemberProfile = useCallback(async () => {
        const memberIdToUse = user?.memberId;
        const userIdToUse = user?.userId;
        if (!memberIdToUse && !userIdToUse) return;

        try {
            const response = memberIdToUse
                ? await getMemberById(memberIdToUse)
                : await getMemberByUserId(userIdToUse);
            if (response.data.success) {
                setMemberProfile(response.data.data);
            }
        } catch (err) {
            console.error('Failed to load member profile details', err);
        }
    }, [user?.memberId, user?.userId]);

    const fetchBooks = useCallback(async (page, size, search, category, mediaType, branch) => {
        setLoading(true);
        try {
            const response = await getBooks(page - 1, size, search, category, mediaType, branch);
            if (response.data.success) {
                setBooks(response.data.data.content);
                setPagination(prev => ({
                    ...prev,
                    current: page,
                    total: response.data.data.totalElements,
                }));
            }
        } catch {
            message.error('Failed to fetch books catalog');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchBooks(1, 10, searchText, selectedCategory, selectedMediaType, selectedBranch);
        fetchMemberProfile();
    }, [fetchBooks, fetchMemberProfile, searchText, selectedCategory, selectedMediaType, selectedBranch]);

    const handleTableChange = (newPagination) => {
        fetchBooks(
            newPagination.current, 
            newPagination.pageSize, 
            searchText, 
            selectedCategory, 
            selectedMediaType, 
            selectedBranch
        );
    };

    const handleSearchChange = (e) => {
        setSearchText(e.target.value);
    };

    const handleResetFilters = () => {
        setSearchText('');
        setSelectedCategory('');
        setSelectedMediaType('');
        setSelectedBranch('');
        fetchBooks(1, pagination.pageSize, '', '', '', '');
    };

    const showModal = (book = null) => {
        setEditingBook(book);
        if (book) {
            form.setFieldsValue({
                ...book,
                mediaType: book.mediaType || 'BOOK'
            });
        } else {
            form.resetFields();
            form.setFieldsValue({ mediaType: 'BOOK', totalCopies: 1 });
        }
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        setIsModalVisible(false);
        form.resetFields();
        setEditingBook(null);
    };

    const handleSave = async (values) => {
        try {
            if (editingBook) {
                await updateBook(editingBook.id, values);
                message.success('Book updated successfully');
            } else {
                await addBook(values);
                message.success('Book added successfully');
            }
            setIsModalVisible(false);
            fetchBooks(pagination.current, pagination.pageSize, searchText, selectedCategory, selectedMediaType, selectedBranch);
        } catch (error) {
            message.error(error.response?.data?.message || 'Failed to save book');
        }
    };

    const handleDelete = (id) => {
        Modal.confirm({
            title: 'Are you sure you want to delete this book?',
            okText: 'Delete',
            okType: 'danger',
            cancelText: 'Cancel',
            onOk: async () => {
                try {
                    await deleteBook(id);
                    message.success('Book deleted successfully');
                    fetchBooks(pagination.current, pagination.pageSize, searchText, selectedCategory, selectedMediaType, selectedBranch);
                } catch {
                    message.error('Failed to delete book');
                }
            }
        });
    };

    const toggleFavorite = async (bookId) => {
        if (!memberProfile) {
            message.warning('Member profile not loaded yet. Please try again.');
            return;
        }
        const isFav = memberProfile.favorites?.includes(bookId);
        try {
            if (isFav) {
                await removeFavorite(memberProfile.id, bookId);
                message.success('Removed from reading list');
            } else {
                await addFavorite(memberProfile.id, bookId);
                message.success('Added to reading list');
            }
            fetchMemberProfile();
        } catch {
            message.error('Failed to update favorites');
        }
    };

    const handlePlaceHold = async (bookId) => {
        if (!memberProfile) {
            message.warning('Only active members can reserve books');
            return;
        }
        Modal.confirm({
            title: 'Reserve Book',
            content: 'This book has no copies available. Would you like to place a hold request? You will be auto-allocated a copy when returned.',
            okText: 'Place Hold',
            cancelText: 'Cancel',
            onOk: async () => {
                try {
                    await placeHold(bookId, memberProfile.id);
                    message.success('Hold reservation placed successfully!');
                    fetchBooks(pagination.current, pagination.pageSize, searchText, selectedCategory, selectedMediaType, selectedBranch);
                } catch (error) {
                    message.error(error.response?.data?.message || 'Failed to place hold request');
                }
            }
        });
    };

    const handleBorrow = async (bookId) => {
        if (!memberProfile) {
            message.warning('Only active members can borrow books');
            return;
        }
        Modal.confirm({
            title: 'Borrow Book',
            content: 'Are you sure you want to borrow this book? You will have 14 days to return it.',
            okText: 'Get Book',
            cancelText: 'Cancel',
            onOk: async () => {
                try {
                    await issueBook(bookId, memberProfile.id);
                    message.success('Book borrowed successfully! You can track this in your profile.');
                    fetchBooks(pagination.current, pagination.pageSize, searchText, selectedCategory, selectedMediaType, selectedBranch);
                    fetchMemberProfile();
                } catch (error) {
                    message.error(error.response?.data?.message || 'Failed to borrow book');
                }
            }
        });
    };

    // Columns structure
    const columns = [
        { 
            title: 'Book Info', 
            key: 'bookInfo',
            width: '35%',
            render: (_, record) => (
                <Space direction="vertical" size={2}>
                    <Text strong style={{ fontSize: '15px', color: '#2b6777' }}>{record.title}</Text>
                    <Text type="secondary" style={{ fontSize: '13px' }}>by {record.author}</Text>
                    {record.issn && <Text type="secondary" style={{ fontSize: '11px' }}>ISSN: {record.issn}</Text>}
                </Space>
            )
        },
        { 
            title: 'Media Type', 
            dataIndex: 'mediaType', 
            key: 'mediaType', 
            width: '15%',
            render: (type) => {
                let color = 'blue';
                if (type === 'JOURNAL') color = 'purple';
                if (type === 'MULTIMEDIA') color = 'orange';
                return <Tag color={color} style={{ borderRadius: '4px', fontWeight: 5 }}>{type}</Tag>;
            }
        },
        { title: 'Category', dataIndex: 'category', key: 'category', width: '15%' },
        { 
            title: 'Branch Location', 
            dataIndex: 'branchLocation', 
            key: 'branchLocation', 
            width: '15%',
            render: (loc) => loc ? (
                <Space size={4}>
                    <CompassOutlined style={{ color: '#52ab98' }} />
                    <Text style={{ fontSize: '13px' }}>{loc}</Text>
                </Space>
            ) : <Text type="secondary">-</Text>
        },
        { 
            title: 'Availability', 
            key: 'availability',
            width: '10%',
            render: (_, record) => {
                const isAvailable = record.availableCopies > 0;
                return (
                    <Tooltip title={`${record.availableCopies} available out of ${record.totalCopies}`}>
                        <Tag color={isAvailable ? 'green' : 'red'} style={{ borderRadius: '4px' }}>
                            {record.availableCopies} / {record.totalCopies}
                        </Tag>
                    </Tooltip>
                );
            }
        },
    ];

    // Actions column
    columns.push({
        title: 'Actions',
        key: 'actions',
        width: '15%',
        render: (_, record) => {
            const isFav = memberProfile?.favorites?.includes(record.id);
            return (
                <Space size="middle">
                    {user && (
                        <Tooltip title={isFav ? "Remove from Favorites" : "Add to Favorites"}>
                            <Button 
                                type="text" 
                                icon={isFav ? <HeartFilled style={{ color: '#ff4d4f' }} /> : <HeartOutlined />} 
                                onClick={() => toggleFavorite(record.id)} 
                            />
                        </Tooltip>
                    )}
                    {user && record.availableCopies <= 0 && (
                        <Tooltip title="Place Reservation Hold">
                            <Button 
                                type="primary" 
                                size="small"
                                icon={<ClockCircleOutlined />} 
                                style={{ backgroundColor: '#52ab98', borderColor: '#52ab98' }}
                                onClick={() => handlePlaceHold(record.id)}
                            >
                                Hold
                            </Button>
                        </Tooltip>
                    )}
                    {user && record.availableCopies > 0 && (
                        <Tooltip title="Borrow this Book">
                            <Button 
                                type="primary" 
                                size="small"
                                icon={<BookOutlined />} 
                                style={{ backgroundColor: '#2b6777', borderColor: '#2b6777', borderRadius: '4px' }}
                                onClick={() => handleBorrow(record.id)}
                            >
                                Get Book
                            </Button>
                        </Tooltip>
                    )}
                    {isAdminOrLibrarian && (
                        <>
                            <Button type="text" icon={<EditOutlined />} onClick={() => showModal(record)} />
                            <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)} />
                        </>
                    )}
                </Space>
            );
        },
    });

    return (
        <div style={{ padding: '0px' }}>
            <Row gutter={[24, 24]}>
                {/* Sidebar Filter Facets */}
                <Col xs={24} lg={6}>
                    <Card 
                        title={
                            <Space>
                                <FilterOutlined style={{ color: '#2b6777' }} />
                                <span>Filter Catalog</span>
                            </Space>
                        }
                        style={{ 
                            borderRadius: '16px', 
                            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                            position: 'sticky',
                            top: 24
                        }}
                        extra={
                            <Button type="link" onClick={handleResetFilters} style={{ padding: 0, color: '#52ab98' }}>
                                Reset
                            </Button>
                        }
                    >
                        <Space direction="vertical" size={16} style={{ width: '100%' }}>
                            <div>
                                <Text strong style={{ display: 'block', marginBottom: 8 }}><BookOutlined /> Search Keyword</Text>
                                <Input 
                                    placeholder="Title, author, or ISBN..." 
                                    value={searchText}
                                    onChange={handleSearchChange}
                                    allowClear
                                />
                            </div>

                            <Divider style={{ margin: '8px 0' }} />

                            <div>
                                <Text strong style={{ display: 'block', marginBottom: 8 }}><AppstoreOutlined /> Media Type</Text>
                                <Select 
                                    placeholder="Any Media Type" 
                                    style={{ width: '100%' }}
                                    value={selectedMediaType}
                                    onChange={setSelectedMediaType}
                                    allowClear
                                >
                                    <Option value="BOOK">Book</Option>
                                    <Option value="JOURNAL">Journal</Option>
                                    <Option value="MULTIMEDIA">Multimedia</Option>
                                </Select>
                            </div>

                            <div>
                                <Text strong style={{ display: 'block', marginBottom: 8 }}><TagOutlined /> Category</Text>
                                <Select 
                                    placeholder="Any Category" 
                                    style={{ width: '100%' }}
                                    value={selectedCategory}
                                    onChange={setSelectedCategory}
                                    allowClear
                                >
                                    <Option value="Fiction">Fiction</Option>
                                    <Option value="Non-Fiction">Non-Fiction</Option>
                                    <Option value="Science">Science</Option>
                                    <Option value="History">History</Option>
                                    <Option value="Technology">Technology</Option>
                                </Select>
                            </div>

                            <div>
                                <Text strong style={{ display: 'block', marginBottom: 8 }}><CompassOutlined /> Branch Location</Text>
                                <Select 
                                    placeholder="Any Branch" 
                                    style={{ width: '100%' }}
                                    value={selectedBranch}
                                    onChange={setSelectedBranch}
                                    allowClear
                                >
                                    <Option value="Main Branch">Main Branch</Option>
                                    <Option value="Science Branch">Science Branch</Option>
                                    <Option value="Medical Branch">Medical Branch</Option>
                                    <Option value="Engineering Branch">Engineering Branch</Option>
                                    <Option value="West Wing">West Wing</Option>
                                </Select>
                            </div>
                        </Space>
                    </Card>
                </Col>

                {/* Main Catalog View */}
                <Col xs={24} lg={18}>
                    <Card style={{ borderRadius: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <Title level={3} style={{ margin: 0, color: '#2b6777' }}>Resource Catalog</Title>
                            {isAdminOrLibrarian && (
                                <Button 
                                    type="primary" 
                                    icon={<PlusOutlined />} 
                                    onClick={() => showModal()}
                                    style={{ backgroundColor: '#2b6777', borderColor: '#2b6777', borderRadius: '6px' }}
                                >
                                    Add Catalog Item
                                </Button>
                            )}
                        </div>

                        <Table
                            columns={columns}
                            dataSource={books}
                            rowKey="id"
                            pagination={pagination}
                            loading={loading}
                            onChange={handleTableChange}
                            style={{ cursor: 'pointer' }}
                            rowClassName="catalog-row"
                        />
                    </Card>
                </Col>
            </Row>

            {/* Modal for adding/editing a book */}
            <Modal
                title={editingBook ? "Edit Catalog Item" : "Add New Catalog Item"}
                open={isModalVisible}
                onCancel={handleCancel}
                onOk={() => form.submit()}
                destroyOnClose
            >
                <Form form={form} layout="vertical" onFinish={handleSave}>
                    <Form.Item name="title" label="Title" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    
                    <Form.Item name="author" label="Author" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="isbn" label="ISBN" rules={[{ required: true }]}>
                                <Input />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="issn" label="ISSN (Optional - for Journals)">
                                <Input />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="mediaType" label="Media Type" rules={[{ required: true }]}>
                                <Select onChange={(val) => {
                                    if (val !== 'JOURNAL') {
                                        form.setFieldsValue({ issn: '' });
                                    }
                                }}>
                                    <Option value="BOOK">Book</Option>
                                    <Option value="JOURNAL">Journal</Option>
                                    <Option value="MULTIMEDIA">Multimedia</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="category" label="Category" rules={[{ required: true }]}>
                                <Select>
                                    <Option value="Fiction">Fiction</Option>
                                    <Option value="Non-Fiction">Non-Fiction</Option>
                                    <Option value="Science">Science</Option>
                                    <Option value="History">History</Option>
                                    <Option value="Technology">Technology</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="publisher" label="Publisher">
                                <Input />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="branchLocation" label="Library Branch">
                                <Select placeholder="Select library branch">
                                    <Option value="Main Branch">Main Branch</Option>
                                    <Option value="Science Branch">Science Branch</Option>
                                    <Option value="Medical Branch">Medical Branch</Option>
                                    <Option value="Engineering Branch">Engineering Branch</Option>
                                    <Option value="West Wing">West Wing</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={8}>
                            <Form.Item name="publicationYear" label="Publication Year">
                                <InputNumber style={{ width: '100%' }} />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="totalCopies" label="Total Copies" rules={[{ required: true }]}>
                                <InputNumber min={1} style={{ width: '100%' }} />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="price" label="Price (Purchase Cost)">
                                <InputNumber min={0} style={{ width: '100%' }} prefix="$" />
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>
        </div>
    );
};

export default BookList;
