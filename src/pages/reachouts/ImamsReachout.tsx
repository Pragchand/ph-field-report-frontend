import React, { useEffect, useState } from "react";
import {
	Box,
	Typography,
	Paper,
	IconButton,
	InputAdornment,
	Button,
	TextField,
	Grid,
	MenuItem,
} from "@mui/material";
import Sidebar from "../../layout/Sidebar";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";

interface Imam {
	id: number;
	imam_name: string;
	email_address?: string | null;
	phone_number?: string | null;
	region_id?: number | null;
	status?: boolean;
	created_at?: string;
}

const ImamsReachout = () => {
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<Imam[]>([]);
	const [filteredRows, setFilteredRows] = useState<Imam[]>([]);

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

				if (!response.ok) {
					throw new Error(`HTTP error! status: ${response.status}`);
				}

				const data: Imam[] = await response.json();
				setRows(data);
				setFilteredRows(data);
			} catch (error) {
				console.error("Failed to fetch imam list:", error);
			}
		};

		fetchImams();
	}, []);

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

	const columns: GridColDef[] = [
		{
			field: "counter",
			headerName: "#",
			width: 60,
			renderCell: (params) =>
				params.api.getAllRowIds().indexOf(params.id) + 1,
		},
		{ field: "imam_name", headerName: "Imam Name", flex: 1 },
		{ field: "email_address", headerName: "Email Address", flex: 1.5 },
		{ field: "phone_number", headerName: "Phone Number", flex: 1.2 },
		{
			field: "status",
			headerName: "Status",
			flex: 0.8,
			renderCell: (params) => (
				<span
					style={{
						color: params.value ? "green" : "red",
						fontWeight: 600,
					}}
				>
					{params.value ? "Active" : "Inactive"}
				</span>
			),
		},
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
						onClick={() =>
							(window.location.href = `/reachouts/imams/${params.row.id}`)
						}
					>
						<span className="material-symbols-outlined">edit</span>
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
					p: 2,
					position: "absolute",
					top: 0,
					right: 0,
					left: "260px",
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
						Imams List
					</Typography>

					<Button
						variant="contained"
						onClick={() =>
							(window.location.href = "/reachouts/imams/new")
						}
						sx={{
							backgroundColor: "#003f8a",
							fontWeight: 600,
							px: 3,
							py: 1,
							textTransform: "none",
							borderRadius: 5,
							"&:hover": {
								backgroundColor: "#002e6b",
							},
						}}
					>
						<Box className="inline-flex items-center justify-center gap-2">
							<Box className="material-symbols-outlined">add</Box>
							<Box>New Imam</Box>
						</Box>
					</Button>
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
							<MenuItem value="active">Active</MenuItem>
							<MenuItem value="inactive">Inactive</MenuItem>
						</TextField>
					</Grid>
				</Grid>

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

export default ImamsReachout;
