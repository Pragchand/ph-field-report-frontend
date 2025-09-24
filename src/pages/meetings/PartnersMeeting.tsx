import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import SearchIcon from "@mui/icons-material/Search";
import Sidebar from "../../layout/Sidebar";
import {
	DataGrid,
	type GridColDef,
	type GridRenderCellParams,
} from "@mui/x-data-grid";
import PeopleIcon from "@mui/icons-material/People";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import toast from "react-hot-toast";

interface Prtner {
	id: number;
	partner_name: string;
	email: string;
	contact: string;
	region_id: number;
	address: string;
	created_at: string;
}

interface User {
	id: number;
	name: string;
	role: string;
}

const PartnersMeeting = () => {
	const navigate = useNavigate();
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<Prtner[]>([]);
	const [filteredRows, setFilteredRows] = useState<Prtner[]>([]);
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [selectedPartnerId, setSelectedPartnerId] = useState<number | null>(
		null
	);

	const [currentUser, setCurrentUser] = useState<User | null>(null);
	const [managers, setManagers] = useState<User[]>([]);
	const [openAssignModal, setOpenAssignModal] = useState(false);
	const [selectedManager, setSelectedManager] = useState<number | "">("");

	useEffect(() => {
		const fetchPrtners = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);
				if (!token) {
					localStorage.clear();
					window.location.href = "/";
					return;
				}
				const response = await fetch(
					`${import.meta.env.VITE_API_URL}/api/partners/`,
					{
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${token}`,
						},
					}
				);
				const data: Prtner[] = await response.json();
				setRows(data);
				setFilteredRows(data);
			} catch (error) {
				console.error("Failed to fetch partners:", error);
			}
		};

		fetchPrtners();
	}, []);

	useEffect(() => {
		const userRole = localStorage.getItem("AUTH_USER");
		if (userRole) {
			setCurrentUser({ id: 0, name: "Local User", role: userRole });
		}
	}, []);

	const handleMenuClick = (
		event: React.MouseEvent<HTMLElement>,
		id: number
	) => {
		setAnchorEl(event.currentTarget);
		setSelectedPartnerId(id);
	};

	const handleMenuClose = () => {
		setAnchorEl(null);
		setSelectedPartnerId(null);
	};

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter(
			(row) =>
				row.partner_name.toLowerCase().includes(value) ||
				row.email.toLowerCase().includes(value) ||
				row.contact?.toLowerCase().includes(value)
		);
		setFilteredRows(filtered);
	};

	const fetchManagers = async (regionId: number) => {
		try {
			const token = localStorage.getItem(AUTH_TOKEN_KEY);
			const res = await fetch(
				`${
					import.meta.env.VITE_API_URL
				}/api/users/managers?region_id=${regionId}`,
				{
					method: "GET",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${token}`,
					},
				}
			);
			const data = await res.json();
			setManagers(Array.isArray(data) ? data : data.managers || []);
		} catch (err) {
			console.error("Failed to fetch managers", err);
		}
	};

	const handleAssignClick = (partnerId: number) => {
		if (!currentUser) return;

		const partner = rows.find((row) => row.id === partnerId);
		if (!partner || !partner.region_id) {
			toast.error("Region not found for this partner");
			return;
		}

		if (currentUser.role === "admin") {
			setSelectedPartnerId(partnerId);
			fetchManagers(partner.region_id);
			setOpenAssignModal(true);
			setAnchorEl(null);
		} else if (currentUser.role === "manager") {
			navigate(`/meetings/new/partner?id=${partnerId}`);
		}
	};

	const assignManager = async () => {
		if (!selectedPartnerId || !selectedManager) return;

		try {
			const token = localStorage.getItem(AUTH_TOKEN_KEY);
			const res = await fetch(
				`${
					import.meta.env.VITE_API_URL
				}/api/partners/${selectedPartnerId}`,
				{
					method: "PUT",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${token}`,
					},
					body: JSON.stringify({
						manager_id: selectedManager,
					}),
				}
			);
			console.log("Response status:", res.status);

			if (!res.ok) {
				throw new Error("Failed to assign manager");
			}

			// const data = await res.json();
			toast.success(" Partner assigned successfully:");
		} catch (err) {
			console.error(" Error assigning manager:", err);
		} finally {
			setOpenAssignModal(false);
		}
	};
	const columns: GridColDef<Prtner>[] = [
		{
			field: "counter",
			headerName: "#",
			width: 60,
			renderCell: (params) =>
				params.api.getAllRowIds().indexOf(params.id) + 1,
		},
		{ field: "partner_name", headerName: "Name", flex: 1 },
		{ field: "email", headerName: "Email", flex: 1.5 },
		{ field: "contact", headerName: "Phone", flex: 1 },
		{ field: "region_id", headerName: "Region", flex: 1 },
		{ field: "address", headerName: "Address", flex: 1 },
		...(currentUser?.role === "admin" || currentUser?.role === "manager"
			? [
					{
						field: "actions",
						headerName: "Actions",
						width: 120,
						sortable: false,
						renderCell: (params: GridRenderCellParams<Prtner>) => (
							<Box>
								<IconButton
									aria-label="more"
									onClick={(e) =>
										handleMenuClick(e, params.row.id)
									}
								>
									<MoreVertIcon />
								</IconButton>
								<Menu
									anchorEl={anchorEl}
									open={
										Boolean(anchorEl) &&
										selectedPartnerId === params.row.id
									}
									onClose={handleMenuClose}
								>
									<MenuItem
										onClick={() => {
											handleAssignClick(params.row.id);
										}}
									>
										Assign
									</MenuItem>
								</Menu>
							</Box>
						),
					},
			  ]
			: []),
	];

	return (
		<Box sx={{ minHeight: "100vh", bgcolor: "#f5f5f5", display: "flex" }}>
			<Sidebar />
			<Box
				sx={{
					bgcolor: "#f5f5f5",
					px: 2,
					py: 2,
					position: "absolute",
					top: 0,
					left: "260px",
					right: 0,
					minHeight: "100vh",
				}}
			>
				<Box
					display="flex"
					justifyContent="space-between"
					alignItems="center"
					flexWrap="wrap"
					rowGap={2}
					mb={3}
					mt={4}
				>
					<Box
						display="flex"
						alignItems="center"
						gap={1}
						mb={{ xs: 2, sm: 0 }}
					>
						<PeopleIcon color="primary" />
						<Typography
							variant="h5"
							fontWeight="bold"
							color="black"
						>
							Partners List
						</Typography>
					</Box>

					<Box
						display="flex"
						alignItems="center"
						gap={2}
						flexWrap="wrap"
					>
						<Box width={{ xs: "100%", sm: "280px", md: "320px" }}>
							<TextField
								placeholder="Search by name, email, role, phone, country or city"
								value={search}
								onChange={handleSearch}
								fullWidth
								size="small"
								variant="outlined"
								slotProps={{
									input: {
										startAdornment: (
											<InputAdornment position="start">
												<SearchIcon />
											</InputAdornment>
										),
									},
								}}
							/>
						</Box>
					</Box>
				</Box>
				<Paper elevation={1} sx={{ height: 530, borderRadius: 2 }}>
					<DataGrid
						rows={filteredRows}
						columns={columns}

						initialState={{
							pagination: {
							paginationModel: { pageSize: 10 },
							},
						}}
						pageSizeOptions={[10, 25, 50, 100]}
						getRowId={(row) => row.id}
						disableRowSelectionOnClick
						sx={{
							border: "none",
							fontSize: "0.9rem",
							"& .MuiDataGrid-columnHeaders": {
								backgroundColor: "#eef2fb",
								fontWeight: "bold",
							},
							"& .MuiDataGrid-row:hover": {
								backgroundColor: "#f9f9f9",
							},
							"& .MuiDataGrid-cell:focus": {
								outline: "none",
							},
						}}
					/>
				</Paper>
			</Box>
			{/* Assign Modal for Admin */}
			<Dialog
				open={openAssignModal}
				onClose={() => setOpenAssignModal(false)}
			>
				<DialogTitle>Assign Imam to Manager</DialogTitle>
				<DialogContent>
					<TextField
						select
						label="Select Manager"
						fullWidth
						value={selectedManager}
						onChange={(e) =>
							setSelectedManager(Number(e.target.value))
						}
						sx={{ mt: 2 }}
					>
						{Array.isArray(managers) &&
							managers.map((m) => (
								<MenuItem key={m.id} value={m.id}>
									{m.name}
								</MenuItem>
							))}
					</TextField>
				</DialogContent>
				<DialogActions>
					<Button onClick={() => setOpenAssignModal(false)}>
						Cancel
					</Button>
					<Button
						onClick={() => {
							assignManager();
							setOpenAssignModal(false);
						}}
						variant="contained"
						disabled={!selectedManager}
					>
						Assign
					</Button>
				</DialogActions>
			</Dialog>
		</Box>
	);
};

export default PartnersMeeting;
