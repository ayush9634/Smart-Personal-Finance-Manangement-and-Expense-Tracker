import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  LayoutDashboard, 
  ArrowUpDown, 
  Brain, 
  User, 
  TrendingUp,
  X,
  PiggyBank,
  Target,
  Wallet
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

interface NavigationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const NavigationDrawer = ({ isOpen, onClose }: NavigationDrawerProps) => {
  const location = useLocation();

  const menuItems = [
    {
      icon: LayoutDashboard,
      label: "Dashboard",
      path: "/dashboard"
    },
    {
      icon: ArrowUpDown,
      label: "Transactions",
      path: "/transactions"
    },
    {
      icon: Wallet,
      label: "Budget Manager",
      path: "/budget"
    },
    {
      icon: Target,
      label: "Saving Goals",
      path: "/goals"
    },
    {
      icon: Brain,
      label: "Smart Purchase Planner",
      path: "/advisor"
    },
    {
      icon: User,
      label: "Profile",
      path: "/profile"
    }
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="h-full w-80 fixed top-0 left-0 rounded-none border-r border-border">
        <DrawerHeader className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-8 w-8 text-primary" />
            <DrawerTitle className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              FinanceTracker
            </DrawerTitle>
          </div>
          <DrawerClose asChild>
            <Button variant="ghost" size="sm">
              <X className="h-5 w-5" />
            </Button>
          </DrawerClose>
        </DrawerHeader>

        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {menuItems.map((item, index) => (
              <motion.li
                key={item.path}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Link
                  to={item.path}
                  onClick={onClose}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive(item.path)
                      ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-lg'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              </motion.li>
            ))}
          </ul>
        </nav>
      </DrawerContent>
    </Drawer>
  );
};

export default NavigationDrawer;