import { useState, useEffect, useCallback } from 'react';
import { Table, Button, Input, Space, Card, Typography, Tag, Modal, Form, Select, InputNumber, Tabs, Row, Col, Statistic, message } from 'antd';
import { 
    PlusOutlined, 
    ShopOutlined, 
    FileTextOutlined, 
    DollarOutlined, 
    BarChartOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined
} from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { 
    getAllVendors, 
    createVendor, 
    updateVendor, 
    deleteVendor, 
    getAllOrders, 
    createOrder, 
    updateOrder, 
    getBudgetByDepartment, 
    getBudgetByCategory 
} from '../../services/acquisitionService';

const { Title, Text } = Typography;
const { Option } = Select;

// Modern Premium Palette Colors
const COLORS = ['#2b6777', '#52ab98', '#c8d8e4', '#e28743', '#8d5524', '#c39797'];

const AcquisitionList = () => {
    const [vendors, setVendors] = useState([]);
    const [orders, setOrders] = useState([]);
    const [budgetDept, setBudgetDept] = useState([]);
    const [budgetCat, setBudgetCat] = useState([]);
    const [loading, setLoading] = useState(false);
    
    // Vendor Modal States
    const [isVendorModalVisible, setIsVendorModalVisible] = useState(false);
    const [editingVendor, setEditingVendor] = useState(null);
    const [vendorForm] = Form.useForm();
    
    // Order Modal States
    const [isOrderModalVisible, setIsOrderModalVisible] = useState(false);
    const [orderForm] = Form.useForm();

    // Order Update States (for updating status / invoice / payment)
    const [isUpdateModalVisible, setIsUpdateModalVisible] = useState(false);
    const [updatingOrderRecord, setUpdatingOrderRecord] = useState(null);
    const [updateForm] = Form.useForm();

    const fetchAllData = useCallback(async () => {
        setLoading(true);
        try {
            const [vendorsRes, ordersRes, deptRes, catRes] = await Promise.all([
                getAllVendors(),
                getAllOrders(),
                getBudgetByDepartment(),
                getBudgetByCategory()
            ]);

            if (vendorsRes.data.success) setVendors(vendorsRes.data.data);
            if (ordersRes.data.success) setOrders(ordersRes.data.data);
            
            if (deptRes.data.success) {
                const data = Object.entries(deptRes.data.data).map(([name, value]) => ({ name, value }));
                setBudgetDept(data);
            }
            if (catRes.data.success) {
                const data = Object.entries(catRes.data.data).map(([name, value]) => ({ name, value }));
                setBudgetCat(data);
            }
        } catch {
            message.error('Failed to retrieve acquisitions data');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAllData();
    }, [fetchAllData]);

    // Vendor CRUD operations
    const showVendorModal = (vendor = null) => {
        setEditingVendor(vendor);
        if (vendor) {
            vendorForm.setFieldsValue(vendor);
        } else {
            vendorForm.resetFields();
        }
        setIsVendorModalVisible(true);
    };

    const handleVendorSave = async (values) => {
        try {
            if (editingVendor) {
                await updateVendor(editingVendor.id, values);
                message.success('Vendor contact updated');
            } else {
                await createVendor(values);
                message.success('Vendor added successfully');
            }
            setIsVendorModalVisible(false);
            fetchAllData();
        } catch {
            message.error('Failed to save vendor');
        }
    };

    const handleVendorDelete = (id) => {
        Modal.confirm({
            title: 'Delete Vendor',
            content: 'Are you sure you want to remove this vendor from your contacts list?',
            okType: 'danger',
            onOk: async () => {
                try {
                    await deleteVendor(id);
                    message.success('Vendor removed successfully');
                    fetchAllData();
                } catch {
                    message.error('Failed to remove vendor');
                }
            }
        });
    };

    // Purchase Order creation
    const showOrderModal = () => {
        orderForm.resetFields();
        orderForm.setFieldsValue({ quantity: 1, pricePerUnit: 10 });
        setIsOrderModalVisible(true);
    };

    const handleOrderSave = async (values) => {
        try {
            await createOrder(values);
            message.success('Purchase order created successfully');
            setIsOrderModalVisible(false);
            fetchAllData();
        } catch (error) {
            message.error(error.response?.data?.message || 'Failed to create purchase order');
        }
    };

    // Update PO Status, Invoice & Payment
    const showUpdateModal = (record) => {
        setUpdatingOrderRecord(record);
        updateForm.setFieldsValue({
            status: record.status,
            paymentStatus: record.paymentStatus,
            invoiceNumber: record.invoiceNumber
        });
        setIsUpdateModalVisible(true);
    };

    const handleUpdateSave = async (values) => {
        try {
            await updateOrder(updatingOrderRecord.id, values);
            message.success('Order logistics updated');
            setIsUpdateModalVisible(false);
            fetchAllData();
        } catch {
            message.error('Failed to update order status');
        }
    };

    // Computations for KPI
    const totalSpent = orders
        .filter(o => o.status !== 'CANCELLED')
        .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const activeOrders = orders.filter(o => o.status === 'ORDERED').length;

    // Vendors columns
    const vendorColumns = [
        { title: 'Vendor Name', dataIndex: 'name', key: 'name', width: '25%', render: (text) => <Text strong style={{ color: '#2b6777' }}>{text}</Text> },
        { title: 'Email Address', dataIndex: 'contactEmail', key: 'contactEmail', width: '25%' },
        { title: 'Phone', dataIndex: 'phone', key: 'phone', width: '20%' },
        { title: 'Address', dataIndex: 'address', key: 'address', width: '20%' },
        { 
            title: 'Actions', 
            key: 'actions', 
            width: '10%',
            render: (_, record) => (
                <Space>
                    <Button type="text" icon={<PlusOutlined style={{ transform: 'rotate(45deg)' }} />} onClick={() => showVendorModal(record)} />
                    <Button type="text" danger icon={<CloseCircleOutlined />} onClick={() => handleVendorDelete(record.id)} />
                </Space>
            )
        }
    ];

    // PO columns
    const orderColumns = [
        { 
            title: 'Order Details', 
            key: 'orderDetails',
            width: '30%',
            render: (_, record) => (
                <Space direction="vertical" size={2}>
                    <Text strong style={{ color: '#2b6777' }}>{record.title}</Text>
                    <Text type="secondary" style={{ fontSize: '12px' }}>Vendor: {record.vendorName || '-'}</Text>
                    {record.invoiceNumber && <Text type="secondary" style={{ fontSize: '11px' }}>Invoice: {record.invoiceNumber}</Text>}
                </Space>
            )
        },
        { title: 'Department', dataIndex: 'department', key: 'department', width: '15%' },
        { title: 'Category', dataIndex: 'category', key: 'category', width: '10%' },
        { 
            title: 'Financials', 
            key: 'financials', 
            width: '15%',
            render: (_, record) => (
                <Space direction="vertical" size={2}>
                    <Text strong>${record.totalAmount?.toFixed(2)}</Text>
                    <Text type="secondary" style={{ fontSize: '11px' }}>{record.quantity} @ ${record.pricePerUnit?.toFixed(2)}</Text>
                </Space>
            )
        },
        { 
            title: 'Status', 
            dataIndex: 'status', 
            key: 'status', 
            width: '12%',
            render: (status) => {
                let color = 'gold';
                if (status === 'RECEIVED') color = 'green';
                if (status === 'CANCELLED') color = 'red';
                return <Tag color={color}>{status}</Tag>;
            }
        },
        { 
            title: 'Invoice Payment', 
            dataIndex: 'paymentStatus', 
            key: 'paymentStatus', 
            width: '12%',
            render: (status) => {
                let color = 'orange';
                if (status === 'PAID') color = 'blue';
                return <Tag color={color}>{status}</Tag>;
            }
        },
        { 
            title: 'Logistics', 
            key: 'logistics', 
            width: '6%',
            render: (_, record) => (
                <Button type="link" onClick={() => showUpdateModal(record)}>Update</Button>
            )
        }
    ];

    const tabItems = [
        {
            key: '1',
            label: <span><BarChartOutlined />Analytics Dashboard</span>,
            children: (
                <div style={{ marginTop: 16 }}>
                    <Row gutter={[24, 24]}>
                        <Col xs={24} sm={8}>
                            <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                                <Statistic 
                                    title="Total Budget Spent" 
                                    value={totalSpent} 
                                    precision={2} 
                                    prefix={<DollarOutlined style={{ color: '#52ab98' }} />} 
                                    valueStyle={{ color: '#2b6777' }}
                                />
                            </Card>
                        </Col>
                        <Col xs={24} sm={8}>
                            <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                                <Statistic 
                                    title="Active Purchase Orders" 
                                    value={activeOrders} 
                                    prefix={<FileTextOutlined style={{ color: '#2b6777' }} />} 
                                    valueStyle={{ color: '#e28743' }}
                                />
                            </Card>
                        </Col>
                        <Col xs={24} sm={8}>
                            <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                                <Statistic 
                                    title="Registered Vendors" 
                                    value={vendors.length} 
                                    prefix={<ShopOutlined style={{ color: '#2b6777' }} />} 
                                    valueStyle={{ color: '#52ab98' }}
                                />
                            </Card>
                        </Col>
                    </Row>

                    <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
                        <Col xs={24} lg={12}>
                            <Card title="Departmental Budget Allocations" style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
                                {budgetDept.length > 0 ? (
                                    <div style={{ height: 280 }}>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={budgetDept} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                                                <XAxis dataKey="name" stroke="#888888" tickLine={false} />
                                                <YAxis stroke="#888888" tickLine={false} />
                                                <RechartsTooltip formatter={(value) => [`$${value}`, 'Spent']} />
                                                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                                    {budgetDept.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : (
                                    <div style={{ padding: '40px 0', textAlign: 'center' }}><Text type="secondary">No budget data available</Text></div>
                                )}
                            </Card>
                        </Col>

                        <Col xs={24} lg={12}>
                            <Card title="Expense Share by Category" style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
                                {budgetCat.length > 0 ? (
                                    <Row align="middle" justify="center" style={{ height: 280 }}>
                                        <Col xs={24} sm={12} style={{ height: '100%' }}>
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie
                                                        data={budgetCat}
                                                        cx="50%"
                                                        cy="50%"
                                                        innerRadius={60}
                                                        outerRadius={90}
                                                        paddingAngle={5}
                                                        dataKey="value"
                                                    >
                                                        {budgetCat.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                        ))}
                                                    </Pie>
                                                    <RechartsTooltip formatter={(value) => [`$${value}`, 'Cost']} />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </Col>
                                        <Col xs={24} sm={12}>
                                            <Space direction="vertical" size={10}>
                                                {budgetCat.map((item, index) => (
                                                    <Space key={item.name} size={8}>
                                                        <span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: '50%', backgroundColor: COLORS[index % COLORS.length] }}></span>
                                                        <Text strong>{item.name}:</Text>
                                                        <Text type="secondary">${item.value.toFixed(2)}</Text>
                                                    </Space>
                                                ))}
                                            </Space>
                                        </Col>
                                    </Row>
                                ) : (
                                    <div style={{ padding: '40px 0', textAlign: 'center' }}><Text type="secondary">No budget data available</Text></div>
                                )}
                            </Card>
                        </Col>
                    </Row>
                </div>
            )
        },
        {
            key: '2',
            label: <span><FileTextOutlined />Purchase Orders</span>,
            children: (
                <div style={{ marginTop: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                        <Title level={4} style={{ color: '#2b6777', margin: 0 }}>Logistics & Ordering Ledger</Title>
                        <Button 
                            type="primary" 
                            icon={<PlusOutlined />} 
                            style={{ backgroundColor: '#2b6777', borderColor: '#2b6777' }}
                            onClick={showOrderModal}
                        >
                            Log Order
                        </Button>
                    </div>
                    <Table
                        columns={orderColumns}
                        dataSource={orders}
                        rowKey="id"
                        loading={loading}
                        pagination={{ pageSize: 8 }}
                    />
                </div>
            )
        },
        {
            key: '3',
            label: <span><ShopOutlined />Vendor Directory</span>,
            children: (
                <div style={{ marginTop: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                        <Title level={4} style={{ color: '#2b6777', margin: 0 }}>Supplier Partnerships</Title>
                        <Button 
                            type="primary" 
                            icon={<PlusOutlined />} 
                            style={{ backgroundColor: '#52ab98', borderColor: '#52ab98' }}
                            onClick={() => showVendorModal()}
                        >
                            Add Vendor
                        </Button>
                    </div>
                    <Table
                        columns={vendorColumns}
                        dataSource={vendors}
                        rowKey="id"
                        loading={loading}
                        pagination={{ pageSize: 8 }}
                    />
                </div>
            )
        }
    ];

    return (
        <Card style={{ borderRadius: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
            <Tabs defaultActiveKey="1" items={tabItems} />

            {/* Vendor Management Modal */}
            <Modal
                title={editingVendor ? "Edit Vendor Details" : "Add Vendor Partner"}
                open={isVendorModalVisible}
                onCancel={() => setIsVendorModalVisible(false)}
                onOk={() => vendorForm.submit()}
                destroyOnClose
            >
                <Form form={vendorForm} layout="vertical" onFinish={handleVendorSave}>
                    <Form.Item name="name" label="Vendor Name" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="contactEmail" label="Contact Email" rules={[{ required: true, type: 'email' }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="phone" label="Phone Number" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="address" label="Mailing Address">
                        <Input.TextArea rows={2} />
                    </Form.Item>
                </Form>
            </Modal>

            {/* Purchase Order Modal */}
            <Modal
                title="Create Acquisition Order"
                open={isOrderModalVisible}
                onCancel={() => setIsOrderModalVisible(false)}
                onOk={() => orderForm.submit()}
                destroyOnClose
            >
                <Form form={orderForm} layout="vertical" onFinish={handleOrderSave}>
                    <Form.Item name="vendorId" label="Select Vendor" rules={[{ required: true }]}>
                        <Select placeholder="Choose vendor supplier">
                            {vendors.map(v => (
                                <Option key={v.id} value={v.id}>{v.name}</Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Form.Item name="title" label="Item/Book Title" rules={[{ required: true }]}>
                        <Input placeholder="e.g. Introduction to Algorithms" />
                    </Form.Item>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="department" label="Department Allocation" rules={[{ required: true }]}>
                                <Select placeholder="Choose department">
                                    <Option value="Computer Science">Computer Science</Option>
                                    <Option value="Physics">Physics</Option>
                                    <Option value="Mathematics">Mathematics</Option>
                                    <Option value="Chemistry">Chemistry</Option>
                                    <Option value="Humanities">Humanities</Option>
                                    <Option value="Engineering">Engineering</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="category" label="Category Type" rules={[{ required: true }]}>
                                <Select placeholder="Select category">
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
                            <Form.Item name="quantity" label="Order Quantity" rules={[{ required: true }]}>
                                <InputNumber min={1} style={{ width: '100%' }} />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="pricePerUnit" label="Price Per Unit ($)" rules={[{ required: true }]}>
                                <InputNumber min={0.01} precision={2} style={{ width: '100%' }} />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item name="invoiceNumber" label="Invoice Reference Number (Optional)">
                        <Input />
                    </Form.Item>
                </Form>
            </Modal>

            {/* Logistics Status Update Modal */}
            <Modal
                title="Update Logistics status"
                open={isUpdateModalVisible}
                onCancel={() => setIsUpdateModalVisible(false)}
                onOk={() => updateForm.submit()}
                destroyOnClose
            >
                <Form form={updateForm} layout="vertical" onFinish={handleUpdateSave}>
                    <Form.Item name="status" label="Logistics Order Status" rules={[{ required: true }]}>
                        <Select>
                            <Option value="ORDERED">ORDERED</Option>
                            <Option value="RECEIVED">RECEIVED (Auto increases catalogue copies)</Option>
                            <Option value="CANCELLED">CANCELLED (Refund budget)</Option>
                        </Select>
                    </Form.Item>
                    <Form.Item name="paymentStatus" label="Payment Verification" rules={[{ required: true }]}>
                        <Select>
                            <Option value="UNPAID">UNPAID</Option>
                            <Option value="PAID">PAID</Option>
                        </Select>
                    </Form.Item>
                    <Form.Item name="invoiceNumber" label="Invoice Reference Number">
                        <Input />
                    </Form.Item>
                </Form>
            </Modal>
        </Card>
    );
};

export default AcquisitionList;
