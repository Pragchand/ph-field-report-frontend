import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import InputAdornment from "@mui/material/InputAdornment";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import Sidebar from "../../layout/Sidebar";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";

interface Partner {
	id: number;
	partner_name: string;
	project_type: string;
	contact: string;
	email: string;
	region_id?: number | null;
	status: boolean;
	created_at: string;
	updated_at: string;
}

const Partners = () => {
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
				row.project_type.toLowerCase().includes(value) ||
				row.contact.toLowerCase().includes(value) ||
				row.email.toLowerCase().includes(value)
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
		{ field: "email", headerName: "Email", flex: 1.5 },
		{ field: "contact", headerName: "Contact", flex: 1.2 },
		{
			field: "status",
			headerName: "Status",
			flex: 1,
			renderCell: (params) => {
				const isActive = params.value;
				return (
					<Chip
						label={isActive ? "Active" : "Inactive"}
						color={isActive ? "success" : "error"}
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
								navigate(
									`/fundraising/partners/${params.row.id}`
								);
								handleMenuClose();
							}}
						>
							Edit
						</MenuItem>
						<MenuItem
							onClick={() => {
								handleMenuClose();
							}}
						>
							Reach Outs
						</MenuItem>
						<MenuItem
							onClick={() => {
								handleMenuClose();
							}}
						>
							Meetings
						</MenuItem>
						<MenuItem
							onClick={() => {
								handleMenuClose();
							}}
						>
							Payments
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
							onClick={() => navigate("/partners/new")}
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
								<AddIcon />
								<Box>New Partner</Box>
							</Box>
						</Button>
					</Box>
				</Box>
				<Grid container spacing={2} mb={4}>
					<Grid size={12}>
						<TextField
							placeholder="Search by Partner, Project Type, Email or Contact..."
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
				</Grid>
				<Paper elevation={1} sx={{ height: 530, borderRadius: 2 }}>
					<DataGrid
						rows={filteredRows}
						columns={columns}
						pageSizeOptions={[]}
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

export default Partners;
