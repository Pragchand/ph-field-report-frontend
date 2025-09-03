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

const Sidebar: React.FC = () => {
	// const [panelTitle, setPanelTitle] = useState("Dashboard");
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

		// const role = localStorage.getItem(AUTH_USER_KEY)?.toLowerCase();
		// if (role) {
		// 	setUserRole(role);
		// 	setPanelTitle(
		// 		`${role.charAt(0).toUpperCase() + role.slice(1)} Panel`
		// 	);
		// }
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
			// setPanelTitle(`${decoded.role.charAt(0).toUpperCase() + decoded.role.slice(1)} Panel`);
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

	const allSections = [
		{
			// title: "Dashboard",
			items: [
				{
					text: "Dashboard",
					path: "/dashboard",
				},
			],
			roles: ["admin", "manager", "employee"],
		},
		{
			// title: "Donors",
			items: [
				{
					text: "Donors",
					path: "/donors",
				},
			],
			roles: ["admin", "manager"],
		},
		{
			title: "Fundraising",
			items: [
				{
					// text: "New Event",
					path: "/fundraising/events/new",
					roles: ["admin"],
				},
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
					path: "/fundraising/events/emergency-fundraising",
				},
				{
					text: "Small Gatherings",
					path: "/fundraising/events/small-gathering",
				},
				// {
				// 	text: "Masjid Gatherings",
				// 	path: "/fundraising/events/masjid-gathering",
				// },
				// {
				// 	text: "Donation Boxes",
				// 	path: "/fundraising/events/donation-box",
				// },
				// {
				// 	text: "Orphanage",
				// 	path: "/fundraising/events/orphans-sponsorship",
				// },
				// {
				// 	text: "Solicit Sponsorship",
				// 	path: "/fundraising/events/solicit-sponsorship",
				// },
			].filter((item) => !item.roles || item.roles.includes(userRole)),
			roles: ["admin", "manager"],
		},
		{
			title: "Masajid",
			items: [
				{ text: "Masajids", path: "/fundraising/events/masjid-gathering" },
				{ text: "Jummah Prayer", path: "/my-events" },
				{ text: "Zakah & Sadaqah", path: "/my-events" },
				{ text: "Zakatul Fitr", path: "/my-events" },
			],
			roles: ["admin", "manager"],
		},
		// {
		// 	title: "My Assignments",
		// 	items: [{ text: "My Events", path: "/my-events" }],
		// 	roles: ["employee", "volunteer"],
		// },
		// {
		// 	title: "Reach Out",
		// 	items: [
		// 		{ text: "Imams", path: "/reachout/imams" },
		// 		{ text: "Partners", path: "/reachout/partners" },
		// 		{ text: "Volunteers", path: "/reachout/volunteers" },
		// 		{ text: "Groups", path: "/reachout/groups" },
		// 		{ text: "Individuals", path: "/reachout/individuals" },
		// 		{ text: "Sisters", path: "/reachout/sisters" },
		// 	],
		// 	roles: ["admin"],
		// },
		// {
		// 	title: "Meetings",
		// 	items: [
		// 		{
		// 			text: "Imams",
		// 			path:
		// 				userRole === "employee"
		// 					? "/meetings/imams/employee"
		// 					: "/meetings/imams",
		// 		},
		// 		{
		// 			text: "Partners",
		// 			path: userRole === "employee" ? "/meetings/partners/employee" : "/meetings/partners"
		// 		},
		// 		{ text: "Volunteers", path: "/meetings/volunteers" },
		// 		{ text: "Groups", path: "/meetings/groups" },
		// 		{ text: "Individuals", path: "/meetings/individuals" },
		// 		{ text: "Workshops", path: "/meetings/workshops" },
		// 	],
		// 	roles: ["admin", "manager", "employee", "volunteer"],
		// },
		// {
		// 	title: "Ramadan",
		// 	items: [
		// 		{ text: "Ramadan Friday", path: "/ramadan/ramadan-friday" },
		// 		{
		// 			text: "Iftar Fundraising",
		// 			path: "/ramadan/iftar-fundraising",
		// 		},
		// 		{ text: "Taraweeh", path: "/ramadan/taraweeh" },
		// 		{ text: "Quran Night", path: "/ramadan/quran-night" },
		// 		{ text: "Others", path: "/ramadan/others" },
		// 	],
		// 	roles: ["admin"],
		// },
		// {
		// 	items: [
		// 		{ text: "Donations", path: "/fundraising/online/donations" },
		// 	],
		// 	roles: ["admin"],
		// },
		// {
		// 	items: [{ text: "Sermons", path: "/sermons" }],
		// 	roles: ["admin"],
		// },
		// {
		// 	items: [{ text: "Reports", path: "/reports" }],
		// 	roles: ["admin"],
		// },
		// {
		// 	items: [{ text: "Donors", path: "/donors" }],
		// 	roles: ["admin"],
		// },
		// {
		// 	title: "Members",
		// 	items: [
		// 		{ text: "Imams", path: "/imams" },
		// 		{ text: "Partners", path: "/partners" },
		// 		{ text: "Volunteers", path: "/volunteers" },
		// 		{ text: "Groups", path: "/groups" },
		// 		{ text: "Individuals", path: "/individuals" },
		// 		{ text: "Sisters", path: "/sisters" },
		// 		{ text: "Influencers", path: "/influencers" },
		// 	],
		// 	roles: ["admin"],
		// },
		{
			items: [{ text: "Leaves", path: "/leaves" }],
			roles: ["admin", "manager", "employee", "volunteer"],
		},
		{
			title: "Roles",
			items: [{ text: "Users", path: "/users" }],
			roles: ["admin"],
		},
	];

	const filteredSections = allSections.filter((section) =>
		section.roles.includes(userRole)
	);

	// return (
	const drawerContent = (
		<Box
			className={`fixed top-0 left-0 h-screen border-r bg-gray-100 px-2 transition-all duration-300 z-50 font-arial w-[260px]`}
			sx={{
				bgcolor: "#ebeaeaff",
				borderRight: `1px solid ${theme.palette.divider}`,
				height: "100vh",
				display: "flex",
				flexDirection: "column",
				// overflow: "hidden",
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
				{/* <Typography variant="subtitle2" noWrap sx={{ mt: 2 }}>
					{panelTitle}
				</Typography> */}
				{userData && (
					<Box mt={2} p={1.5} borderRadius={2} bgcolor="#f5f5f5">
						<Typography variant="body2" fontWeight="bold">
							Welcome, &nbsp;{userData.name}
						</Typography>
						<Typography
							variant="caption"
							display="block"
							fontWeight={600}
						>
							{userData.role} Panel
						</Typography>
						{userRole !== "admin" && (
							<Typography
								variant="caption"
								display="block"
								fontWeight={600}
							>
								{userData.region_name}
							</Typography>
						)}
					</Box>
				)}
			</Box>
			<Divider />
			<List
				sx={{
					flexGrow: 1,
					overflowY: "auto",
					pr: 1,
					scrollbarWidth: "none",
					"&::-webkit-scrollbar": { display: "none" },
				}}
			>
				{filteredSections.map((section, idx) => (
					<Box key={idx}>
						<Typography
							variant="subtitle2"
							fontWeight="bold"
							sx={{ px: 2, mt: 2 }}
						>
							{isExpanded && section.title}
						</Typography>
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
											fontSize: 14,
										},
									}}
								/>
							</ListItemButton>
						))}
					</Box>
				))}
			</List>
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
						"&:hover": { bgcolor: "#dcdcdc" },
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
