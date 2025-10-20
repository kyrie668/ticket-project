import { useState, useEffect } from 'react';
import {
  Home,
  Calendar,
  Map,
  User,
  Menu,
  X,
  Settings,
  LogOut,
  PlusCircle,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { cn } from '../lib/utils';
import { Button } from '../components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '../components/ui/sheet';
import { routes } from '@/route';
import { useMenuStore } from '@/store/memu-store';

interface MenuItem {
  name: string;
  icon: React.ElementType;
  path: string;
  isSpecial?: boolean;
}

// 移动端菜单内容组件
const MenuContent = ({ onItemClick }: { onItemClick?: () => void }) => {
  const location = useLocation();

  return (
    <>
      <nav className="flex-1 p-4 overflow-y-auto overflow-x-hidden w-full">
        <ul className="space-y-2">
          {routes
            .filter((route) => route.render)
            .map((item) => {
              const IconComponent = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={onItemClick}
                    className={cn(
                      'flex items-center p-3 rounded-lg transition-colors duration-300',
                      'justify-start',
                      isActive ? 'bg-accent text-primary' : 'hover:bg-accent/50'
                    )}
                  >
                    {IconComponent && (
                      <IconComponent
                        className={cn(
                          'h-5 w-5 transition-colors duration-300 mr-3',
                          isActive ? 'text-primary' : 'text-muted-foreground'
                        )}
                      />
                    )}
                    <span
                      className={cn('font-medium', isActive ? 'text-primary' : 'text-foreground')}
                    >
                      {item.name}
                    </span>
                  </Link>
                </li>
              );
            })}
        </ul>
      </nav>

      <div className="border-t p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className={cn(
                'w-full flex items-center p-3 justify-start',
                location.pathname === '/profile' && 'bg-accent'
              )}
            >
              <User
                className={cn(
                  'h-5 w-5 transition-colors duration-300 mr-3',
                  location.pathname === '/profile'
                    ? 'text-accent-foreground'
                    : 'text-muted-foreground'
                )}
              />
              <span
                className={cn(
                  'font-medium',
                  location.pathname === '/profile' ? 'text-accent-foreground' : 'text-foreground'
                )}
              >
                用户设置
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              <span>个人信息</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              <span>退出登录</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );
};

const Sidebar = () => {
  const location = useLocation();
  const { isExpanded, setIsExpanded, memuWidth, setMemuWidth } = useMenuStore();
  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // 检测屏幕尺寸
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768); // md断点
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);

    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  // 移动端显示抽屉式菜单
  if (isMobile) {
    return (
      <>
        {/* 移动端固定菜单按钮 */}
        <div className="fixed top-4 left-4 z-50 md:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="bg-background shadow-md">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-0">
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between p-4 border-b">
                  <h1 className="text-xl font-bold text-foreground">Admin</h1>
                </div>
                <MenuContent onItemClick={() => setMobileMenuOpen(false)} />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </>
    );
  }

  // 桌面端显示原有侧边栏
  return (
    <div
      className={cn(
        'bg-background border-r transition-all duration-300 flex flex-col',
        'fixed top-0 left-0 h-screen z-30 hidden md:flex',
        `w-[${memuWidth}px]`
      )}
      style={{ width: `${memuWidth}px` }}
    >
      <div
        className={`flex items-center justify-between ${
          isExpanded ? 'p-4' : 'px-2 py-4'
        } border-b`}
      >
        {isExpanded && <h1 className="text-xl font-bold text-foreground">Admin</h1>}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            setIsExpanded(!isExpanded);
            setMemuWidth(isExpanded ? 60 : 260);
          }}
          className="shrink-0"
        >
          {isExpanded ? (
            <ChevronsLeft className="h-5 w-5" />
          ) : (
            <ChevronsRight className="h-5 w-5" />
          )}
        </Button>
      </div>

      <nav
        className={`flex-1 overflow-y-auto overflow-x-hidden w-full ${
          isExpanded ? 'p-4' : 'px-2 py-4'
        }`}
      >
        <ul className="space-y-2">
          {routes
            .filter((route) => route.render)
            .map((item) => {
              const IconComponent = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={cn(
                      'flex items-center p-3 rounded-lg transition-colors duration-300',
                      isExpanded ? 'justify-start' : 'justify-center',
                      isActive ? 'bg-accent text-primary' : 'hover:bg-accent/50'
                    )}
                  >
                    {IconComponent && (
                      <IconComponent
                        className={cn(
                          'h-5 w-5 transition-colors duration-300',
                          isExpanded ? 'mr-3' : '',
                          isActive ? 'text-primary' : 'text-muted-foreground'
                        )}
                      />
                    )}
                    {isExpanded && (
                      <span
                        className={cn('font-medium', isActive ? 'text-primary' : 'text-foreground')}
                      >
                        {item.name}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
        </ul>
      </nav>

      <div className={`border-t ${isExpanded ? 'p-4' : 'px-2 py-4'}`}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className={cn(
                'w-full flex items-center p-3',
                isExpanded ? 'justify-start' : 'justify-center',
                location.pathname === '/profile' && 'bg-accent'
              )}
            >
              <User
                className={cn(
                  'h-5 w-5 transition-colors duration-300',
                  isExpanded ? 'mr-3' : '',
                  location.pathname === '/profile'
                    ? 'text-accent-foreground'
                    : 'text-muted-foreground'
                )}
              />
              {isExpanded && (
                <span
                  className={cn(
                    'font-medium',
                    location.pathname === '/profile' ? 'text-accent-foreground' : 'text-foreground'
                  )}
                >
                  用户设置
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              <span>个人信息</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              <span>退出登录</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};

export default Sidebar;
