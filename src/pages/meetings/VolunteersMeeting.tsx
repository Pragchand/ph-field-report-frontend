import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Button from "@mui/material/Button";
import { Link as RouterLink } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from '@mui/icons-material/Search';
import TextField from "@mui/material/TextField";
import Sidebar from "../../layout/Sidebar";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import PeopleIcon from "@mui/icons-material/People";
import EditIcon from "@mui/icons-material/Edit";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";

interface User {
	id: number;
	name: string;
	email: string;
	role: string;
	phone_number: string;
	region_id: string;
	city: string;
	created_at: string;
}

const VolunteersMeeting = () => {
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<User[]>([]);
	const [filteredRows, setFilteredRows] = useState<User[]>([]);

	useEffect(() => {
		const fetchUsers = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);
				if (!token) {
					localStorage.clear();
					window.location.href = "/";
					return;
				}
				const response = await fetch(
					`${import.meta.env.VITE_API_URL}/api/users/`,
					{
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${token}`,
						},
					}
				);
				const data: User[] = await response.json();
				const filteredData = data.filter(
					(user) => user.role === "volunteer"
				);
				setRows(filteredData);
				setFilteredRows(filteredData);
			} catch (error) {
				console.error("Failed to fetch users:", error);
			}
		};

		fetchUsers();
	}, []);

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter(
			(row) =>
				row.role === "volunteer" &&
				(row.name.toLowerCase().includes(value) ||
					row.email.toLowerCase().includes(value) ||
					row.role.toLowerCase().includes(value) ||
					row.phone_number?.toLowerCase().includes(value) ||
					row.city?.toLowerCase().includes(value))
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
		{ field: "name", headerName: "Name", flex: 1 },
		{ field: "email", headerName: "Email", flex: 1.5 },
		{ field: "role", headerName: "Role", flex: 1 },
		{ field: "phone_number", headerName: "Phone", flex: 1 },
		{ field: "region_id", headerName: "Region ID", flex: 1 },
		{ field: "city", headerName: "City", flex: 1 },
		{
			field: "actions",
			headerName: "Actions",
			width: 120,
			sortable: false,
			renderCell: () => (
				<Box>
					<IconButton size="small" color="primary">
						<EditIcon />
					</IconButton>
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
							Volunteers List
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
												<SearchIcon/>
											</InputAdornment>
										),
									},
								}}
							/>
						</Box>
						<Button
							component={RouterLink}
							to="/admin/add-user"
							variant="contained"
							sx={{
								backgroundColor: "#003f8a",
								fontWeight: 600,
								paddingY: 1,
								paddingX: 3,
								textTransform: "none",
								borderRadius: 5,
								"&:hover": { backgroundColor: "#002e6b" },
							}}
							>
							<Box className="inline-flex items-center justify-center gap-2">
								<AddIcon />
								<Box>New Volunteer</Box>
							</Box>
							</Button>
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
		</Box>
	);
};

export default VolunteersMeeting;
