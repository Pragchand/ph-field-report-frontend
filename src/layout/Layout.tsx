import { SidebarProvider, useSidebar } from "../context/SidebarContext";
import { Outlet } from "react-router";
import Sidebar from "./Sidebar";
import Backdrop from "./Backdrop";
// import AppHeader from "./AppHeader";

const LayoutContent: React.FC = () => {
	const { isExpanded, isHovered, isMobileOpen } = useSidebar();

	return (
		<div className="min-h-screen flex">
			<div>
				<Sidebar />
				<Backdrop />
			</div>
			<div
				className={`flex-1 transition-all duration-300 ease-in-out 
          ${isMobileOpen ? "ml-0" : ""}
          ${!isMobileOpen ? (isExpanded || isHovered ? "md:ml-[260px]" : "md:ml-[190px]") : ""}`}
      >
				{/* <AppHeader /> */}
				<div className="p-4 md:p-6">
					<Outlet />
				</div>
			</div>
		</div>
	);
};

const Layout: React.FC = () => {
	return (
		<SidebarProvider>
			<LayoutContent />
		</SidebarProvider>
	);
};

export default Layout;
