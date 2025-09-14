import React from 'react';
import { Avatar, Dropdown, Button, Space } from 'antd';
import { UserOutlined, LogoutOutlined, SettingOutlined } from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { useAuth } from '../../contexts/AuthContext';

const UserButton: React.FC = () => {
  const { user, signOut } = useAuth();

  if (!user) return null;

  const items: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profile',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Settings',
    },
    {
      type: 'divider',
    },
    {
      key: 'signout',
      icon: <LogoutOutlined />,
      label: 'Sign Out',
      onClick: signOut,
    },
  ];

  return (
    <Dropdown menu={{ items }} placement="bottomRight">
      <Button type="text" style={{ height: 'auto', padding: '4px 8px' }}>
        <Space>
          <Avatar 
            src={user.avatar} 
            icon={<UserOutlined />}
            size="small"
          />
          <span>{user.firstName}</span>
        </Space>
      </Button>
    </Dropdown>
  );
};

export default UserButton;