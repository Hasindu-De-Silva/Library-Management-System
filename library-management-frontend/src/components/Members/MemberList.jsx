import { useState, useEffect, useCallback } from 'react';
import { Table, Button, Input, Space, Card, Typography, Tag, Modal, Form, Select, message } from 'antd';
import { EditOutlined, DeleteOutlined, UserOutlined } from '@ant-design/icons';
import { getMembers, updateMember, deleteMember } from '../../services/memberService';

const { Title, Text } = Typography;
const { Option } = Select;

const MemberList = () => {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingMember, setEditingMember] = useState(null);
    const [form] = Form.useForm();

    const fetchMembers = useCallback(async (page, size) => {
        setLoading(true);
        try {
            const response = await getMembers(page - 1, size);
            if (response.data.success) {
                setMembers(response.data.data.content);
                setPagination(prev => ({
                    ...prev,
                    current: page,
                    total: response.data.data.totalElements,
                }));
            }
        } catch {
            message.error('Failed to fetch members registry');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchMembers(1, 10);
    }, [fetchMembers]);

    const handleTableChange = (newPagination) => {
        fetchMembers(newPagination.current, newPagination.pageSize);
    };

    const showModal = (member) => {
        setEditingMember(member);
        form.setFieldsValue({
            ...member,
            patronType: member.patronType || 'PUBLIC'
        });
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        setIsModalVisible(false);
        form.resetFields();
        setEditingMember(null);
    };

    const handleSave = async (values) => {
        try {
            await updateMember(editingMember.id, values);
            message.success('Member profile updated successfully');
            setIsModalVisible(false);
            fetchMembers(pagination.current, pagination.pageSize);
        } catch (error) {
            message.error(error.response?.data?.message || 'Failed to update member');
        }
    };

    const handleDelete = (id) => {
        Modal.confirm({
            title: 'Delete Member Account',
            content: 'Are you sure you want to deactivate and remove this member profile? This action is permanent.',
            okText: 'Delete',
            okType: 'danger',
            cancelText: 'Cancel',
            onOk: async () => {
                try {
                    await deleteMember(id);
                    message.success('Member profile deleted');
                    fetchMembers(pagination.current, pagination.pageSize);
                } catch {
                    message.error('Failed to delete member profile');
                }
            }
        });
    };

    const columns = [
        { 
            title: 'Full Name', 
            dataIndex: 'fullName', 
            key: 'fullName',
            render: (text) => <Text strong style={{ color: '#2b6777' }}>{text}</Text>
        },
        { title: 'Email', dataIndex: 'email', key: 'email' },
        { title: 'Phone', dataIndex: 'phone', key: 'phone' },
        {
            title: 'Patron Category',
            dataIndex: 'patronType',
            key: 'patronType',
            render: (type) => {
                let color = 'orange';
                if (type === 'STUDENT') color = 'blue';
                if (type === 'FACULTY') color = 'purple';
                return <Tag color={color} style={{ fontWeight: 5, borderRadius: '4px' }}>{type || 'PUBLIC'}</Tag>;
            }
        },
        { 
            title: 'Status', 
            key: 'status',
            render: (_, record) => {
                let color = record.status === 'ACTIVE' ? 'green' : record.status === 'SUSPENDED' ? 'red' : 'default';
                return <Tag color={color} style={{ borderRadius: '4px' }}>{record.status}</Tag>;
            }
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <Space size="middle">
                    <Button type="text" icon={<EditOutlined />} onClick={() => showModal(record)} />
                    <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)} />
                </Space>
            ),
        }
    ];

    return (
        <Card style={{ borderRadius: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <Title level={3} style={{ margin: 0, color: '#2b6777' }}>Member Registry</Title>
            </div>

            <Table
                columns={columns}
                dataSource={members}
                rowKey="id"
                pagination={pagination}
                loading={loading}
                onChange={handleTableChange}
            />

            <Modal
                title="Update Member Profile"
                open={isModalVisible}
                onCancel={handleCancel}
                onOk={() => form.submit()}
                destroyOnClose
            >
                <Form form={form} layout="vertical" onFinish={handleSave}>
                    <Form.Item name="fullName" label="Full Name" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    
                    <Form.Item name="phone" label="Phone Number">
                        <Input />
                    </Form.Item>

                    <Form.Item name="patronType" label="Patron Category" rules={[{ required: true }]}>
                        <Select>
                            <Option value="STUDENT">Student</Option>
                            <Option value="FACULTY">Faculty</Option>
                            <Option value="PUBLIC">Public Visitor</Option>
                        </Select>
                    </Form.Item>
                    
                    <Form.Item name="address" label="Home Address">
                        <Input.TextArea rows={2} />
                    </Form.Item>
                    
                    <Form.Item name="status" label="Account Status" rules={[{ required: true }]}>
                        <Select>
                            <Option value="ACTIVE">Active</Option>
                            <Option value="INACTIVE">Inactive</Option>
                            <Option value="SUSPENDED">Suspended</Option>
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>
        </Card>
    );
};

export default MemberList;
