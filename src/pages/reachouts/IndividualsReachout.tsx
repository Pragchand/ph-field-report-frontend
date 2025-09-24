import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import { Link as RouterLink } from "react-router-dom";
import Sidebar from "../../layout/Sidebar";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";

interface Individuals {
	individual_name: string;
	email_address: string;
	phone_number: string;
}

const IndividualsReachout = () => {
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<Individuals[]>([]);
	const [filteredRows, setFilteredRows] = useState<Individuals[]>([]);

	useEffect(() => {
		const fetchIndividuals = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);
				if (!token) {
					localStorage.clear();
					window.location.href = "/";
				}

				const response = await fetch(
					`${import.meta.env.VITE_API_URL}/api/individuals`,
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

				const data: Individuals[] = await response.json();
				setRows(data);
				setFilteredRows(data);
			} catch (error) {
				console.error("Failed to fetch individuals list:", error);
			}
		};

		fetchIndividuals();
	}, []);

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter(
			(row) =>
				row.individual_name.toLowerCase().includes(value) ||
				row.phone_number.toLowerCase().includes(value) ||
				row.email_address.toLowerCase().includes(value)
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
		{ field: "individual_name", headerName: "Individual Name", flex: 1 },
		{ field: "email_address", headerName: "Email Address", flex: 1.5 },
		{ field: "phone_number", headerName: "Phone Number", flex: 1.5 },
		{
			field: "actions",
			headerName: "Actions",
			width: 120,
			sortable: false,
			renderCell: (params) => (
				<Box>
					<IconButton
						size="small"
						color="primary"
						component={RouterLink}
						to={`/reachouts/individuals/${params.row.id}`}
						>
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
					position: "absolute",
					top: 0,
					right: 0,
					left: "260px",
					minHeight: "100vh",
					p: 2,
				}}
			>
				<Box
					display="flex"
					justifyContent="space-between"
					alignItems="center"
					flexWrap="wrap"
					my={3}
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
							Individuals List
						</Typography>
					</Box>

					<Box>
						<Button
							variant="contained"
							component={RouterLink}
							to="/reachouts/individuals/new"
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
								<Box>New Individual</Box>
							</Box>
						</Button>
					</Box>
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
							id="filter"
							label="Filter by Age"
							placeholder="Select Age"
							fullWidth
							size="small"
						>
							<MenuItem key={1} value={1}>
								25 ~ 35
							</MenuItem>
							<MenuItem key={2} value={2}>
								35 ~ 45
							</MenuItem>
							<MenuItem key={3} value={3}>
								45 ~ 55
							</MenuItem>
						</TextField>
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
							<MenuItem key={1} value={1}>
								Active
							</MenuItem>
							<MenuItem key={2} value={2}>
								Disabled
							</MenuItem>
							<MenuItem key={3} value={3}>
								Retired
							</MenuItem>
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

export default IndividualsReachout;
