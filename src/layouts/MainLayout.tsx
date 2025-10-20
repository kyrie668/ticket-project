import { useRoutes } from 'react-router';
import { routes } from '../route';
import Sidebar from '../components/Sidebar';
import ThemeToggle from '../components/ThemeToggle';
import { useMenuStore } from '../store/memu-store';
import { cn } from '@/lib/utils';

const MainLayout = () => {
  const element = useRoutes(routes);
  const { isExpanded, memuWidth } = useMenuStore();

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <ThemeToggle />
      <main
        className={cn(
          'transition-all duration-300',
          // 桌面端有侧边栏边距，移动端无边距
          'md:ml-[var(--sidebar-width)]',
          // 移动端顶部留出菜单按钮空间
          'pt-16 md:pt-0'
        )}
        style={
          {
            '--sidebar-width': `${memuWidth}px`,
          } as React.CSSProperties
        }
      >
        {element}
      </main>
    </div>
  );
};

export default MainLayout;
