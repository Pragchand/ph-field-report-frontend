import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
	Box,
	Typography,
	Paper,
	IconButton,
	InputAdornment,
	TextField,
	Menu,
	MenuItem
} from "@mui/material";
import Sidebar from "../../layout/Sidebar";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import SearchIcon from "@mui/icons-material/Search";
import PeopleIcon from "@mui/icons-material/People";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";

interface Prtner {
	id: number;
	partner_name: string;
	email: string;
	contact: string;
	region_id: string;
	address: string;
	created_at: string;
}

const PartnersMeeting = () => {
	const navigate = useNavigate();
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<Prtner[]>([]);
	const [filteredRows, setFilteredRows] = useState<Prtner[]>([]);
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [selectedImamId, setSelectedImamId] = useState<number | null>(null);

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

	const handleMenuClick = (
		event: React.MouseEvent<HTMLElement>,
		id: number
	) => {
		setAnchorEl(event.currentTarget);
		setSelectedImamId(id);
	};

	const handleMenuClose = () => {
		setAnchorEl(null);
		setSelectedImamId(null);
	};

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter(
			(row) =>
				row.partner_name.toLowerCase().includes(value) ||
				row.email.toLowerCase().includes(value) ||
				row.contact?.toLowerCase().includes(value) ||
				row.region_id?.toLowerCase().includes(value)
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
		{ field: "partner_name", headerName: "Name", flex: 1 },
		{ field: "email", headerName: "Email", flex: 1.5 },
		{ field: "contact", headerName: "Phone", flex: 1 },
		{ field: "region_id", headerName: "Region", flex: 1 },
		{ field: "address", headerName: "Address", flex: 1 },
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
						<span className="material-symbols-outlined">more_vert</span>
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
								navigate(`/meetings/new/partner?id=${params.row.id}`);
								handleMenuClose();
							}}
						>
							Assign
						</MenuItem>
						{/* <MenuItem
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
						</MenuItem> */}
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
								InputProps={{
									startAdornment: (
										<InputAdornment position="start">
											<SearchIcon />
										</InputAdornment>
									),
								}}
							/>
						</Box>
					</Box>
				</Box>
				<Paper elevation={1} sx={{ height: 530, borderRadius: 2 }}>
					<DataGrid
						rows={filteredRows}
						columns={columns}
						pageSize={10}
						rowsPerPageOptions={[]}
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

export default PartnersMeeting;
