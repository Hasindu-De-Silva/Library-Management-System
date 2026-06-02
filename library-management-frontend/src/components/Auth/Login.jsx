import { useState, useContext } from 'react';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import './Auth.css';
import heroGraphic from '../../assets/hero-graphic.png';

const { Title, Text } = Typography;

const Login = () => {
    const { login } = useContext(AuthContext);
    const [loading, setLoading] = useState(false);

    const onFinish = async (values) => {
        setLoading(true);
        const result = await login(values);
        if (!result.success) {
            message.error(result.message);
        } else {
            message.success('Login successful!');
        }
        setLoading(false);
    };

    return (
        <div className="auth-split-container">
            <div className="auth-form-side">
                <div className="auth-form-box">
                    <Card className="auth-card" hoverable>
                        <div className="auth-header">
                            <Title level={2}>Welcome Back</Title>
                            <Text type="secondary">Sign in to continue to your library account</Text>
                        </div>

                        <Form
                            name="login_form"
                            className="login-form"
                            initialValues={{ remember: true }}
                            onFinish={onFinish}
                            size="large"
                        >
                            <Form.Item
                                name="username"
                                rules={[{ required: true, message: 'Please input your Username!' }]}
                            >
                                <Input prefix={<UserOutlined style={{ color: '#52ab98' }} />} placeholder="Username" />
                            </Form.Item>
                            <Form.Item
                                name="password"
                                rules={[{ required: true, message: 'Please input your Password!' }]}
                            >
                                <Input.Password
                                    prefix={<LockOutlined style={{ color: '#52ab98' }} />}
                                    placeholder="Password"
                                />
                            </Form.Item>

                            <Form.Item>
                                <Button type="primary" htmlType="submit" className="auth-form-button" loading={loading} block>
                                    Log in
                                </Button>
                            </Form.Item>
                            
                            <div className="auth-footer">
                                Don't have an account? <Link to="/register">Register now!</Link>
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

export default Login;
