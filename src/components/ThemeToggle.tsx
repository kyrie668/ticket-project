import React, { useState, useEffect } from 'react';
import { Button, Tooltip } from 'antd';
import { SunOutlined, MoonOutlined } from '@ant-design/icons';

const ThemeToggle: React.FC = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // 初始化时检查本地存储的主题设置
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDark(true);
      applyDarkTheme();
    } else {
      setIsDark(false);
      applyLightTheme();
    }
  }, []);

  const applyDarkTheme = () => {
    document.documentElement.style.filter = 'invert(1) hue-rotate(180deg)';
    document.body.classList.add('theme-dark');
  };

  const applyLightTheme = () => {
    document.documentElement.style.filter = 'none';
    document.body.classList.remove('theme-dark');
  };

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);

    if (newIsDark) {
      applyDarkTheme();
      localStorage.setItem('theme', 'dark');
    } else {
      applyLightTheme();
      localStorage.setItem('theme', 'light');
    }
  };

  return (
    <Tooltip title={isDark ? '切换到浅色模式' : '切换到深色模式'} placement="left">
      <Button
        type="text"
        icon={
          isDark ? (
            <SunOutlined style={{ fontSize: '18px' }} />
          ) : (
            <MoonOutlined style={{ fontSize: '18px' }} />
          )
        }
        onClick={toggleTheme}
        className="theme-toggle-btn top-2 right-2 md:top-4 md:right-4 "
        size="large"
        style={{
          position: 'fixed',
         
          zIndex: 1000,
          // backgroundColor: isDark ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
          // border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)'}`,
          border: '1px solid rgba(0, 0, 0, 0.1)',
          borderRadius: '50%',
          width: '48px',
          height: '48px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          // color: isDark ? '#fff' : '#000',
        }}
      />
    </Tooltip>
  );
};

export default ThemeToggle;
