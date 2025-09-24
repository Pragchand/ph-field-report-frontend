import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import Chip from "@mui/material/Chip";
import Menu from "@mui/material/Menu";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import SearchIcon from "@mui/icons-material/Search";
import Sidebar from "../../layout/Sidebar";
import { DataGrid, type GridColDef, type GridRenderCellParams } from "@mui/x-data-grid";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import toast from "react-hot-toast";
import { format } from "date-fns";

interface Imam {
	id: number;
	imam_name: string;
	email_address?: string | null;
	phone_number?: string | null;
	region_id?: number | null;
	status?: boolean;
	created_at?: string;
}

interface User {
	id: number;
	name: string;
	role: string;
}

const ImamsMeeting = () => {
	const navigate = useNavigate();
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<Imam[]>([]);
	const [filteredRows, setFilteredRows] = useState<Imam[]>([]);
	const [statusFilter, setStatusFilter] = useState("");
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [selectedImamId, setSelectedImamId] = useState<number | null>(null);

	const [currentUser, setCurrentUser] = useState<User | null>(null);
	const [managers, setManagers] = useState<User[]>([]);
	const [openAssignModal, setOpenAssignModal] = useState(false);
	const [selectedManager, setSelectedManager] = useState<number | "">("");

	useEffect(() => {
		const fetchImams = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);
				if (!token) {
					localStorage.clear();
					window.location.href = "/";
					return;
				}
				const response = await fetch(
					`${import.meta.env.VITE_API_URL}/api/imams`,
					{
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${token}`,
						},
					}
				);
				const data: Imam[] = await response.json();
				setRows(data);
				setFilteredRows(data);
			} catch (error) {
				console.error("Failed to fetch imams:", error);
			}
		};

		fetchImams();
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
		setSelectedImamId(id);
	};

	const handleMenuClose = () => {
		setAnchorEl(null);
	};

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter(
			(row) =>
				row.imam_name.toLowerCase().includes(value) ||
				(row.phone_number ?? "").toLowerCase().includes(value) ||
				(row.email_address ?? "").toLowerCase().includes(value)
		);
		setFilteredRows(filtered);
	};

	const handleStatusChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const value = event.target.value;
		setStatusFilter(value);

		const filtered = rows.filter((row) => {
			const isMatch =
				row.imam_name.toLowerCase().includes(search.toLowerCase()) ||
				(row.email_address ?? "").toLowerCase().includes(search.toLowerCase()) ||
				(row.phone_number ?? "").toLowerCase().includes(search.toLowerCase());

			if (value === "active") {
				return isMatch && row.status;
			}
			if (value === "inactive") {
				return isMatch && !row.status;
			}
			return isMatch;
		});

		setFilteredRows(filtered);
	};

	const fetchManagers = async (regionId: number) => {
		try {
			const token = localStorage.getItem(AUTH_TOKEN_KEY);
			const res = await fetch(`${import.meta.env.VITE_API_URL}/api/users/managers?region_id=${regionId}`,{
				method: "GET",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`,
				},
			});
			const data = await res.json();
			setManagers(Array.isArray(data) ? data : data.managers || []);
		} catch (err) {
			console.error("Failed to fetch managers", err);
		}
	};

	const handleAssignClick = (imamId: number) => {
		if (!currentUser) return;

		const imam = rows.find((row) => row.id === imamId);
		if (!imam || !imam.region_id) {
			toast.error("Region not found for this Imam");
			return;
		}

		if (currentUser.role === "admin") {
			setSelectedImamId(imamId);
			fetchManagers(imam.region_id); 
			setOpenAssignModal(true);
			setAnchorEl(null);
		} else if (currentUser.role === "manager") {
			navigate(`/meetings/new/imam?id=${imamId}`);
		}
	};

	const assignManager = async () => {
		if (!selectedImamId || !selectedManager) return;

		try {
			const token = localStorage.getItem(AUTH_TOKEN_KEY);
			const res = await fetch(
				`${import.meta.env.VITE_API_URL}/api/imams/${selectedImamId}`,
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
			toast.success(" Imam assigned successfully:");
		} catch (err) {
			console.error(" Error assigning manager:", err);
		} finally {
			setOpenAssignModal(false);
		}
	};

	const columns: GridColDef<Imam>[] = [
		{
			field: "counter",
			headerName: "#",
			width: 60,
			renderCell: (params) =>
				params.api.getAllRowIds().indexOf(params.id) + 1,
		},
		{ field: "imam_name", headerName: "Imam Name", flex: 1 },
		{ field: "phone_number", headerName: "Phone", flex: 1 },
		{ field: "email_address", headerName: "Email", flex: 1 },
		{ field: "region_id", headerName: "Region ID", flex: 1 },
		{ field: "created_at", headerName: "Date", flex: 1,
			renderCell: (params) => {
				const date = params.value;
				if (!date) return "-";
				return format(new Date(date), "dd-MM-yyyy"); 
			},
		 },
		{
			field: "status",
			headerName: "Status",
			flex: 0.8,
			renderCell: (params) => {
				const status = params.value;
				const color = status ? "success" : "error";
				const label = status ? "Active" : "Inactive";

				return (
					<Chip
						label={label}
						color={color}
						size="small"
						sx={{ fontWeight: 600 }}
					/>
				);
			},
		},
		...(currentUser?.role === "admin" || currentUser?.role === "manager"
			? [
				{
					field: "actions",
					headerName: "Actions",
					width: 120,
					sortable: false,
					renderCell: (params: GridRenderCellParams<Imam>) => (
						<Box>
							<IconButton
								aria-label="more"
								onClick={(e) => handleMenuClick(e, params.row.id)}
							>
								<MoreVertIcon />
							</IconButton>
							<Menu
								anchorEl={anchorEl}
								open={
									Boolean(anchorEl) &&
									selectedImamId === params.row.id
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
					my={3}
				>
					<Typography variant="h5" fontWeight="bold" color="black">
						Imam Meetings
					</Typography>
				</Box>
				<Grid container spacing={2} mb={4}>
					<Grid size={8}>
						<TextField
							placeholder="Search ..."
							value={search}
							onChange={handleSearch}
							fullWidth
							size="small"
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
					</Grid>
					<Grid size={2}>
						<TextField
							select
							id="status"
							label="Filter by Status"
							placeholder="Select Status"
							fullWidth
							size="small"
							value={statusFilter}
							onChange={handleStatusChange}
						>
							<MenuItem value="">All</MenuItem>
							<MenuItem value="active">Active</MenuItem>
							<MenuItem value="inactive">Inactive</MenuItem>
						</TextField>
					</Grid>
				</Grid>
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
			<Dialog open={openAssignModal} onClose={() => setOpenAssignModal(false)}>
				<DialogTitle>Assign Imam to Manager</DialogTitle>
				<DialogContent>
					<TextField
						select
						label="Select Manager"
						fullWidth
						value={selectedManager}
						onChange={(e) => setSelectedManager(Number(e.target.value))}
						sx={{ mt: 2 }}
					>
						{Array.isArray(managers) && managers.map((m) => (
							<MenuItem key={m.id} value={m.id}>
								{m.name}
							</MenuItem>
						))}
					</TextField>
				</DialogContent>
				<DialogActions>
					<Button onClick={() => setOpenAssignModal(false)}>Cancel</Button>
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

export default ImamsMeeting;
