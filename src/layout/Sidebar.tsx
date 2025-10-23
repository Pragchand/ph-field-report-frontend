import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
	Box,
	List,
	ListItemText,
	Typography,
	Divider,
	useTheme,
	Button,
	ListItemButton,
	Drawer,
	IconButton,
	useMediaQuery,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { AUTH_TOKEN_KEY } from "../constants/storageKeys";
import { useSidebar } from "../context/SidebarContext";
import { jwtDecode } from "jwt-decode";

interface DecodedToken {
	name: string;
	role: string;
	email: string;
	sub: string;
	exp: number;
}
interface SidebarItem {
    text: string;
    path: string;
    roles?: string[];
}
interface SidebarSection {
    title?: string;
    items: SidebarItem[];
    roles: string[];
}

const Sidebar: React.FC = () => {

	const [userData, setUserData] = useState<{
		name: string;
		role: string;
		region_id: number;
		region_name?: string;
	} | null>(null);
	const [userRole, setUserRole] = useState<string>("");
	const { isMobileOpen, isExpanded, toggleMobileSidebar } = useSidebar();

	const theme = useTheme();
	const navigate = useNavigate();
	const location = useLocation();
	const isMobile = useMediaQuery(theme.breakpoints.down(768));
	const isActive = (path: string) => location.pathname === path;

	useEffect(() => {
		const token = localStorage.getItem(AUTH_TOKEN_KEY);
		if (!token) {
			navigate("/");
			return;
		}

		try {
			const decoded = jwtDecode<DecodedToken>(token);
			setUserData({
				name: decoded.name,
				role:
					decoded.role.charAt(0).toUpperCase() +
					decoded.role.slice(1),
				region_id: 0,
			});
			setUserRole(decoded.role.toLowerCase());
			(async () => {
				try {
					const token = localStorage.getItem("AUTH_TOKEN");
					const res = await fetch(
						`${import.meta.env.VITE_API_URL}/api/regions/`,
						{
							headers: {
								Authorization: `Bearer ${token}`,
								"Content-Type": "application/json",
							},
						}
					);
					if (res.ok) {
						const data = await res.json();
						const region =
							Array.isArray(data) && data.length > 0
								? data[0]
								: null;
						if (region) {
							setUserData((prev) =>
								prev
									? {
											...prev,
											region_id: region.region_id,
											region_name: region.region_name,
									  }
									: {
											name: "",
											role: "",
											region_id: region.region_id,
											region_name: region.region_name,
									  }
							);
						}
					} else {
						console.error("Failed to fetch region");
					}
				} catch (error) {
					console.error("Error fetching region", error);
				}
			})();
		} catch (err) {
			console.error("Invalid token format", err);
		}
	}, [navigate]);

	const handleLogout = () => {
		localStorage.clear();
		window.location.href = "/";
	};

	const allSections: SidebarSection[] = [
		{
			items: [{ text: "Dashboard", path: "/dashboard"}],
			roles: ["admin", "manager", "employee"],
		},
		{
			items: [
				{ text: "Donors", path: "/donors"},
			],
			roles: ["admin", "manager"],
		},
		{
			items: [{ text: "Professions", path: "/professions"},],
			roles: ["admin", "manager"],
		},
		{
			title: "Fundraising",
			items: [
				{
					text: "Fundraising Dinner",
					path: "/fundraising/events/fundraising-dinner",
				},
				{
					text: "Emergency Fundraising",
					path: "/fundraising/events/emergency-fundraising",
				},
				{
					text: "Sisters Fundraising",
					path: "/fundraising/events/sisters-fundraising",
				},
				{
					text: "Special Projects",
					path: "/fundraising/special-projects",
				},
				{
					text: "Small Gatherings",
					path: "/fundraising/events/small-gathering",
				},
			],
			roles: ["admin", "manager"],
		},
		{
			title: "Fundraising",
			items: [
				{
					text: "Fundraising Dinner",
					path: "/employee/fundraising/events/fundraising-dinner",
				},
				{
					text: "Emergency Fundraising",
					path: "/employee/fundraising/events/emergency-fundraising",
				},
				{
					text: "Sisters Fundraising",
					path: "/employee/fundraising/events/sisters-fundraising",
				},
				{
					text: "Special Projects",
					path: "/employee/fundraising/special-projects",
				},
				{
					text: "Small Gatherings",
					path: "/employee/fundraising/events/small-gathering",
				},
			],
			roles: ["employee", "volunteer"],
		},
		{
			title: "Masajid",
			items: [
				{
					text: "Masajids",
					path: "/masajids",
				},
				{ text: "Jummah Prayer", path: "/masajid/jummah-prayer" },
				{ text: "Zakah & Sadaqah", path: "/masajid/zakah-sadaqah" },
				{ text: "Zakatul Fitr", path: "/masajid/zakatul-fitr" },
			],
			roles: ["admin", "manager", "employee"],
		},
		{
			title: "Planning",
			items: [{text: "Reachouts", path: "/planning/reachouts"}],
			roles: ["admin", "manager"],
		},
		{
			title: "Users",
			items: 
			[
				{ text: "List", path: "/users", roles: ["admin"] },
				{ text: "List", path: "/manager/users", roles: ["manager"] },
				{ text: "Roles", path: "/roles", roles: ["admin"] },
				// { text: "Time Off Requests", path: "/leaves", roles: ["admin", "manager"] },
				{text: "Feedback List",path: "/employee-feedbacks", }
			],
			roles: ["admin", "manager"],
		},
		// {
		// 	// title: "Employee",
		// 	items: 
		// 		[
		// 			{ text: "Time Off Requests", path: "/leaves" }
		// 		],
		// 	roles: ["employee", "volunteer"],
		// },
		{
			title: "Documents",
			items: 
				[
					{ text: "Time Off Requests", path: "/leaves" }
				],
			roles: ["employee", "volunteer", "admin", "manager"],
		},
	];

	const filteredSections = allSections
	.filter((section) => section.roles?.includes(userRole))
	.map((section) => ({
		...section,
		items: section.items.filter((item) =>
			!item.roles || item.roles.includes(userRole)
		),
	}));

	const drawerContent = (
		<Box
			className={`fixed top-0 left-0 h-screen border-r bg-gray-100 px-2 transition-all duration-300 z-50 font-arial w-[260px]`}
			sx={{
				bgcolor: "#ebeaeaff",
				borderRight: `1px solid ${theme.palette.divider}`,
				height: "100vh",
				display: "flex",
				flexDirection: "column",
				width: isExpanded ? "260px" : "190px",
				overflow: "hidden",
				transition: "width 0.3s ease-in-out",
			}}
		>
			<Box display="flex" flexDirection="column" gap={0.5} mb={3}>
				<Box
					display="flex"
					alignItems="center"
					gap={1}
					sx={{ textDecoration: "none" }}
				>
					<Typography
						variant="body1"
						fontWeight="bold"
						color="primary"
					>
						PH Field Reporting
					</Typography>
				</Box>
				{userData && (
					<Box mt={2} p={1.5} borderRadius={2} bgcolor="#f5f5f5">
						<Typography variant="body2" fontWeight="bold">
							Welcome,&nbsp;{userData.name}
						</Typography>
						<Typography
							variant="caption"
							fontWeight={600}
							sx={{ display: "flex", mt: 1 }}
						>
							{userData.role}
						</Typography>
						{userRole !== "admin" && (
							<Typography
								variant="caption"
								fontWeight={600}
								sx={{ display: "flex", mt: 1 }}
							>
								{userData.region_name}
							</Typography>
						)}
					</Box>
				)}
			</Box>
			<Divider />
			<Box 
				sx={{
					flex: 1,
					overflowY: "auto",
					px: 2,
					scrollbarWidth: "auto",
				}}
			>
			<List
				sx={{
					flexGrow: 1,
					overflowY: "auto",
					pr: 1,
					scrollbarWidth: "none",
					"&::-webkit-scrollbar": { display: "none" },
				}}
			>
				{filteredSections.map((section, idx) => {
					const sectionActive = section.items.some((item) => isActive(item.path));
					const allowed = section.roles.some((role: string) => userRole.includes(role));
  					if (!allowed) return null;
					return (
					<Box key={idx}>
						{section.title && (
						<Typography
							variant="subtitle2"
							fontWeight="bold"
							sx={{ 
								px: 1,
								p: 1, 
								// mt: 2,
								mb: 1,
								borderRadius: 1,
								bgcolor: sectionActive
								? "#dddbdbff"
								: "transparent",
								"&:hover": { bgcolor: "#dddbdbff" },
							}}
						>
							{isExpanded && section.title}
						</Typography>
						)}
						{section.items.map((item, i) => (
							<ListItemButton
								key={i}
								onClick={() => navigate(item.path)}
								sx={{
									borderRadius: 1,
									ml: 2,
									bgcolor: isActive(item.path)
										? theme.palette.action.selected
										: "transparent",
									"&:hover": { bgcolor: "#dddbdbff" },
								}}
								selected={isActive(item.path)}
							>
								<ListItemText
									primary={item.text}
									slotProps={{
										primary: {
											sx: {
													fontSize: 14,
													whiteSpace: "nowrap",
												},
										},
									}}
								/>
							</ListItemButton>
						))}
					</Box>
					);
				})}
			</List>
			</Box>
			<Box
				sx={{
					p: 2,
					borderTop: "1px solid #ccc",
					display: "flex",
					justifyContent: "center",
					alignItems: "center",
				}}
			>
				<Button
					variant="contained"
					sx={{
						bgcolor: "#ebeaeaff",
						color: "black",
						px: 6,
						mr: 6,
						"&:hover": { bgcolor: "#dcdcdc" }	
					}}
					onClick={handleLogout}
				>
					Logout
				</Button>
			</Box>
		</Box>
	);
	return (
		<>
			{/* Hamburger Button only on Mobile */}
			{isMobile && (
				<IconButton
					color="inherit"
					onClick={toggleMobileSidebar}
					sx={{ position: "fixed", top: 10, left: 10, zIndex: 2000 }}
				>
					<MenuIcon />
				</IconButton>
			)}

			{/* Mobile Drawer */}
			<Drawer
				open={isMobileOpen}
				onClose={toggleMobileSidebar}
				variant="temporary"
				ModalProps={{ keepMounted: true }}
			>
				{drawerContent}
			</Drawer>

			{/* Desktop Permanent Sidebar */}
			{!isMobile && (
				<Box
					sx={{
						position: "fixed",
						top: 0,
						left: 0,
						height: "100vh",
						zIndex: 1200,
					}}
				>
					{drawerContent}
				</Box>
			)}
		</>
	);
};

export default Sidebar;
