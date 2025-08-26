import React, { useEffect, useState } from "react";
import {
	Box,
	Typography,
	Paper,
	IconButton,
	InputAdornment,
	TextField,
	Menu,
	MenuItem,
} from "@mui/material";
import Sidebar from "../../layout/Sidebar";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import axios from "axios";
import toast from "react-hot-toast";

interface EmployeeEventRow {
	id: number;
	event_name: string;
	month: string;
	expected_amount_per_unit: number;
	total_expected_amount: number;
	actual_amount: number;
}

const EmployeeEvents: React.FC = () => {
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<EmployeeEventRow[]>([]);
	const [filteredRows, setFilteredRows] = useState<EmployeeEventRow[]>([]);

	useEffect(() => {
		const fetchEmployeeEvents = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);
				if (!token) {
					localStorage.clear();
					window.location.href = "/";
					return;
				}

				const response = await axios.get(
					`${import.meta.env.VITE_API_URL}/api/employee-assignments`,
					{
						headers: {
							Authorization: `Bearer ${token}`,
						},
					}
				);

				const data: EmployeeEventRow[] = response.data.map(
					(assignment: any) => ({
						id: assignment.assignment_id,
						event_name: assignment.event_name,
						month: assignment.month_name,
						expected_amount_per_unit:
							assignment.expected_amount_per_unit,
						total_expected_amount: assignment.total_expected_amount,
						actual_amount: assignment.actual_amount,
					})
				);

				setRows(data);
				setFilteredRows(data);
			} catch (error) {
				console.error("Failed to fetch employee assignments:", error);
				toast.error("Failed to fetch your assigned events.");
			}
		};

		fetchEmployeeEvents();
	}, []);

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter(
			(row) =>
				row.event_name.toLowerCase().includes(value) ||
				row.month.toLowerCase().includes(value)
		);
		setFilteredRows(filtered);
	};

	const columns: GridColDef<EmployeeEventRow>[] = [
		{ field: "event_name", headerName: "Event Name", flex: 1.5 },
		{ field: "month", headerName: "Month", flex: 1 },
		{
			field: "expected_amount_per_unit",
			headerName: "Expected / Unit",
			flex: 1,
		},
		{
			field: "total_expected_amount",
			headerName: "Total Expected",
			flex: 1,
		},
		{ field: "actual_amount", headerName: "Actual Raised", flex: 1 },
		{
			field: "actions",
			headerName: "Actions",
			width: 120,
			sortable: false,
			renderCell: (params) => {
				const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(
					null
				);

				const handleMenuOpen = (
					event: React.MouseEvent<HTMLElement>
				) => {
					setAnchorEl(event.currentTarget);
				};
				const handleMenuClose = () => setAnchorEl(null);

				return (
					<>
						<IconButton size="small" onClick={handleMenuOpen}>
							<Box className="material-symbols-outlined">
								more_vert
							</Box>
						</IconButton>
						<Menu
							anchorEl={anchorEl}
							open={Boolean(anchorEl)}
							onClose={handleMenuClose}
						>
							<MenuItem
								onClick={() => {
									window.location.href = `/my-events/${params.row.id}`;
								}}
							>
								View Details
							</MenuItem>
							<MenuItem
								onClick={() => {
									// Modal or Page?
									console.log("Feedback for", params.row.id);
								}}
							>
								Add Feedback
							</MenuItem>
						</Menu>
					</>
				);
			},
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
							My Assigned Events
						</Typography>
					</Box>
					<Box width={{ xs: "100%", sm: "280px", md: "320px" }}>
						<TextField
							placeholder="Search..."
							value={search}
							onChange={handleSearch}
							fullWidth
							size="small"
							variant="outlined"
							slotProps={{
								input: {
									startAdornment: (
										<InputAdornment position="start">
											<span className="material-symbols-outlined">
												search
											</span>
										</InputAdornment>
									),
								},
							}}
						/>
					</Box>
				</Box>
				<Paper elevation={1} sx={{ height: 530, borderRadius: 2 }}>
					<DataGrid
						rows={filteredRows}
						columns={columns}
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

export default EmployeeEvents;
