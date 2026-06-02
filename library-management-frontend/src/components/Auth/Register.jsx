import { useState, useContext } from 'react';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, IdcardOutlined, PhoneOutlined, HomeOutlined, CheckCircleFilled, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import './Auth.css';
import heroGraphic from '../../assets/hero-graphic.png';

const { Title, Text } = Typography;

const passwordCriteria = [
    { label: 'At least 8 characters', test: (val) => val.length >= 8 },
    { label: 'At least one uppercase letter (A-Z)', test: (val) => /[A-Z]/.test(val) },
    { label: 'At least one lowercase letter (a-z)', test: (val) => /[a-z]/.test(val) },
    { label: 'At least one numeric digit (0-9)', test: (val) => /[0-9]/.test(val) },
    { label: 'At least one special character (e.g. !@#$%^&*)', test: (val) => /[!@#$%^&*()_+\-=\[\]{};':\",./<>?]/.test(val) }
];

const Register = () => {
    const { register } = useContext(AuthContext);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [form] = Form.useForm();

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordFocused, setPasswordFocused] = useState(false);

    const onValuesChange = (changedValues, allValues) => {
        if (changedValues.username !== undefined) {
            setUsername(changedValues.username);
        }
        if (changedValues.email !== undefined) {
            setEmail(changedValues.email);
        }
        if (changedValues.password !== undefined) {
            setPassword(changedValues.password);
        }
    };

    const getUsernameSuffix = () => {
        if (!username) return null;
        const isValid = /^[a-zA-Z0-9_-]{4,20}$/.test(username);
        return isValid 
            ? <CheckOutlined style={{ color: '#52ab98' }} /> 
            : <CloseOutlined style={{ color: '#ff4d4f' }} />;
    };

    const getEmailSuffix = () => {
        if (!email) return null;
        const emailRegex = /^[a-zA-Z0-9_+&*-]+(?:\.[a-zA-Z0-9_+&*-]+)*@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,7}$/;
        const isValid = emailRegex.test(email);
        return isValid 
            ? <CheckOutlined style={{ color: '#52ab98' }} /> 
            : <CloseOutlined style={{ color: '#ff4d4f' }} />;
    };

    const onFinish = async (values) => {
        setLoading(true);
        // By default registering as MEMBER
        const userData = { ...values, role: 'MEMBER' };
        const result = await register(userData);
        if (!result.success) {
            message.error(result.message);
        } else {
            message.success('Registration successful! Please login.');
            navigate('/login');
        }
        setLoading(false);
    };

    return (
        <div className="auth-split-container">
            <div className="auth-form-side">
                <div className="auth-form-box">
                    <Card className="auth-card register-card" hoverable>
                        <div className="auth-header">
                            <Title level={2}>Create an Account</Title>
                            <Text type="secondary">Join the library community today!</Text>
                        </div>

                        <Form
                            form={form}
                            name="register_form"
                            className="register-form"
                            onFinish={onFinish}
                            onValuesChange={onValuesChange}
                            size="large"
                            layout="vertical"
                        >
                            <div className="form-grid">
                                <Form.Item
                                    name="username"
                                    rules={[
                                        { required: true, message: 'Please input a username!' },
                                        { pattern: /^[a-zA-Z0-9_-]{4,20}$/, message: 'Username must be between 4 and 20 characters and contain only alphanumeric characters, underscores, or hyphens.' }
                                    ]}
                                >
                                    <Input 
                                        prefix={<UserOutlined style={{ color: '#52ab98' }} />} 
                                        suffix={getUsernameSuffix()}
                                        placeholder="Username" 
                                    />
                                </Form.Item>
                                
                                <Form.Item
                                    name="email"
                                    rules={[
                                        { required: true, message: 'Please input your email!' },
                                        { type: 'email', message: 'Please enter a valid email!' }
                                    ]}
                                >
                                    <Input 
                                        prefix={<MailOutlined style={{ color: '#52ab98' }} />} 
                                        suffix={getEmailSuffix()}
                                        placeholder="Email Address" 
                                    />
                                </Form.Item>

                                <Form.Item
                                    name="password"
                                    rules={[
                                        { required: true, message: 'Please input a password!' },
                                        {
                                            validator: (_, value) => {
                                                if (!value) return Promise.resolve();
                                                if (value.length < 8) {
                                                    return Promise.reject(new Error('Password must be at least 8 characters long!'));
                                                }
                                                if (!/[A-Z]/.test(value)) {
                                                    return Promise.reject(new Error('Password must contain at least one uppercase letter!'));
                                                }
                                                if (!/[a-z]/.test(value)) {
                                                    return Promise.reject(new Error('Password must contain at least one lowercase letter!'));
                                                }
                                                if (!/[0-9]/.test(value)) {
                                                    return Promise.reject(new Error('Password must contain at least one digit!'));
                                                }
                                                if (!/[!@#$%^&*()_+\-=\[\]{};':\",./<>?]/.test(value)) {
                                                    return Promise.reject(new Error('Password must contain at least one special character (e.g. !@#$%^&*)!'));
                                                }
                                                return Promise.resolve();
                                            }
                                        }
                                    ]}
                                >
                                    <Input.Password 
                                        prefix={<LockOutlined style={{ color: '#52ab98' }} />} 
                                        placeholder="Password"
                                        onFocus={() => setPasswordFocused(true)}
                                        onBlur={() => setPasswordFocused(false)}
                                    />
                                </Form.Item>

                                <Form.Item
                                    name="fullName"
                                    rules={[{ required: true, message: 'Please input your full name!' }]}
                                >
                                    <Input prefix={<IdcardOutlined style={{ color: '#52ab98' }} />} placeholder="Full Name" />
                                </Form.Item>

                                {(passwordFocused || password.length > 0) && (
                                    <div className="validation-checklist">
                                        <div className="validation-title">Password Complexity Checklist</div>
                                        {passwordCriteria.map((criterion, index) => {
                                            const isValid = criterion.test(password);
                                            return (
                                                <div key={index} className={`validation-item ${isValid ? 'valid' : 'invalid'}`}>
                                                    <span className="validation-icon">
                                                        <CheckCircleFilled className={isValid ? 'valid' : 'invalid'} />
                                                    </span>
                                                    <span>{criterion.label}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                <Form.Item
                                    name="phone"
                                >
                                    <Input prefix={<PhoneOutlined style={{ color: '#52ab98' }} />} placeholder="Phone Number (Optional)" />
                                </Form.Item>

                                <Form.Item
                                    name="address"
                                >
                                    <Input prefix={<HomeOutlined style={{ color: '#52ab98' }} />} placeholder="Address (Optional)" />
                                </Form.Item>
                            </div>

                            <Form.Item>
                                <Button type="primary" htmlType="submit" className="auth-form-button" loading={loading} block>
                                    Register
                                </Button>
                            </Form.Item>
                            
                            <div className="auth-footer">
                                Already have an account? <Link to="/login">Log in!</Link>
                            </div>
                        </Form>
                    </Card>
                </div>
            </div>
            
            <div className="auth-graphic-side">
                <div className="auth-graphic-overlay">
                    <h1 className="auth-graphic-title">LibSys</h1>
                    <p className="auth-graphic-text">Your intelligent gateway to knowledge, resources, and digital learning. Explore collections and borrow seamlessly.</p>
                </div>
                <img src={heroGraphic} alt="Library Management System Cover" className="auth-hero-img" />
            </div>
        </div>
    );
};

export default Register;
