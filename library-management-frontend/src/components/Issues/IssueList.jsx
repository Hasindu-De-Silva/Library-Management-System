import { useState, useEffect, useContext, useCallback } from 'react';
import { Table, Button, Card, Typography, Tag, message, Modal, InputNumber, Form } from 'antd';
import { SyncOutlined, CheckCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { getAllIssues, returnBook, issueBook, getMemberIssues } from '../../services/issueService';
import { AuthContext } from '../../context/AuthContext';

const { Title } = Typography;

const IssueList = () => {
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
    const { user } = useContext(AuthContext);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();

    const isAdminOrLibrarian = user?.role === 'ADMIN' || user?.role === 'LIBRARIAN';

    const fetchIssues = useCallback(async (page, size) => {
        await Promise.resolve();
        setLoading(true);
        try {
            let response;
            if (isAdminOrLibrarian) {
                response = await getAllIssues(page - 1, size);
            } else if (user?.memberId) {
                response = await getMemberIssues(user.memberId, page - 1, size);
            } else {
                message.error('Member profile not loaded. Please try again.');
                setLoading(false);
                return;
            }

            if (response.data.success) {
                setIssues(response.data.data.content);
                setPagination(prev => ({
                    ...prev,
                    current: page,
                    total: response.data.data.totalElements,
                }));
            }
        } catch {
            message.error('Failed to fetch issues');
        } finally {
            setLoading(false);
        }
    }, [isAdminOrLibrarian, user?.memberId]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchIssues(1, 10);
        }, 0);
        return () => clearTimeout(timer);
    }, [fetchIssues]);

    const handleTableChange = (newPagination) => {
        fetchIssues(newPagination.current, newPagination.pageSize);
    };

    const handleReturn = (id) => {
        Modal.confirm({
            title: 'Confirm Book Return',
            icon: <ExclamationCircleOutlined />,
            content: 'Are you sure you want to process the return for this book?',
            onOk: async () => {
                try {
                    await returnBook(id);
                    message.success('Book returned successfully');
                    fetchIssues(pagination.current, pagination.pageSize);
                } catch (error) {
                    message.error(error.response?.data?.message || 'Failed to return book');
                }
            }
        });
    };

    const handleIssueBook = async (values) => {
        try {
            await issueBook(values.bookId, values.memberId);
            message.success('Book issued successfully');
            setIsModalVisible(false);
            form.resetFields();
            fetchIssues(pagination.current, pagination.pageSize);
        } catch (error) {
            message.error(error.response?.data?.message || 'Failed to issue book');
        }
    };

    const columns = [
        { title: 'Book Title', dataIndex: 'bookTitle', key: 'bookTitle' },
        { title: 'Member Name', dataIndex: 'memberName', key: 'memberName' },
        { title: 'Issue Date', dataIndex: 'issueDate', key: 'issueDate' },
        { title: 'Due Date', dataIndex: 'dueDate', key: 'dueDate' },
        { title: 'Return Date', dataIndex: 'returnDate', key: 'returnDate' },
        { 
            title: 'Status', 
            key: 'status',
            render: (_, record) => {
                let color = record.status === 'RETURNED' ? 'green' : record.status === 'OVERDUE' ? 'red' : 'blue';
                return <Tag color={color}>{record.status}</Tag>;
            }
        },
    ];

    if (isAdminOrLibrarian || user?.role === 'MEMBER') {
        columns.push({
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                record.status !== 'RETURNED' && (
                    <Button 
                        type="primary" 
                        size="small" 
                        icon={<CheckCircleOutlined />} 
                        onClick={() => handleReturn(record.id)}
                    >
                        Return
                    </Button>
                )
            ),
        });
    }

    return (
        <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <Title level={3}>Issue & Return Log</Title>
                {isAdminOrLibrarian && (
                    <Button type="primary" icon={<SyncOutlined />} onClick={() => setIsModalVisible(true)}>
                        Issue Book
                    </Button>
                )}
            </div>

            <Table
                columns={columns}
                dataSource={issues}
                rowKey="id"
                pagination={pagination}
                loading={loading}
                onChange={handleTableChange}
            />

            <Modal
                title="Issue Book"
                open={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                onOk={() => form.submit()}
            >
                <Form form={form} layout="vertical" onFinish={handleIssueBook}>
                    <Form.Item name="bookId" label="Book ID" rules={[{ required: true }]}>
                        <InputNumber style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item name="memberId" label="Member ID" rules={[{ required: true }]}>
                        <InputNumber style={{ width: '100%' }} />
                    </Form.Item>
                </Form>
            </Modal>
        </Card>
    );
};

export default IssueList;
