import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
	Box,
	List,
	ListItemText,
	Typography,
	ListItemButton,
	Divider,
	useTheme,
	Button,
} from "@mui/material";
import { AUTH_TOKEN_KEY, AUTH_USER_KEY } from "../constants/storageKeys";

const adminOnlySections = [
	{
		title: "Fundraising",
		items: [
			{ label: "Dinners", path: "/fundraising/dinners" },
			{ label: "Emergency", path: "/fundraising/emergency" },
			{ label: "Sisters Fundraising", path: "/fundraising/sisters" },
			{
				label: "Small Gatherings",
				path: "/fundraising/gatherings/small",
			},
			{
				label: "Masjid Gatherings",
				path: "/fundraising/gatherings/masjid",
			},
			{ label: "Donation Boxes", path: "/fundraising/donations/boxes" },
			{ label: "Orphanage", path: "/fundraising/orphanage" },
			{ label: "Partners", path: "/partners/fundraising" },
			{ label: "Solicit Sponsorship", path: "/fundraising/solicit" },
		],
	},
	{
		title: "Reach Out",
		items: [
			{ label: "Imams", path: "/imams/reachout" },
			{ label: "Partners", path: "/partners/reachout" },
			{ label: "Volunteers", path: "/volunteers/reachout" },
			{ label: "Groups", path: "/groups/reachout" },
			{ label: "Individuals", path: "/individuals/reachout" },
			{ label: "Sisters", path: "/sisters/reachout" },
		],
	},
];

const baseSections = [
	{
		title: "Meetings",
		items: [
			{ label: "Imams", path: "/imams/meetings" },
			{ label: "Partners", path: "/partners/meetings" },
			{ label: "Volunteers", path: "/volunteers/meetings" },
			{ label: "Groups", path: "/groups/meetings" },
			{ label: "Individuals", path: "/individuals/meetings" },
			{ label: "Workshops", path: "/workshops/meetings" },
		],
	},
	{
		title: "Ramadan",
		items: [
			{ label: "Ramadan Friday", path: "/ramadan/ramadan-friday" },
			{ label: "Iftar Fundraising", path: "/ramadan/iftar-fundraising" },
			{ label: "Taraweeh", path: "/ramadan/taraweeh" },
			{ label: "Quran Night", path: "/ramadan/quran-night" },
			{ label: "Others", path: "/ramadan/others" },
		],
	},
	{
		// title: "Online Fundraising",
		items: [{ label: "Donations", path: "/fundraising/online/donations" }],
	},
	{
		// title: "Sermons",
		items: [{ label: "Sermons", path: "/sermons" }],
	},
	{
		// title: "Reports",
		items: [{ label: "Reports", path: "/reports" }],
	},
	{
		// title: "Users",
		items: [],
	},
	{
		// title: "Donors",
		items: [{ label: "Donors", path: "/donors" }],
	},
	{
		title: "Members",
		items: [
			{ label: "Imams", path: "/imams" },
			{ label: "Partners", path: "/partners" },
			{ label: "Volunteers", path: "/volunteers" },
			{ label: "Groups", path: "/groups" },
			{ label: "Individuals", path: "/individuals" },
			{ label: "Sisters", path: "/sisters" },
			{ label: "Influencers", path: "/influencers" },
			{ label: "Leaves", path: "/leaves" },
		],
	},
	{
		title: "Roles",
		items: [{ label: "Users", path: "/users" }],
	},
];

const Sidebar = () => {
	const [panelTitle, setPanelTitle] = useState("Dashboard");
	const [menuItems, setMenuItems] = useState(baseSections);
	const theme = useTheme();

	const isActive = (path: string) => location.pathname === path;
	const navigate = useNavigate();

	useEffect(() => {
		const token = localStorage.getItem(AUTH_TOKEN_KEY);
		if (!token) {
			navigate("/");
			return;
		}

		const role = localStorage.getItem(AUTH_USER_KEY)?.toLowerCase();
		if (role) {
			setPanelTitle(
				`${role.charAt(0).toUpperCase() + role.slice(1)} Panel`
			);

			if (role === "admin") {
				setMenuItems([...adminOnlySections, ...baseSections]);
			} else {
				setMenuItems(baseSections);
			}
		}
	}, [navigate]);

	const handleLogout = () => {
		localStorage.clear();
		window.location.href = "/";
	};

	return (
		<Box
			className={`fixed top-0 left-0 h-screen border-r bg-gray-100 px-2 transition-all duration-300 z-50 font-arial w-[260px]`}
			sx={{
				bgcolor: "#ebeaeaff",
				borderRight: `1px solid ${theme.palette.divider}`,
				height: "100vh",
				display: "flex",
				flexDirection: "column",
				// overflow: "hidden",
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
				<Typography variant="subtitle2" noWrap sx={{ mt: 2 }}>
					{panelTitle}
				</Typography>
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
				{menuItems.map((section, sectionIndex) => (
					<Box key={sectionIndex}>
						<Typography
							variant="subtitle2"
							fontWeight="bold"
							sx={{ px: 2, mt: 2 }}
						>
							{section.title}
						</Typography>
						{section.items.map((menuItem, menuIndex) => (
							<ListItemButton
								key={menuIndex}
								onClick={() => navigate(menuItem.path)}
								sx={{
									borderRadius: 1,
									ml: 2,
									bgcolor: isActive(menuItem.path)
										? theme.palette.action.selected
										: "transparent",
									"&:hover": { bgcolor: "#dddbdbff" },
								}}
								selected={isActive(menuItem.path)}
							>
								<ListItemText
									primary={menuItem.label}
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
};

export default Sidebar;
