import { useState, ReactNode } from "react";
import DashboardHeader from "./DashboardHeader";
import NavigationDrawer from "./NavigationDrawer";

interface DashboardLayoutProps {
  children: ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleMenuClick = () => {
    setIsDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader onMenuClick={handleMenuClick} />
      <NavigationDrawer isOpen={isDrawerOpen} onClose={handleDrawerClose} />
      <main className="w-full">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;