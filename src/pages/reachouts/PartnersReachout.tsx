import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
	Box,
	Typography,
	Paper,
	InputAdornment,
	Button,
	TextField,
	Grid,
	Chip,
	IconButton,
	Menu,
	MenuItem,
} from "@mui/material";
import Sidebar from "../../layout/Sidebar";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";

interface Partner {
	id: number;
	partner_name: string;
	project_type: string;
	amount: number;
	paid: boolean;
	region_id?: number | null;
	status: boolean;
	created_at: string;
	updated_at: string;
}

const PartnersReachout = () => {
	const navigate = useNavigate();
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<Partner[]>([]);
	const [filteredRows, setFilteredRows] = useState<Partner[]>([]);

	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [selectedPartnerId, setSelectedPartnerId] = useState<number | null>(
		null
	);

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

	useEffect(() => {
		const fetchPartners = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);
				if (!token) {
					localStorage.clear();
					window.location.href = "/";
					return;
				}
				const response = await fetch(
					`${import.meta.env.VITE_API_URL}/api/partners`,
					{
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${token}`,
						},
					}
				);

				if (!response.ok) {
					throw new Error(`HTTP error! status: ${response.status}`);
				}

				const data: Partner[] = await response.json();
				setRows(data);
				setFilteredRows(data);
			} catch (error) {
				console.error("Failed to fetch partner list:", error);
			}
		};

		fetchPartners();
	}, []);

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter(
			(row) =>
				row.partner_name.toLowerCase().includes(value) ||
				row.project_type.toLowerCase().includes(value)
		);
		setFilteredRows(filtered);
	};

	const columns: GridColDef[] = [
		{
			field: "counter",
			headerName: "#",
			width: 60,
			renderCell: (params) =>
				params.api.getAllRowIds().indexOf(params.id) + 1,
		},
		{ field: "partner_name", headerName: "Partner Name", flex: 1.5 },
		{ field: "project_type", headerName: "Project Type", flex: 1.5 },
		{ field: "amount", headerName: "Amount", flex: 1.2 },
		{
			field: "paid",
			headerName: "Paid",
			flex: 1,
			renderCell: (params) => {
				const isPaid = params.value;
				return (
					<Chip
						label={isPaid ? "Paid" : "Not Paid"}
						color={isPaid ? "success" : "error"}
						size="small"
						sx={{ fontWeight: 600 }}
					/>
				);
			},
		},
		{
			field: "actions",
			headerName: "Actions",
			width: 120,
			sortable: false,
			renderCell: (params) => (
				<Box>
					<IconButton
						aria-label="more"
						onClick={(e) => handleMenuClick(e, params.row.id)}
					>
						<Box className="material-symbols-outlined">
							more_vert
						</Box>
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
								navigate(
									`/partners/reachout/${params.row.id}`
								);
								handleMenuClose();
							}}
						>
							New Reach Out
						</MenuItem>
					</Menu>
				</Box>
			),
		},
	];

	return (
		<Box sx={{ minHeight: "100vh", bgcolor: "#f5f5f5", display: "flex" }}>
			<Sidebar />
			<Box
				sx={{
					bgcolor: "#f5f5f5",
					p: 2,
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
					mb={3}
					mt={3}
				>
					<Box
						display="flex"
						alignItems="center"
						gap={1}
						mb={{ xs: 2, sm: 0 }}
					>
						<Typography
							variant="h5"
							fontWeight="bold"
							color="black"
						>
							Partners List
						</Typography>
					</Box>
					<Box>
						<Button
							variant="contained"
							onClick={() =>
								navigate("/fundraising/partners/new")
							}
							sx={{
								backgroundColor: "#003f8a",
								fontWeight: 600,
								paddingY: 1,
								paddingX: 3,
								textTransform: "none",
								borderRadius: 5,
								"&:hover": {
									backgroundColor: "#002e6b",
								},
							}}
						>
							<Box className="inline-flex items-center justify-center gap-2">
								<Box className="material-symbols-outlined">
									add
								</Box>
								<Box>New Partner</Box>
							</Box>
						</Button>
					</Box>
				</Box>
				<Grid container spacing={2} mb={4}>
					<Grid size={8}>
						<TextField
							placeholder="Search by Partner or Project Type..."
							value={search}
							onChange={handleSearch}
							fullWidth
							size="small"
							slotProps={{
								input: {
									startAdornment: (
										<InputAdornment position="start">
											<Box className="material-symbols-outlined">
												search
											</Box>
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
						paginationModel={{ pageSize: 10, page: 0 }}
						pageSizeOptions={[10]}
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
		</Box>
	);
};

export default PartnersReachout;
