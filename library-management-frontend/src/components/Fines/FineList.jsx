import { useState, useEffect, useContext, useCallback } from 'react';
import { Table, Button, Card, Typography, Tag, message, Modal } from 'antd';
import { DollarCircleOutlined } from '@ant-design/icons';
import { getAllFines, payFine, waiveFine } from '../../services/fineService';
import { AuthContext } from '../../context/AuthContext';

const { Title } = Typography;

const FineList = () => {
    const [fines, setFines] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
    const { user } = useContext(AuthContext);

    const isAdminOrLibrarian = user?.role === 'ADMIN' || user?.role === 'LIBRARIAN';

    const fetchFines = useCallback(async (page, size) => {
        await Promise.resolve();
        setLoading(true);
        try {
            if (isAdminOrLibrarian) {
                const response = await getAllFines(page - 1, size);
                if (response.data.success) {
                    setFines(response.data.data.content);
                    setPagination(prev => ({
                        ...prev,
                        current: page,
                        total: response.data.data.totalElements,
                    }));
                }
            }
        } catch {
            message.error('Failed to fetch fines');
        } finally {
            setLoading(false);
        }
    }, [isAdminOrLibrarian]);

    useEffect(() => {
        if (isAdminOrLibrarian) {
            const timer = setTimeout(() => {
                fetchFines(1, 10);
            }, 0);
            return () => clearTimeout(timer);
        }
    }, [isAdminOrLibrarian, fetchFines]);

    const handleTableChange = (newPagination) => {
        fetchFines(newPagination.current, newPagination.pageSize);
    };

    const handlePay = (id) => {
        Modal.confirm({
            title: 'Confirm Payment',
            content: 'Are you sure you want to mark this fine as paid?',
            onOk: async () => {
                try {
                    await payFine(id);
                    message.success('Fine marked as paid');
                    fetchFines(pagination.current, pagination.pageSize);
                } catch {
                    message.error('Failed to pay fine');
                }
            }
        });
    };

    const handleWaive = (id) => {
        Modal.confirm({
            title: 'Confirm Waive',
            content: 'Are you sure you want to waive this fine?',
            onOk: async () => {
                try {
                    await waiveFine(id);
                    message.success('Fine waived successfully');
                    fetchFines(pagination.current, pagination.pageSize);
                } catch {
                    message.error('Failed to waive fine');
                }
            }
        });
    };

    const columns = [
        { title: 'Member', dataIndex: 'memberName', key: 'memberName' },
        { title: 'Book', dataIndex: 'bookTitle', key: 'bookTitle' },
        { 
            title: 'Amount', 
            dataIndex: 'fineAmount', 
            key: 'fineAmount',
            render: (text) => `$${text}`
        },
        { title: 'Reason', dataIndex: 'reason', key: 'reason' },
        { title: 'Payment Date', dataIndex: 'paymentDate', key: 'paymentDate' },
        { 
            title: 'Status', 
            key: 'paymentStatus',
            render: (_, record) => {
                let color = record.paymentStatus === 'PAID' ? 'green' : record.paymentStatus === 'WAIVED' ? 'orange' : 'red';
                return <Tag color={color}>{record.paymentStatus}</Tag>;
            }
        },
    ];

    if (isAdminOrLibrarian) {
        columns.push({
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                record.paymentStatus === 'PENDING' && (
                    <div style={{ display: 'flex', gap: 8 }}>
                        <Button 
                            type="primary" 
                            size="small" 
                            icon={<DollarCircleOutlined />} 
                            onClick={() => handlePay(record.id)}
                        >
                            Pay
                        </Button>
                        <Button 
                            type="default" 
                            size="small" 
                            onClick={() => handleWaive(record.id)}
                        >
                            Waive
                        </Button>
                    </div>
                )
            ),
        });
    }

    return (
        <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <Title level={3}>Fine Management</Title>
            </div>

            <Table
                columns={columns}
                dataSource={fines}
                rowKey="id"
                pagination={pagination}
                loading={loading}
                onChange={handleTableChange}
            />
        </Card>
    );
};

export default FineList;
